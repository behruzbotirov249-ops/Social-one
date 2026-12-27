// Social One
import UserLink from "./UserLink";
import React, { useCallback, useEffect, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Share, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Account, { supabase } from "./Account";
import Avatar from "./Avatar";
import Feed from "./Feed";
import Usernames from "./Profile";
import type { Mode } from "./theme";
const text = {
  uz: { posts: "post", followers: "obunachi", following: "obuna", likes: "yoqtirish", edit: "Profilni tahrirlash", share: "Profilni ulashish", bio: "+ Bio qo‘shing", name: "Ismingiz", about: "O‘zingiz haqida", save: "Saqlash", close: "Yopish", empty: "Hozircha bu yerda hech narsa yo‘q", add: "Post joylash" },
  en: { posts: "posts", followers: "followers", following: "following", likes: "likes", edit: "Edit profile", share: "Share profile", bio: "+ Add bio", name: "Your name", about: "About you", save: "Save", close: "Close", empty: "Nothing here yet", add: "Add a post" },
  ru: { posts: "постов", followers: "подписчики", following: "подписки", likes: "лайки", edit: "Изменить профиль", share: "Поделиться", bio: "+ Добавить описание", name: "Ваше имя", about: "О себе", save: "Сохранить", close: "Закрыть", empty: "Здесь пока пусто", add: "Добавить пост" },
};
export default function MyProfile({ language, light, mode, go }: { language: "uz" | "en" | "ru"; light: boolean; mode: Mode; go: (tab: "home" | "discover" | "inbox") => void }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff"; const card = light ? "#ffffff" : "#1a1f2b";
  const [me, setMe] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [liked, setLiked] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [counts, setCounts] = useState([0, 0]);
  const [section, setSection] = useState<"grid" | "threads" | "liked">("grid");
  const [panel, setPanel] = useState<"" | "edit" | "posts" | "followers" | "following">("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [width, setWidth] = useState(0);
  const [error, setError] = useState("");
  const [people, setPeople] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    if (!me) return setProfile(null);
    const count = (column: string) => supabase.from("follows").select("*", { count: "exact", head: true }).eq(column, me).eq("status", "accepted");
    const [p, own, l, n, followers, following] = await Promise.all([
      supabase.from("profiles").select("username,full_name,bio,is_private").eq("id", me).maybeSingle(),
      supabase.from("posts").select("id,path,is_video,likes(user_id)").eq("owner", me).eq("is_story", false).order("id", { ascending: false }),
      supabase.from("likes").select("posts(id,path,is_video)").eq("user_id", me),
      supabase.from("notes").select("id,body").eq("owner", me).order("id", { ascending: false }),
      count("followee"), count("follower"),
    ]);
    setError(p.error?.message ?? own.error?.message ?? "");
    const mine = own.data ?? []; const fav = ((l.data ?? []) as any[]).map((r) => r.posts).filter(Boolean);
    const paths = [...new Set([...mine, ...fav].map((x: any) => x.path))];
    const signed = paths.length ? (await supabase.storage.from("posts").createSignedUrls(paths, 3600)).data ?? [] : [];
    const url = (x: any) => ({ ...x, url: signed.find((s) => s.path === x.path)?.signedUrl });
    setProfile(p.data); setPosts(mine.map(url)); setLiked(fav.map(url)); setNotes(n.data ?? []);
    setCounts([followers.count ?? 0, following.count ?? 0]);
  }, [me]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!me || profile) return; const timer = setInterval(load, 3000); return () => clearInterval(timer); }, [me, profile, load]);
  if (!me || !profile) return <Account language={language} light={light} />;
  const showPeople = async (kind: "followers" | "following") => {
    setPeople([]); setPanel(kind);
    const [mine, theirs] = kind === "followers" ? ["followee", "follower"] : ["follower", "followee"];
    const { data, error: e } = await supabase.from("follows").select(`id:${theirs},profiles!follows_${theirs}_fkey(username)`).eq(mine, me).eq("status", "accepted");
    if (e) return setError(e.message);
    setPeople((data as any[]).map((r) => ({ id: r.id, name: r.profiles.username })));
  };
  const save = async () => {
    const { error: e } = await supabase.from("profiles").update({ full_name: name.trim(), bio: bio.trim() }).eq("id", me);
    if (e) return setError(e.message);
    setPanel(""); load();
  };
  const button = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} style={{ flex: 1, paddingVertical: 12, borderRadius: 16, alignItems: "center", backgroundColor: card }}><Text style={{ color, fontWeight: "700" }}>{label}</Text></Pressable>
  );
  const field = { color, padding: 14, borderRadius: 22, borderWidth: 1, borderColor: "#8591aa" };
  const likes = posts.reduce((sum, p) => sum + p.likes.length, 0);
  const grid = section === "liked" ? liked : posts;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
        {profile.is_private !== false && <Ionicons name="lock-closed" size={18} color={color} />}
        <Text style={{ color, fontSize: 22, fontWeight: "800" }}>{profile.username}</Text>
      </View>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Avatar name={profile.username} size={104} />
        {!!profile.full_name && <Text style={{ color, fontSize: 18, fontWeight: "800" }}>{profile.full_name}</Text>}
        <Text onPress={() => { setName(profile.full_name ?? ""); setBio(profile.bio ?? ""); setPanel("edit"); }} style={{ color: profile.bio ? color : "#8591aa", textAlign: "center" }}>{profile.bio || t.bio}</Text>
      </View>
      <View style={{ flexDirection: "row", paddingVertical: 14, borderRadius: 24, backgroundColor: card }}>
        {[[posts.length, t.posts], [counts[0], t.followers], [counts[1], t.following], [likes, t.likes]].map(([n, label]) => (
          <Pressable key={label} onPress={() => { if (label === t.followers) showPeople("followers"); if (label === t.following) showPeople("following"); }} style={{ flex: 1, alignItems: "center" }}><Text style={{ color, fontSize: 18, fontWeight: "800" }}>{n}</Text><Text numberOfLines={1} style={{ color: "#8591aa", fontSize: 12 }}>{label}</Text></Pressable>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {button(t.edit, () => { setName(profile.full_name ?? ""); setBio(profile.bio ?? ""); setPanel("edit"); })}
        {button(t.share, () => Share.share({ message: "@" + profile.username + " · Social One" }))}
        <Pressable accessibilityLabel="Find people" onPress={() => go("discover")} style={{ padding: 11, borderRadius: 16, backgroundColor: card }}><Ionicons name="person-add-outline" size={20} color={color} /></Pressable>
        <Pressable accessibilityLabel="Profile views" onPress={() => go("inbox")} style={{ padding: 11, borderRadius: 16, backgroundColor: card }}><Ionicons name="footsteps-outline" size={20} color={color} /></Pressable>
      </View>
      <View style={{ flexDirection: "row", borderRadius: 24, padding: 4, backgroundColor: card }}>
        {([["grid", "grid-outline"], ["threads", "at-outline"], ["liked", "heart-outline"]] as const).map(([key, icon]) => (
          <Pressable key={key} accessibilityLabel={key} onPress={() => setSection(key)} style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 20, backgroundColor: section === key ? "#d3d3d6" : "transparent" }}><Ionicons name={icon} size={22} color={section === key ? "#111522" : color} /></Pressable>
        ))}
      </View>
      {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
      {section === "threads" ? notes.map((n) => <Text key={n.id} style={{ color, padding: 14, borderRadius: 18, backgroundColor: card }}>{n.body}</Text>) : (
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", gap: 3 }}>
          {width > 0 && grid.map((p) => {
            const size = Math.floor((width - 6) / 3);
            return (
              <Pressable key={p.id} disabled={section === "liked"} onPress={() => setPanel("posts")} style={{ width: size, height: size * 1.25, borderRadius: 10, overflow: "hidden", backgroundColor: "#2a3142", alignItems: "center", justifyContent: "center" }}>
                {p.is_video ? <Ionicons name="play" size={34} color="#fff" /> : <Image source={{ uri: p.url }} style={{ width: "100%", height: "100%" }} />}
              </Pressable>
            );
          })}
        </View>
      )}
      {(section === "threads" ? notes : grid).length === 0 && <View style={{ alignItems: "center", gap: 14, paddingVertical: 30 }}>
        <Ionicons name="images-outline" size={52} color="#8591aa" />
        <Text style={{ color, fontWeight: "800", fontSize: 17 }}>{t.empty}</Text>
        <Pressable onPress={() => go("home")} style={{ paddingVertical: 14, paddingHorizontal: 32, borderRadius: 26, backgroundColor: "#9db7e6" }}><Text style={{ color: "#111522", fontWeight: "800" }}>{t.add}</Text></Pressable>
      </View>}
      <Modal visible={panel !== ""} animationType="slide" onRequestClose={() => { setPanel(""); load(); }}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: light ? "#eef1f8" : "#0b1020" }}>
          <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 12 }}>
            <Pressable onPress={() => { setPanel(""); load(); }}><Text style={{ color, fontWeight: "800", textAlign: "right", padding: 6 }}>{t.close}</Text></Pressable>
            {(panel === "followers" || panel === "following") && <>
              <Text style={{ color, fontWeight: "800", fontSize: 22 }}>{panel === "followers" ? t.followers : t.following} · {people.length}</Text>
              {people.map((p) => <UserLink key={p.id} name={p.name}><View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Avatar name={p.name} size={46} /><Text style={{ color, fontWeight: "700", fontSize: 16 }}>@{p.name}</Text></View></UserLink>)}
            </>}
            {panel === "posts" && <Feed language={language} light={light} owner={me} />}
            {panel === "edit" && <>
              <TextInput value={name} onChangeText={setName} placeholder={t.name} placeholderTextColor="#8591aa" maxLength={60} style={field} />
              <TextInput value={bio} onChangeText={setBio} placeholder={t.about} placeholderTextColor="#8591aa" maxLength={160} multiline style={field} />
              <View style={{ flexDirection: "row" }}>{button(t.save, save)}</View>
              <Usernames language={language} light={light} mode={mode} />
            </>}
          </ScrollView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </View>
  );
}
