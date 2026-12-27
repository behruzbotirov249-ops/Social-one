// Social One
import Avatar from "./Avatar";
import UserLink from "./UserLink";
import { Attachment, Recorder } from "./Media";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
type User = { id: string; username: string };
type Msg = { id: number; sender: string; recipient: string; body: string; read_at: string | null; created_at: string; media_path: string | null; media_type: string | null };
const text = {
  uz: { login: "Chat uchun Profile bo‘limida kiring.", find: "Qidirish", none: "Topilmadi", empty: "Hozircha suhbat yo‘q.", write: "Xabar", title: "Chatlar", all: "Hammasi", unread: "O‘qilmagan", del: "Xabar o‘chirilsinmi?", yes: "O‘chirish", no: "Bekor qilish" },
  en: { login: "Sign in on Profile to chat.", find: "Search", none: "No one found", empty: "No chats yet.", write: "Message", title: "Chats", all: "All", unread: "Unread", del: "Delete this message?", yes: "Delete", no: "Cancel" },
  ru: { login: "Войдите в Профиле, чтобы писать.", find: "Поиск", none: "Никого не найдено", empty: "Чатов пока нет.", write: "Сообщение", title: "Чаты", all: "Все", unread: "Непрочитанные", del: "Удалить сообщение?", yes: "Удалить", no: "Отмена" },
};
const clock = (d: string) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const when = (d: string) => (new Date(d).toDateString() === new Date().toDateString() ? clock(d) : new Date(d).toLocaleDateString([], { day: "2-digit", month: "2-digit" }));
export function useUnread() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let me: string | null = null;
    const load = async () => {
      if (!me) return setCount(0);
      const { count: n, error } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("recipient", me).is("read_at", null);
      if (!error) setCount(n ?? 0);
    };
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { me = s?.user.id ?? null; setTimeout(load, 0); });
    const channel = supabase.channel("unread-" + Date.now()).on("postgres_changes", { event: "*", schema: "public", table: "messages" }, load).subscribe();
    const timer = setInterval(load, 5000);
    return () => { data.subscription.unsubscribe(); clearInterval(timer); supabase.removeChannel(channel); };
  }, []);
  return count;
}
export default function Chat({ language, light }: { language: "uz" | "en" | "ru"; light: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [me, setMe] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<User[] | null>(null);
  const [open, setOpen] = useState<User | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const list = useRef<any>(null);
  const searchBox = useRef<any>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setMe(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setMe(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    const { data, error: e } = await supabase.from("messages").select("id,sender,recipient,body,read_at,created_at,media_path,media_type").order("id", { ascending: false }).limit(300);
    if (e) return setError(e.message);
    setMsgs(data);
    const ids = [...new Set(data.flatMap((m) => [m.sender, m.recipient]))];
    if (!ids.length) return;
    const people = await supabase.from("profiles").select("id,username").in("id", ids);
    if (people.data) setNames(Object.fromEntries(people.data.map((p) => [p.id, p.username])));
  }, []);
  useEffect(() => {
    setMsgs([]); setOpen(null);
    if (!me) return;
    load();
    const channel = supabase.channel("messages-" + me + "-" + Date.now()).on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => load()).subscribe();
    const timer = setInterval(load, 5000);
    return () => { clearInterval(timer); supabase.removeChannel(channel); };
  }, [me, load]);
  useEffect(() => {
    if (!me || !open || !msgs.some((m) => m.sender === open.id && m.recipient === me && !m.read_at)) return;
    supabase.from("messages").update({ read_at: new Date().toISOString() }).eq("recipient", me).eq("sender", open.id).is("read_at", null).then(({ error: e }) => { if (e) setError(e.message); else load(); });
  }, [me, open, msgs, load]);
  const search = async (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase().replace(/[^a-z0-9._]/g, "");
    if (q.length < 2) return setFound(null);
    const { data, error: e } = await supabase.from("profiles").select("id,username").like("username", q.replace(/_/g, "\\_") + "%").neq("id", me!).limit(20);
    if (e) setError(e.message); else setFound(data);
  };
  const send = async () => {
    const body = draft.trim();
    if (!body || !open || sending) return;
    setSending(true); setError("");
    const { error: e } = await supabase.from("messages").insert({ recipient: open.id, body });
    if (e) setError(e.message); else { setDraft(""); await load(); }
    setSending(false);
  };
  const remove = (id: number) => Alert.alert(t.del, "", [{ text: t.no, style: "cancel" }, { text: t.yes, style: "destructive", onPress: async () => {
    const { error: e } = await supabase.from("messages").delete().eq("id", id);
    if (e) setError(e.message); else load();
  } }]);
  if (!me) return <Text style={{ color, textAlign: "center", marginTop: 40 }}>{t.login}</Text>;
  const other = (m: Msg) => (m.sender === me ? m.recipient : m.sender);
  const unreadFrom = (id: string) => msgs.filter((m) => m.sender === id && m.recipient === me && !m.read_at).length;
  const chats = msgs.filter((m, i) => msgs.findIndex((x) => other(x) === other(m)) === i).filter((m) => !onlyUnread || unreadFrom(other(m)) > 0);
  const row = (id: string, name: string, last?: Msg) => {
    const unread = unreadFrom(id);
    return (
      <Pressable key={id} onPress={() => { setOpen({ id, username: name }); setDraft(""); setError(""); }} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Avatar name={name} size={58} />
        <View style={{ flex: 1, paddingVertical: 14, borderBottomWidth: 0.5, borderColor: "rgba(128,140,170,0.35)" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text numberOfLines={1} style={{ color, fontWeight: "800", fontSize: 17, flex: 1 }}>{name}</Text>
            {last?.sender === me && <Ionicons name={last.read_at ? "checkmark-done" : "checkmark"} size={18} color="#3b82f6" />}
            {last && <Text style={{ color: "#8591aa", fontSize: 13 }}>{when(last.created_at)}</Text>}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
            <Text numberOfLines={1} style={{ color: "#8591aa", flex: 1 }}>{last?.body ?? "@" + name}</Text>
            {unread > 0 && <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: "#3b82f6", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>{unread}</Text></View>}
          </View>
        </View>
      </Pressable>
    );
  };
  const field = { flex: 1, minHeight: 44, borderRadius: 22, paddingHorizontal: 18, color, backgroundColor: "rgba(128,140,170,0.18)" };
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ color, fontSize: 30, fontWeight: "800" }}>{t.title}</Text>
        <Pressable accessibilityLabel={t.find} onPress={() => searchBox.current?.focus()} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#3b82f6", alignItems: "center", justifyContent: "center" }}><Ionicons name="create-outline" size={22} color="#fff" /></Pressable>
      </View>
      <View style={{ flexDirection: "row" }}><TextInput ref={searchBox} style={field} value={query} onChangeText={search} placeholder={t.find} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} /></View>
      <View style={{ flexDirection: "row", padding: 4, borderRadius: 24, backgroundColor: "rgba(128,140,170,0.18)" }}>
        {[false, true].map((v) => <Pressable key={String(v)} onPress={() => setOnlyUnread(v)} style={{ flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 20, backgroundColor: onlyUnread === v ? "#d3d3d6" : "transparent" }}><Text style={{ fontWeight: "800", color: onlyUnread === v ? "#111522" : color }}>{v ? t.unread : t.all}</Text></Pressable>)}
      </View>
      <View>
        {found ? (found.length ? found.map((p) => row(p.id, p.username)) : <Text style={{ color }}>{t.none}</Text>)
          : chats.length ? chats.map((m) => row(other(m), names[other(m)] ?? "…", m))
          : <Text style={{ color, textAlign: "center", marginTop: 30 }}>{t.empty}</Text>}
      </View>
      {error !== "" && !open && <Text style={{ color: "#ff8095" }}>{error}</Text>}
      <Modal visible={!!open} animationType="slide" onRequestClose={() => setOpen(null)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: light ? "#dfe6f3" : "#0b1020" }}>
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: light ? "#ffffff" : "#161b29" }}>
              <Pressable accessibilityLabel="Back" hitSlop={12} onPress={() => setOpen(null)}><Ionicons name="chevron-back" size={28} color="#3b82f6" /></Pressable>
              <UserLink name={open?.username ?? ""}><View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Avatar name={open?.username ?? ""} size={40} /><Text style={{ color, fontWeight: "800", fontSize: 18 }}>{open?.username}</Text></View></UserLink>
            </View>
            <ScrollView ref={list} contentContainerStyle={{ padding: 10, gap: 6 }} onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}>
              {msgs.filter((m) => open && other(m) === open.id).reverse().map((m) => {
                const own = m.sender === me;
                return (
                  <Pressable key={m.id} onLongPress={own ? () => remove(m.id) : undefined} style={{ alignSelf: own ? "flex-end" : "flex-start", maxWidth: "82%", paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, borderBottomRightRadius: own ? 4 : 18, borderBottomLeftRadius: own ? 18 : 4, backgroundColor: own ? "#3b82f6" : light ? "#ffffff" : "#232a3b" }}>
                    {m.media_path ? <View style={{ backgroundColor: "#3b82f6", borderRadius: 16, padding: 6 }}><Attachment path={m.media_path} type={m.media_type!} /></View> : <Text style={{ color: own ? "#fff" : color, fontSize: 16 }}>{m.body}</Text>}
                    <View style={{ flexDirection: "row", alignSelf: "flex-end", alignItems: "center", gap: 3 }}>
                      <Text style={{ color: own ? "#dbe8ff" : "#8591aa", fontSize: 11 }}>{clock(m.created_at)}</Text>
                      {own && <Ionicons name={m.read_at ? "checkmark-done" : "checkmark"} size={14} color="#fff" />}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            {error !== "" && <Text style={{ color: "#ff8095", paddingHorizontal: 14 }}>{error}</Text>}
            <View style={{ flexDirection: "row", gap: 10, padding: 10, alignItems: "center" }}>
              <TextInput style={field} value={draft} onChangeText={setDraft} placeholder={t.write} placeholderTextColor="#8591aa" multiline maxLength={2000} />
              <Recorder me={me} to={open?.id ?? ""} done={load} />
              <Pressable accessibilityLabel="Send" disabled={sending} onPress={send} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#3b82f6", alignItems: "center", justifyContent: "center" }}><Ionicons name="arrow-up" size={24} color="#fff" /></Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </View>
  );
}
