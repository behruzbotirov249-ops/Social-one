// Social One
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Image, Pressable, Switch, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
type Icon = React.ComponentProps<typeof Ionicons>["name"];
const text = {
  uz: { login: "Sozlamalar uchun tizimga kiring.", signin: "Kirish", photo: "Profil rasmini o‘rnatish", switch: "Hisobni almashtirish", ask: "Chiqib, boshqa hisobga kirasizmi?", no: "Bekor qilish", you: "Siz", profile: "Profilim", saved: "Qoralamalar", notes: "Bildirishnomalar", activity: "Faolligingiz", posts: "post", followers: "obunachi", following: "obuna", who: "Kontentingizni kim ko‘radi", privacy: "Yopiq profil", views: "Profil ko‘rishlari", blocked: "Bloklanganlar", find: "Bloklash uchun aniq foydalanuvchi nomi", block: "Bloklash", unblock: "Ochish", missing: "Topilmadi" },
  en: { login: "Sign in to manage settings.", signin: "Sign in", photo: "Set profile photo", switch: "Switch account", ask: "Sign out to use another account?", no: "Cancel", you: "You", profile: "My profile", saved: "Saved drafts", notes: "Notifications", activity: "Your activity", posts: "posts", followers: "followers", following: "following", who: "Who can see your content", privacy: "Private profile", views: "Profile views", blocked: "Blocked", find: "Exact username to block", block: "Block", unblock: "Unblock", missing: "No one found" },
  ru: { login: "Войдите, чтобы открыть настройки.", signin: "Войти", photo: "Установить фото профиля", switch: "Сменить аккаунт", ask: "Выйти, чтобы войти в другой?", no: "Отмена", you: "Вы", profile: "Мой профиль", saved: "Черновики", notes: "Уведомления", activity: "Ваша активность", posts: "постов", followers: "подписчиков", following: "подписок", who: "Кто видит ваш контент", privacy: "Закрытый профиль", views: "Просмотры профиля", blocked: "Заблокированные", find: "Точное имя для блокировки", block: "Блокировать", unblock: "Разблокировать", missing: "Не найдено" },
};
export default function Settings({ language, light, go }: { language: "uz" | "en" | "ru"; light: boolean; go: (tab: "profile" | "saved" | "inbox") => void }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff"; const card = light ? "#ffffff" : "#1a1f2b";
  const [me, setMe] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [blocked, setBlocked] = useState<{ blocked: string; name: string }[]>([]);
  const [counts, setCounts] = useState([0, 0, 0]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    if (!me) return setProfile(null);
    const count = (table: string, column: string) => supabase.from(table).select("*", { count: "exact", head: true }).eq(column, me);
    const [p, b, posts, followers, following] = await Promise.all([
      supabase.from("profiles").select("username,avatar_path,is_private,show_views").eq("id", me).maybeSingle(),
      supabase.from("blocks").select("blocked,profiles!blocks_blocked_fkey(username)"),
      count("posts", "owner").eq("is_story", false), count("follows", "followee").eq("status", "accepted"), count("follows", "follower").eq("status", "accepted"),
    ]);
    setError(p.error?.message ?? b.error?.message ?? "");
    setProfile(p.data);
    setBlocked(((b.data ?? []) as any[]).map((r) => ({ blocked: r.blocked, name: r.profiles.username })));
    setCounts([posts.count ?? 0, followers.count ?? 0, following.count ?? 0]);
  }, [me]);
  useEffect(() => { load(); }, [load]);
  const run = async (action: PromiseLike<{ error: { message: string } | null }>) => {
    const { error: e } = await action;
    if (e) return setError(e.message);
    await load();
  };
  const photo = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
      if (r.canceled || !me) return;
      const path = `${me}/${Date.now()}.jpg`;
      const body = await (await fetch(r.assets[0].uri)).arrayBuffer();
      const up = await supabase.storage.from("avatars").upload(path, body, { contentType: r.assets[0].mimeType ?? "image/jpeg" });
      if (up.error) return setError(up.error.message);
      const old = profile?.avatar_path;
      await run(supabase.from("profiles").update({ avatar_path: path }).eq("id", me));
      if (old) await supabase.storage.from("avatars").remove([old]);
    } catch (e) { setError(String(e)); }
  };
  const block = async () => {
    const { data } = await supabase.from("profiles").select("id").eq("username", name.trim().toLowerCase().replace(/^@/, "")).neq("id", me!).maybeSingle();
    if (!data) return setError(t.missing);
    setError(""); setName("");
    await supabase.from("follows").delete().eq("follower", me!).eq("followee", data.id);
    await supabase.from("follows").delete().eq("follower", data.id).eq("followee", me!);
    await run(supabase.from("blocks").insert({ blocked: data.id }));
  };
  const row = (icon: Icon, tint: string, label: string, onPress?: () => void, value?: string, right?: React.ReactNode) => (
    <Pressable onPress={onPress} style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12, paddingHorizontal: 14 }}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: tint, alignItems: "center", justifyContent: "center" }}><Ionicons name={icon} size={20} color="#fff" /></View>
      <Text style={{ color, flex: 1, fontSize: 16, fontWeight: "600" }}>{label}</Text>
      {value !== undefined && <Text style={{ color: "#8591aa" }}>{value}</Text>}
      {right ?? <Ionicons name="chevron-forward" size={18} color="#8591aa" />}
    </Pressable>
  );
  const group = (children: React.ReactNode, title?: string) => (
    <View style={{ gap: 8 }}>
      {title && <Text style={{ color: "#8591aa", fontWeight: "800", marginLeft: 8 }}>{title}</Text>}
      <View style={{ backgroundColor: card, borderRadius: 24, paddingVertical: 4 }}>{children}</View>
    </View>
  );
  if (!me) return group(row("log-in", "#3b82f6", t.signin, () => go("profile")), t.login);
  const avatar = profile?.avatar_path ? supabase.storage.from("avatars").getPublicUrl(profile.avatar_path).data.publicUrl : null;
  return (
    <View style={{ gap: 18, marginBottom: 18 }}>
      <View style={{ alignItems: "center", gap: 10 }}>
        {avatar ? <Image source={{ uri: avatar }} style={{ width: 104, height: 104, borderRadius: 52 }} />
          : <View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: "#f2b56b", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#fff", fontSize: 46, fontWeight: "800" }}>{profile?.username?.slice(0, 1).toUpperCase()}</Text></View>}
        <Text style={{ color, fontSize: 24, fontWeight: "800" }}>@{profile?.username}</Text>
      </View>
      {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
      {group(<>
        {row("camera", "#3b82f6", t.photo, photo)}
        {row("swap-horizontal", "#64748b", t.switch, () => Alert.alert(t.switch, t.ask, [{ text: t.no, style: "cancel" }, { text: t.switch, onPress: async () => { await supabase.auth.signOut({ scope: "local" }); go("profile"); } }]))}
      </>)}
      {group(<>
        {row("person", "#ef6a5b", t.profile, () => go("profile"))}
        {row("bookmark", "#3b82f6", t.saved, () => go("saved"))}
        {row("notifications", "#ef4444", t.notes, () => go("inbox"))}
        {row("pulse", "#22c55e", t.activity, undefined, "", <Text style={{ color: "#8591aa", textAlign: "right" }}>{counts[0]} {t.posts}{"\n"}{counts[1]} {t.followers} · {counts[2]} {t.following}</Text>)}
      </>, t.you)}
      {group(<>
        {row("lock-closed", "#8b5cf6", t.privacy, undefined, undefined, <Switch value={profile?.is_private !== false} onValueChange={(v) => run(supabase.from("profiles").update({ is_private: v }).eq("id", me))} />)}
        {row("eye", "#f59e0b", t.views, undefined, undefined, <Switch value={!!profile?.show_views} onValueChange={(v) => run(supabase.from("profiles").update({ show_views: v }).eq("id", me))} />)}
        {row("ban", "#6b7280", t.blocked, () => setOpen(!open), String(blocked.length))}
        {open && <View style={{ padding: 14, gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TextInput value={name} onChangeText={setName} placeholder={t.find} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} style={{ flex: 1, color, height: 44, borderRadius: 22, paddingHorizontal: 16, borderWidth: 1, borderColor: "#8591aa" }} />
            <Pressable onPress={block}><Text style={{ color: "#ff4d6d", fontWeight: "800" }}>{t.block}</Text></Pressable>
          </View>
          {blocked.map((b) => <View key={b.blocked} style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color }}>@{b.name}</Text>
            <Pressable hitSlop={10} onPress={() => run(supabase.from("blocks").delete().eq("blocked", b.blocked))}><Text style={{ color: "#3b82f6", fontWeight: "800" }}>{t.unblock}</Text></Pressable>
          </View>)}
        </View>}
      </>, t.who)}
    </View>
  );
}
