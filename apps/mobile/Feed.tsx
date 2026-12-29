// Social One
import Avatar from "./Avatar";
import UserLink from "./UserLink";
import ReportButton from "./Report";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Image, Pressable, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
import Reels from "./Reels";
type Post = { id: number; owner: string; path: string; url: string; is_video: boolean; name: string; likes: string[]; comments: { id: number; name: string; body: string }[] };
const text = {
  uz: { videos: "Videolar", photos: "Rasmlar", addV: "Video joylash", addP: "Rasm joylash", empty: "Hozircha post yo‘q.", login: "Lentani ko‘rish uchun Profile bo‘limida kiring.", comment: "Izoh yozing", up: "Yuklanmoqda…", big: "Fayl 50 MB dan katta.", refresh: "Yangilash", del: "Post o‘chirilsinmi?", yes: "O‘chirish", no: "Bekor qilish", priv: "Yopiq hisob: postlaringizni tasdiqlangan obunachilar ko‘radi." },
  en: { videos: "Videos", photos: "Photos", addV: "Post video", addP: "Post photo", empty: "No posts yet.", login: "Sign in on Profile to see the feed.", comment: "Write a comment", up: "Uploading…", big: "File is over 50 MB.", refresh: "Refresh", del: "Delete this post?", yes: "Delete", no: "Cancel", priv: "Private account: only approved followers see your posts." },
  ru: { videos: "Видео", photos: "Фото", addV: "Опубликовать видео", addP: "Опубликовать фото", empty: "Постов пока нет.", login: "Войдите в Профиле, чтобы видеть ленту.", comment: "Комментарий", up: "Загрузка…", big: "Файл больше 50 МБ.", refresh: "Обновить", del: "Удалить пост?", yes: "Удалить", no: "Отмена", priv: "Закрытый аккаунт: посты видят только одобренные подписчики." },
};
function Video({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => { p.loop = true; });
  return <VideoView player={player} style={{ width: "100%", aspectRatio: 4 / 5 }} nativeControls contentFit="contain" />;
}
export default function Feed({ language, light, owner }: { language: "uz" | "en" | "ru"; light: boolean; owner?: string }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [me, setMe] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [video, setVideo] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [isPrivate, setPrivate] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    if (!me) return setPosts(null);
    const mine = await supabase.from("profiles").select("is_private").eq("id", me).maybeSingle();
    setPrivate(mine.data?.is_private !== false);
    let query = supabase.from("posts").select("id,owner,path,is_video,profiles!posts_owner_fkey(username),likes(user_id),comments(id,body,profiles(username))").eq("is_video", video).eq("is_story", false).order("id", { ascending: false }).limit(20);
    if (owner) query = query.eq("owner", owner);
    const res = await query;
    if (res.error) return setError(res.error.message);
    const rows = res.data as any[];
    const signed = rows.length ? await supabase.storage.from("posts").createSignedUrls(rows.map((r) => r.path), 3600) : null;
    setPosts((prev) => rows.map((r, i) => ({ id: r.id, owner: r.owner, path: r.path, is_video: r.is_video, url: prev?.find((x) => x.id === r.id)?.url || (signed?.data?.[i]?.signedUrl ?? ""), name: r.profiles.username, likes: r.likes.map((l: any) => l.user_id), comments: r.comments.sort((a: any, b: any) => a.id - b.id).map((c: any) => ({ id: c.id, body: c.body, name: c.profiles.username })) })));
  }, [me, video, owner]);
  useEffect(() => { setPosts(null); setError(""); load(); }, [load]);
  const run = async (action: PromiseLike<{ error: { message: string } | null }>) => {
    const { error: e } = await action;
    if (e) setError(e.message); else { setError(""); await load(); }
  };
  const add = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: [video ? "videos" : "images"], quality: 0.8 });
      if (r.canceled || !me) return;
      const m = r.assets[0];
      setBusy(true); setError("");
      const body = await (await fetch(m.uri)).arrayBuffer();
      if (body.byteLength > 52428800) return setError(t.big);
      const ext = (m.uri.split(".").pop() ?? (video ? "mp4" : "jpg")).toLowerCase();
      const path = `${me}/${Date.now()}.${ext}`;
      const up = await supabase.storage.from("posts").upload(path, body, { contentType: m.mimeType ?? (video ? "video/mp4" : "image/jpeg") });
      if (up.error) return setError(up.error.message);
      const row = await supabase.from("posts").insert({ path, is_video: video });
      if (row.error) { await supabase.storage.from("posts").remove([path]); return setError(row.error.message); }
      await load();
    } catch (e) { setError(String(e)); } finally { setBusy(false); }
  };
  const remove = (p: Post) => Alert.alert(t.del, "", [{ text: t.no, style: "cancel" }, { text: t.yes, style: "destructive", onPress: async () => {
    const file = await supabase.storage.from("posts").remove([p.path]);
    if (file.error) return setError(file.error.message);
    await run(supabase.from("posts").delete().eq("id", p.id));
  } }]);
  const send = async (id: number) => {
    const body = drafts[id]?.trim();
    if (!body) return;
    setDrafts((d) => ({ ...d, [id]: "" }));
    await run(supabase.from("comments").insert({ post_id: id, body }));
  };
  if (!me) return <Text style={{ color, textAlign: "center", marginTop: 40 }}>{t.login}</Text>;
  return (
    <View>
      <View style={{ flexDirection: "row", padding: 4, marginBottom: 12, borderRadius: 26, backgroundColor: "rgba(128,140,170,0.18)" }}>
        {[true, false].map((v) => (
          <Pressable key={String(v)} onPress={() => setVideo(v)} style={{ flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 22, backgroundColor: video === v ? "#d3d3d6" : "transparent" }}>
            <Text style={{ fontWeight: "800", color: video === v ? "#111522" : color }}>{v ? t.videos : t.photos}</Text>
          </Pressable>
        ))}
      </View>
      {!owner && <Pressable disabled={busy} onPress={add} style={{ padding: 16, borderRadius: 26, alignItems: "center", backgroundColor: "#9db7e6", opacity: busy ? 0.5 : 1 }}><Text style={{ fontWeight: "800", color: "#111522" }}>{busy ? t.up : video ? t.addV : t.addP}</Text></Pressable>}
      <Pressable onPress={load}><Text style={{ color: "#8591aa", textAlign: "center", padding: 10 }}>↻ {t.refresh}</Text></Pressable>
      {!owner && isPrivate && <Text style={{ color: "#8591aa", textAlign: "center", marginBottom: 10 }}>{t.priv}</Text>}
      {error !== "" && <Text style={{ color: "#ff8095", marginBottom: 10 }}>{error}</Text>}
      {posts?.length === 0 && <Text style={{ color, textAlign: "center", marginTop: 30 }}>{t.empty}</Text>}
      {video && !!posts?.length && <Reels language={language} items={posts} me={me} auto={!owner}
        onLike={(p) => run(p.likes.includes(me) ? supabase.from("likes").delete().eq("post_id", p.id).eq("user_id", me) : supabase.from("likes").insert({ post_id: p.id }))}
        onComment={(id, body) => run(supabase.from("comments").insert({ post_id: id, body }))} />}
      {posts?.map((p) => (
        <View key={p.id} style={{ marginBottom: 20, borderRadius: 22, overflow: "hidden", backgroundColor: "rgba(128,140,170,0.14)" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 14 }}>
            <UserLink name={p.name}><View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Avatar name={p.name} size={36} /><Text style={{ color, fontWeight: "800" }}>@{p.name}</Text></View></UserLink>
            {p.owner !== me && <ReportButton kind="post" reported={p.owner} contentId={p.id} color={color} language={language} />}
            {p.owner === me && <Pressable accessibilityLabel="Delete" hitSlop={12} onPress={() => remove(p)}><Ionicons name="trash-outline" size={20} color={color} /></Pressable>}
          </View>
          {p.is_video ? <Video uri={p.url} /> : <Image source={{ uri: p.url }} style={{ width: "100%", aspectRatio: 4 / 5 }} />}
          <View style={{ padding: 14, gap: 8 }}>
            <Pressable accessibilityLabel="Like" onPress={() => run(p.likes.includes(me) ? supabase.from("likes").delete().eq("post_id", p.id).eq("user_id", me) : supabase.from("likes").insert({ post_id: p.id }))} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
              <Ionicons name={p.likes.includes(me) ? "heart" : "heart-outline"} size={28} color={p.likes.includes(me) ? "#ff4d6d" : color} />
              <Text style={{ color }}>{p.likes.length}</Text>
            </Pressable>
            {p.comments.map((c) => <Text key={c.id} style={{ color }}><Text style={{ fontWeight: "800" }}>@{c.name} </Text>{c.body}</Text>)}
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <TextInput value={drafts[p.id] ?? ""} onChangeText={(v) => setDrafts((d) => ({ ...d, [p.id]: v }))} placeholder={t.comment} placeholderTextColor="#8591aa" maxLength={500} style={{ flex: 1, color, paddingVertical: 8 }} />
              <Pressable accessibilityLabel="Send" onPress={() => send(p.id)}><Ionicons name="send" size={22} color={color} /></Pressable>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
