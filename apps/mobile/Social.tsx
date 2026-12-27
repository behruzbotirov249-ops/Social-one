// Social One
import UserLink from "./UserLink";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "./Account";
import Feed from "./Feed";
type Props = { language: "uz" | "en" | "ru"; light: boolean };
type User = { id: string; username: string };
const text = {
  uz: { login: "Avval Profile bo‘limida kiring.", find: "Odamlarni qidiring", follow: "Obuna bo‘lish", wait: "So‘rov yuborildi", following: "Obunadasiz", back: "Orqaga", req: "Obuna so‘rovlari", ok: "Tasdiqlash", no: "Rad etish", views: "Profil ko‘rishlari (30 kun)", none: "Hozircha yo‘q.", off: "Ko‘rganlarni ko‘rish uchun Profile bo‘limida yoqing." },
  en: { login: "Sign in on Profile first.", find: "Find people", follow: "Follow", wait: "Requested", following: "Following", back: "Back", req: "Follow requests", ok: "Approve", no: "Decline", views: "Profile views (30 days)", none: "Nothing yet.", off: "Turn on Profile views on Profile to see viewers." },
  ru: { login: "Сначала войдите в Профиле.", find: "Поиск людей", follow: "Подписаться", wait: "Запрос отправлен", following: "Вы подписаны", back: "Назад", req: "Запросы на подписку", ok: "Одобрить", no: "Отклонить", views: "Просмотры профиля (30 дней)", none: "Пока пусто.", off: "Включите просмотры в Профиле." },
};
function useMe() {
  const [me, setMe] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return me;
}
const Button = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={{ paddingVertical: 10, paddingHorizontal: 18, borderRadius: 22, backgroundColor: "#9db7e6", alignItems: "center" }}><Text style={{ fontWeight: "800", color: "#111522" }}>{label}</Text></Pressable>
);
export function People({ language, light }: Props) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff"; const me = useMe();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<User[]>([]);
  const [open, setOpen] = useState<User | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const search = async (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase().replace(/[^a-z0-9._]/g, "");
    if (q.length < 2) return setFound([]);
    const { data, error: e } = await supabase.from("profiles").select("id,username").like("username", q.replace(/_/g, "\\_") + "%").neq("id", me!).limit(20);
    if (e) setError(e.message); else setFound(data);
  };
  const refresh = async (id: string) => {
    const { data, error: e } = await supabase.from("follows").select("status").eq("follower", me!).eq("followee", id).maybeSingle();
    if (e) setError(e.message);
    setStatus(data?.status ?? null); setVersion((n) => n + 1);
  };
  const view = async (p: User) => { setStatus(null); setError(""); setOpen(p); await supabase.rpc("record_view", { target: p.id }); await refresh(p.id); };
  const toggle = async () => {
    const { error: e } = status ? await supabase.from("follows").delete().eq("follower", me!).eq("followee", open!.id) : await supabase.from("follows").insert({ followee: open!.id });
    if (e) setError(e.message); else await refresh(open!.id);
  };
  if (!me) return <Text style={{ color, textAlign: "center", marginTop: 40 }}>{t.login}</Text>;
  return (
    <View style={{ gap: 12 }}>
      <TextInput value={query} onChangeText={search} placeholder={t.find} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} style={{ height: 46, borderRadius: 23, paddingHorizontal: 18, color, borderWidth: 1, borderColor: "#8591aa" }} />
      {found.map((p) => <UserLink key={p.id} name={p.username}><Text style={{ color, fontWeight: "800", fontSize: 17, paddingVertical: 14 }}>@{p.username}</Text></UserLink>)}
      <Modal visible={!!open} animationType="slide" onRequestClose={() => setOpen(null)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: light ? "#eef1f8" : "#0b1020" }}>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
            <Button label={t.back} onPress={() => setOpen(null)} />
            <Text style={{ color, fontWeight: "800", fontSize: 24 }}>@{open?.username}</Text>
            <Button label={status === "accepted" ? t.following : status === "pending" ? t.wait : t.follow} onPress={toggle} />
            {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
            {open && <Feed key={open.id + version} owner={open.id} language={language} light={light} />}
          </ScrollView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </View>
  );
}
export function Notifications({ language, light }: Props) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff"; const me = useMe();
  const [requests, setRequests] = useState<any[]>([]);
  const [views, setViews] = useState<any[]>([]);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    if (!me) return;
    const [mine, r, v] = await Promise.all([
      supabase.from("profiles").select("show_views").eq("id", me).maybeSingle(),
      supabase.from("follows").select("follower,profiles!follows_follower_fkey(username)").eq("followee", me).eq("status", "pending"),
      supabase.from("profile_views").select("viewer,viewed_at,profiles!profile_views_viewer_fkey(username)").eq("viewed", me).order("viewed_at", { ascending: false }).limit(50),
    ]);
    setError(r.error?.message ?? v.error?.message ?? "");
    setOn(!!mine.data?.show_views); setRequests(r.data ?? []); setViews(v.data ?? []);
  }, [me]);
  useEffect(() => { setRequests([]); setViews([]); load(); const timer = setInterval(load, 10000); return () => clearInterval(timer); }, [load]);
  const answer = async (follower: string, approve: boolean) => {
    const table = supabase.from("follows");
    const { error: e } = await (approve ? table.update({ status: "accepted" }) : table.delete()).eq("follower", follower).eq("followee", me!);
    if (e) setError(e.message); else await load();
  };
  if (!me) return <Text style={{ color, textAlign: "center", marginTop: 40 }}>{t.login}</Text>;
  const title = { color, fontWeight: "800" as const, fontSize: 18 };
  return (
    <View style={{ gap: 14 }}>
      {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
      <Text style={title}>{t.req}</Text>
      {requests.length === 0 && <Text style={{ color: "#8591aa" }}>{t.none}</Text>}
      {requests.map((r) => (
        <View key={r.follower} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Text style={{ color, flex: 1, fontWeight: "700" }}>@{r.profiles.username}</Text>
          <Button label={t.ok} onPress={() => answer(r.follower, true)} />
          <Button label={t.no} onPress={() => answer(r.follower, false)} />
        </View>
      ))}
      <Text style={title}>{t.views}</Text>
      {(!on || views.length === 0) && <Text style={{ color: "#8591aa" }}>{on ? t.none : t.off}</Text>}
      {!on && <Button label="ON" onPress={async () => { const { error: e } = await supabase.from("profiles").update({ show_views: true }).eq("id", me); if (e) setError(e.message); else load(); }} />}
      {on && views.map((v) => <UserLink key={v.viewer} name={v.profiles.username}><Text style={{ color, paddingVertical: 8 }}>@{v.profiles.username} · {new Date(v.viewed_at).toLocaleDateString()}</Text></UserLink>)}
    </View>
  );
}
