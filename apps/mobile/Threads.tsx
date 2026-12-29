// Social One
import Avatar from "./Avatar";
import UserLink from "./UserLink";
import ReportButton from "./Report";
import React, { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
const text = {
  uz: { title: "Fikrlar", new: "Nima gap?", post: "Joylash", reply: "Javob yozing", close: "Yopish" },
  en: { title: "Threads", new: "What’s new?", post: "Post", reply: "Reply", close: "Close" },
  ru: { title: "Треды", new: "Что нового?", post: "Опубликовать", reply: "Ответить", close: "Закрыть" },
};
export default function Threads({ language, light }: { language: "uz" | "en" | "ru"; light: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<string | null>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const load = async () => {
    const session = await supabase.auth.getSession();
    setMe(session.data.session?.user.id ?? null);
    const { data, error: e } = await supabase.from("notes").select("id,owner,body,profiles!notes_owner_fkey(username),note_replies(id,body,profiles(username))").order("id", { ascending: false }).limit(30);
    setError(e?.message ?? ""); setNotes(data ?? []);
  };
  const run = async (action: PromiseLike<{ error: { message: string } | null }>, key?: string) => {
    const { error: e } = await action;
    if (e) return setError(e.message);
    if (key) setDrafts((d) => ({ ...d, [key]: "" }));
    await load();
  };
  const input = (key: string, hint: string, send: (body: string) => void) => (
    <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
      <TextInput value={drafts[key] ?? ""} onChangeText={(v) => setDrafts((d) => ({ ...d, [key]: v }))} placeholder={hint} placeholderTextColor="#8591aa" maxLength={500} multiline style={{ flex: 1, color, padding: 12, borderRadius: 22, borderWidth: 1, borderColor: "#8591aa" }} />
      <Pressable accessibilityLabel={t.post} hitSlop={10} onPress={() => { const body = drafts[key]?.trim(); if (body) send(body); }}><Ionicons name="send" size={24} color={color} /></Pressable>
    </View>
  );
  return (
    <>
      <Pressable onPress={() => { setOpen(true); load(); }} style={{ flexDirection: "row", gap: 10, justifyContent: "center", alignItems: "center", padding: 16, marginBottom: 12, borderRadius: 26, backgroundColor: "#d3d3d6" }}>
        <Ionicons name="at" size={24} color="#111522" /><Text style={{ fontWeight: "800", color: "#111522" }}>{t.title}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: light ? "#eef1f8" : "#0b1020" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 16 }}>
            <Text style={{ color, fontWeight: "800", fontSize: 22 }}>{t.title}</Text>
            <Pressable hitSlop={12} onPress={() => setOpen(false)}><Text style={{ color, fontWeight: "800" }}>{t.close}</Text></Pressable>
          </View>
          <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 18 }}>
            {input("new", t.new, (body) => run(supabase.from("notes").insert({ body }), "new"))}
            {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
            {notes.map((n) => (
              <View key={n.id} style={{ gap: 8, padding: 14, borderRadius: 22, backgroundColor: "rgba(128,140,170,0.14)" }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <UserLink name={n.profiles.username}><View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Avatar name={n.profiles.username} size={32} /><Text style={{ color, fontWeight: "800" }}>@{n.profiles.username}</Text></View></UserLink>
                  {n.owner !== me && <ReportButton kind="thread" reported={n.owner} contentId={n.id} color={color} language={language} />}
                  {n.owner === me && <Pressable accessibilityLabel="Delete" hitSlop={12} onPress={() => run(supabase.from("notes").delete().eq("id", n.id))}><Ionicons name="trash-outline" size={18} color={color} /></Pressable>}
                </View>
                <Text style={{ color, fontSize: 16 }}>{n.body}</Text>
                {[...n.note_replies].sort((a, b) => a.id - b.id).map((r) => <Text key={r.id} style={{ color, marginLeft: 16 }}><Text style={{ fontWeight: "800" }}>@{r.profiles.username} </Text>{r.body}</Text>)}
                {input(String(n.id), t.reply, (body) => run(supabase.from("note_replies").insert({ note_id: n.id, body }), String(n.id)))}
              </View>
            ))}
          </ScrollView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </>
  );
}
