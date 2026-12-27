// Social One
import Avatar from "./Avatar";
import React, { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Modal, Pressable, ScrollView, Share, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
type Item = { id: number; owner: string; url: string; name: string; likes: string[]; comments: { id: number; name: string; body: string }[] };
const text = {
  uz: { open: "To‘liq ekran", title: "Videolar", follow: "Obuna bo‘lish", following: "Obunadasiz", wait: "So‘rov yuborildi", add: "Izoh qo‘shing…", none: "Hozircha izoh yo‘q." },
  en: { open: "Full screen", title: "Videos", follow: "Follow", following: "Following", wait: "Requested", add: "Add comment…", none: "No comments yet." },
  ru: { open: "На весь экран", title: "Видео", follow: "Подписаться", following: "Подписки", wait: "Запрос отправлен", add: "Добавьте комментарий…", none: "Комментариев пока нет." },
};
let shown = 0;
const shadow = { textShadowColor: "rgba(0,0,0,0.8)", textShadowRadius: 6 };
function Player({ uri, paused }: { uri: string; paused: boolean }) {
  const player = useVideoPlayer(uri, (p) => { p.loop = true; p.play(); });
  useEffect(() => { if (paused) player.pause(); else player.play(); }, [paused, player]);
  return <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />;
}
function Action({ icon, label, color = "#fff", onPress }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; color?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={label || icon} onPress={onPress} style={{ alignItems: "center", padding: 8 }}>
      <Ionicons name={icon} size={34} color={color} style={shadow} />
      {label !== "" && <Text style={[{ color: "#fff", fontWeight: "700", fontSize: 13 }, shadow]}>{label}</Text>}
    </Pressable>
  );
}
export default function Reels({ language, items, me, auto, onLike, onComment }: { language: "uz" | "en" | "ru"; items: Item[]; me: string; auto: boolean; onLike: (p: Item) => void; onComment: (id: number, body: string) => void }) {
  const t = text[language];
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState("");
  const [follows, setFollows] = useState<Record<string, string>>({});
  const loadFollows = async () => {
    const { data } = await supabase.from("follows").select("followee,status").eq("follower", me);
    if (data) setFollows(Object.fromEntries(data.map((f) => [f.followee, f.status])));
  };
  const follow = async (id: string) => {
    if (follows[id]) return;
    await supabase.from("follows").insert({ followee: id });
    await loadFollows();
  };
  useEffect(() => {
    const newest = items[0]?.id ?? 0;
    if (auto && newest > shown) { shown = newest; setIndex(0); setPaused(false); setSheet(false); setOpen(true); loadFollows(); }
  }, [items[0]?.id]);
  const current = items[index];
  const send = () => { const body = draft.trim(); if (body && current) onComment(current.id, body); setDraft(""); };
  return (
    <>
      <Pressable onPress={() => { setIndex(0); setPaused(false); setSheet(false); setOpen(true); loadFollows(); }} style={{ padding: 14, marginBottom: 12, borderRadius: 26, alignItems: "center", backgroundColor: "#d3d3d6" }}><Text style={{ fontWeight: "800", color: "#111522" }}>▶ {t.open}</Text></Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: "#0b0f14" }}>
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <View style={{ flex: 1 }} onLayout={(e) => { if (!height) setHeight(e.nativeEvent.layout.height); }}>
              {height > 0 && <FlatList data={items} extraData={[index, paused, follows]} keyExtractor={(i) => String(i.id)} pagingEnabled showsVerticalScrollIndicator={false}
                getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
                onMomentumScrollEnd={(e) => { setIndex(Math.round(e.nativeEvent.contentOffset.y / height)); setPaused(false); setSheet(false); }}
                renderItem={({ item, index: i }) => {
                  const liked = item.likes.includes(me);
                  return (
                    <View style={{ height, overflow: "hidden" }}>
                      {i === index && <Player uri={item.url} paused={paused} />}
                      <Pressable accessibilityLabel="Play or pause" onPress={() => setPaused((p) => !p)} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center" }}>
                        {paused && i === index && <Ionicons name="play" size={72} color="rgba(255,255,255,0.8)" />}
                      </Pressable>
                      <View style={{ position: "absolute", right: 8, bottom: 20, gap: 10 }}>
                        <Action icon={liked ? "heart" : "heart-outline"} color={liked ? "#ff4d6d" : "#fff"} label={String(item.likes.length)} onPress={() => onLike(item)} />
                        <Action icon="chatbubble-outline" label={String(item.comments.length)} onPress={() => setSheet(true)} />
                        <Action icon="paper-plane-outline" label="" onPress={() => Share.share({ message: "@" + item.name + " · Social One" })} />
                      </View>
                      <View style={{ position: "absolute", left: 14, right: 80, bottom: 24, flexDirection: "row", alignItems: "center", gap: 10 }}>
                        <Avatar name={item.name} size={40} />
                        <Text numberOfLines={1} style={[{ color: "#fff", fontWeight: "800", fontSize: 16, flexShrink: 1 }, shadow]}>{item.name}</Text>
                        {item.owner !== me && <Pressable onPress={() => follow(item.owner)} style={{ borderWidth: 1, borderColor: "#fff", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}><Text style={{ color: "#fff", fontWeight: "700" }}>{follows[item.owner] === "accepted" ? t.following : follows[item.owner] ? t.wait : t.follow}</Text></Pressable>}
                      </View>
                    </View>
                  );
                }} />}
              <View style={{ position: "absolute", top: 8, left: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Pressable accessibilityLabel="Back" hitSlop={16} onPress={() => setOpen(false)}><Ionicons name="chevron-back" size={32} color="#fff" style={shadow} /></Pressable>
                <Text style={[{ color: "#fff", fontWeight: "800", fontSize: 24 }, shadow]}>{t.title}</Text>
              </View>
            </View>
            {sheet && <View style={{ maxHeight: 220, backgroundColor: "#161b22", borderTopLeftRadius: 22, borderTopRightRadius: 22 }}>
              <Pressable accessibilityLabel="Close comments" onPress={() => setSheet(false)} style={{ alignItems: "center", padding: 6 }}><Ionicons name="chevron-down" size={22} color="#fff" /></Pressable>
              <ScrollView contentContainerStyle={{ padding: 14, gap: 10 }}>
                {current?.comments.length === 0 && <Text style={{ color: "#8591aa" }}>{t.none}</Text>}
                {current?.comments.map((c) => <Text key={c.id} style={{ color: "#fff" }}><Text style={{ fontWeight: "800" }}>{c.name}  </Text>{c.body}</Text>)}
              </ScrollView>
            </View>}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 10 }}>
              <TextInput value={draft} onChangeText={setDraft} onFocus={() => setSheet(true)} onSubmitEditing={send} returnKeyType="send" maxLength={500} placeholder={t.add} placeholderTextColor="#aab2c0" style={{ flex: 1, height: 46, borderRadius: 23, paddingHorizontal: 20, color: "#fff", backgroundColor: "#1c222b" }} />
              {draft.trim() !== "" && <Pressable accessibilityLabel="Send" hitSlop={10} onPress={send}><Ionicons name="send" size={24} color="#fff" /></Pressable>}
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </>
  );
}
