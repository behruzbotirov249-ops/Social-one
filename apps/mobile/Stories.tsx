// Social One
import Avatar from "./Avatar";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
type Story = { id: number; owner: string; path: string; is_video: boolean; name: string; url: string };
const text = {
  uz: { mine: "Story qo‘shish", up: "Yuklanmoqda…", big: "Fayl 50 MB dan katta.", del: "Story o‘chirilsinmi?", yes: "O‘chirish", no: "Bekor qilish" },
  en: { mine: "Add story", up: "Uploading…", big: "File is over 50 MB.", del: "Delete this story?", yes: "Delete", no: "Cancel" },
  ru: { mine: "Добавить", up: "Загрузка…", big: "Файл больше 50 МБ.", del: "Удалить историю?", yes: "Удалить", no: "Отмена" },
};
function Video({ uri, done }: { uri: string; done: () => void }) {
  const player = useVideoPlayer(uri, (p) => { p.play(); });
  useEffect(() => { const s = player.addListener("playToEnd", done); return () => s.remove(); }, [player, done]);
  return <VideoView player={player} style={{ flex: 1 }} nativeControls={false} contentFit="contain" />;
}
export default function Stories({ language, light }: { language: "uz" | "en" | "ru"; light: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [me, setMe] = useState<string | null>(null);
  const [all, setAll] = useState<Story[]>([]);
  const [view, setView] = useState<{ list: Story[]; i: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    if (!me) return setAll([]);
    const since = new Date(Date.now() - 86400000).toISOString();
    const { data, error: e } = await supabase.from("posts").select("id,owner,path,is_video,profiles!posts_owner_fkey(username)").eq("is_story", true).gt("created_at", since).order("id").limit(100);
    if (e) return setError(e.message);
    setAll((data as any[]).map((r) => ({ ...r, name: r.profiles.username, url: "" })));
  }, [me]);
  useEffect(() => { load(); const timer = setInterval(load, 30000); return () => clearInterval(timer); }, [load]);
  const open = async (list: Story[]) => {
    const { data, error: e } = await supabase.storage.from("posts").createSignedUrls(list.map((s) => s.path), 600);
    if (e) return setError(e.message);
    setView({ list: list.map((s, i) => ({ ...s, url: data[i].signedUrl ?? "" })), i: 0 });
  };
  const move = useCallback((step: number) => setView((v) => (v && v.i + step < v.list.length ? { ...v, i: Math.max(0, v.i + step) } : null)), []);
  const next = useCallback(() => move(1), [move]);
  const story = view?.list[view.i];
  useEffect(() => {
    if (!story || story.is_video || story.owner === me) return;
    const timer = setTimeout(next, 7000);
    return () => clearTimeout(timer);
  }, [story?.id, next]);
  const [reactions, setReactions] = useState<{ user_id: string; emoji: string; name: string }[]>([]);
  const loadReactions = useCallback(async (id: number) => {
    const { data, error: e } = await supabase.from("story_reactions").select("user_id,emoji,profiles(username)").eq("post_id", id);
    if (e) return setError(e.message);
    setReactions((data as any[]).map((r) => ({ user_id: r.user_id, emoji: r.emoji, name: r.profiles.username })));
  }, []);
  useEffect(() => { setReactions([]); if (story) loadReactions(story.id); }, [story?.id, loadReactions]);
  const mine = reactions.find((r) => r.user_id === me)?.emoji;
  const react = async (id: number, emoji: string) => {
    let { error: e } = await supabase.from("story_reactions").delete().eq("post_id", id).eq("user_id", me!);
    if (!e && emoji !== mine) ({ error: e } = await supabase.from("story_reactions").insert({ post_id: id, emoji }));
    if (e) Alert.alert(e.message);
    await loadReactions(id);
  };
  const upload = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images", "videos"], quality: 0.8, videoMaxDuration: 60 });
      if (r.canceled || !me) return;
      const m = r.assets[0]; const video = m.type === "video";
      setBusy(true); setError("");
      const body = await (await fetch(m.uri)).arrayBuffer();
      if (body.byteLength > 52428800) return setError(t.big);
      const path = `${me}/story-${Date.now()}.${(m.uri.split(".").pop() ?? "jpg").toLowerCase()}`;
      const up = await supabase.storage.from("posts").upload(path, body, { contentType: m.mimeType ?? (video ? "video/mp4" : "image/jpeg") });
      if (up.error) return setError(up.error.message);
      const row = await supabase.from("posts").insert({ path, is_video: video, is_story: true });
      if (row.error) { await supabase.storage.from("posts").remove([path]); return setError(row.error.message); }
      await load();
    } catch (e) { setError(String(e)); } finally { setBusy(false); }
  };
  const remove = (s: Story) => Alert.alert(t.del, "", [{ text: t.no, style: "cancel" }, { text: t.yes, style: "destructive", onPress: async () => {
    setView(null);
    const file = await supabase.storage.from("posts").remove([s.path]);
    const row = file.error ? file : await supabase.from("posts").delete().eq("id", s.id);
    if (row.error) setError(row.error.message);
    load();
  } }]);
  if (!me) return null;
  const owners = [...new Set(all.map((s) => s.owner))];
  const circle = (key: string, label: string, child: React.ReactNode, ring: boolean, press: () => void) => (
    <Pressable key={key} onPress={press} style={{ alignItems: "center", width: 76 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: ring ? "#e1409d" : "#8591aa", alignItems: "center", justifyContent: "center" }}>{typeof child === "string" ? <Text style={{ color, fontSize: 24, fontWeight: "800" }}>{child}</Text> : child}</View>
      <Text numberOfLines={1} style={{ color, fontSize: 12, marginTop: 4 }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ marginBottom: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {circle("add", busy ? t.up : t.mine, "+", false, () => { if (!busy) upload(); })}
        {owners.map((o) => { const list = all.filter((s) => s.owner === o); return circle(o, "@" + list[0].name, <Avatar name={list[0].name} size={56} />, true, () => open(list)); })}
      </ScrollView>
      {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
      <Modal visible={!!story} animationType="fade" onRequestClose={() => setView(null)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
          <View style={{ flexDirection: "row", gap: 4, padding: 8 }}>{view?.list.map((s, i) => <View key={s.id} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= view.i ? "#fff" : "#555" }} />)}</View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 18, paddingHorizontal: 14, paddingBottom: 8 }}>
            <Text style={{ color: "#fff", fontWeight: "800", flex: 1 }}>@{story?.name}</Text>
            {story?.owner === me && <Pressable accessibilityLabel="Delete" hitSlop={12} onPress={() => remove(story!)}><Ionicons name="trash-outline" size={22} color="#fff" /></Pressable>}
            <Pressable accessibilityLabel="Close" hitSlop={12} onPress={() => setView(null)}><Ionicons name="close" size={28} color="#fff" /></Pressable>
          </View>
          <View style={{ flex: 1 }}>
            {story && (story.is_video ? <Video key={story.id} uri={story.url} done={next} /> : <Image source={{ uri: story.url }} style={{ flex: 1 }} resizeMode="contain" />)}
            <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, flexDirection: "row" }}>
              <Pressable accessibilityLabel="Previous" style={{ flex: 1 }} onPress={() => move(-1)} />
              <Pressable accessibilityLabel="Next" style={{ flex: 2 }} onPress={next} />
            </View>
          </View>
          {story && <View style={{ flexDirection: "row", justifyContent: "space-around", padding: 10 }}>
            {["❤️", "😂", "😮", "😢", "🔥", "👏"].map((e) => (
              <Pressable key={e} accessibilityLabel={e} onPress={() => react(story.id, e)} style={{ padding: 8, borderRadius: 24, backgroundColor: mine === e ? "rgba(255,255,255,0.3)" : "transparent" }}><Text style={{ fontSize: 30 }}>{e}</Text></Pressable>
            ))}
          </View>}
          {story?.owner === me && reactions.length > 0 && <ScrollView style={{ maxHeight: 130 }} contentContainerStyle={{ padding: 14, gap: 6 }}>
            {reactions.map((r) => <Text key={r.user_id} style={{ color: "#fff", fontSize: 16 }}>{r.emoji}  @{r.name}</Text>)}
          </ScrollView>}
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </View>
  );
}
