// Social One
import React, { useCallback, useEffect, useState } from "react";
import { Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
import Avatar from "./Avatar";
const text = {
  uz: { info: "Faqat siz qo‘shgan odamlar joylashuvingizni ko‘radi. U Blink ochiq turganda yangilanadi.", add: "Oila a’zosining aniq foydalanuvchi nomi", share: "Ulashish", mine: "Joylashuvimni ko‘ra oladi", theirs: "Siz bilan ulashganlar", stop: "To‘xtatish", all: "Hammasini to‘xtatib, joylashuvimni o‘chirish", map: "Xaritada", none: "Hozircha yo‘q", missing: "Topilmadi", denied: "Sozlamalarda joylashuvga ruxsat bering.", close: "Yopish", login: "Avval Profile bo‘limida kiring." },
  en: { info: "Only people you add can see your location. It updates while Blink is open.", add: "Exact username of a family member", share: "Share", mine: "Can see my location", theirs: "Sharing with you", stop: "Stop", all: "Stop all and delete my location", map: "Map", none: "Nothing yet", missing: "No one found", denied: "Allow location access in Settings.", close: "Close", login: "Sign in on Profile first." },
  ru: { info: "Местоположение видят только добавленные вами люди. Оно обновляется, пока открыт Blink.", add: "Точное имя члена семьи", share: "Поделиться", mine: "Видят моё местоположение", theirs: "Делятся с вами", stop: "Отключить", all: "Отключить всех и удалить моё местоположение", map: "Карта", none: "Пока пусто", missing: "Не найдено", denied: "Разрешите геолокацию в Настройках.", close: "Закрыть", login: "Сначала войдите в Профиле." },
};
export default function Blink({ language, light }: { language: "uz" | "en" | "ru"; light: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<string | null>(null);
  const [mine, setMine] = useState<any[]>([]);
  const [theirs, setTheirs] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const session = await supabase.auth.getSession();
    const uid = session.data.session?.user.id ?? null;
    setMe(uid);
    if (!uid) return;
    const shares = await supabase.from("family_shares").select("owner,viewer,o:profiles!family_shares_owner_fkey(username),v:profiles!family_shares_viewer_fkey(username)");
    if (shares.error) return setError(shares.error.message);
    const rows = shares.data as any[];
    const out = rows.filter((r) => r.owner === uid);
    setMine(out);
    if (out.length) {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) setError(t.denied);
      else {
        const { coords } = await Location.getCurrentPositionAsync({});
        const saved = await supabase.from("locations").upsert({ user_id: uid, lat: coords.latitude, lng: coords.longitude, updated_at: new Date().toISOString() });
        if (saved.error) setError(saved.error.message);
      }
    }
    const incoming = rows.filter((r) => r.viewer === uid);
    const spots = incoming.length ? (await supabase.from("locations").select("user_id,lat,lng,updated_at").in("user_id", incoming.map((r) => r.owner))).data ?? [] : [];
    setTheirs(incoming.map((r) => ({ ...r, spot: spots.find((s) => s.user_id === r.owner) })));
  }, [language]);
  useEffect(() => {
    if (!open) return;
    const tick = () => load().catch((e) => setError(String(e)));
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, [open, load]);
  const add = async () => {
    const found = await supabase.from("profiles").select("id").eq("username", name.trim().toLowerCase().replace(/^@/, "")).neq("id", me!).maybeSingle();
    if (!found.data) return setError(t.missing);
    const { error: e } = await supabase.from("family_shares").insert({ viewer: found.data.id });
    setError(e?.message ?? ""); setName(""); load();
  };
  const stop = async (owner: string, viewer: string) => {
    const { error: e } = await supabase.from("family_shares").delete().eq("owner", owner).eq("viewer", viewer);
    setError(e?.message ?? ""); load();
  };
  const stopAll = async () => {
    const a = await supabase.from("family_shares").delete().eq("owner", me!);
    const b = await supabase.from("locations").delete().eq("user_id", me!);
    setError(a.error?.message ?? b.error?.message ?? ""); load();
  };
  const person = (key: string, username: string, right: React.ReactNode) => (
    <View key={key} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Avatar name={username} size={44} /><Text style={{ color, flex: 1, fontWeight: "700" }}>@{username}</Text>{right}</View>
  );
  const link = (label: string, onPress: () => void, tint = "#3b82f6") => <Pressable hitSlop={10} onPress={onPress}><Text style={{ color: tint, fontWeight: "800" }}>{label}</Text></Pressable>;
  const title = { color, fontWeight: "800" as const, fontSize: 17 };
  return (
    <>
      <Pressable onPress={() => { setError(""); setOpen(true); }} style={{ flexDirection: "row", gap: 10, justifyContent: "center", alignItems: "center", padding: 16, marginBottom: 12, borderRadius: 26, backgroundColor: "#d3d3d6" }}>
        <Ionicons name="location" size={22} color="#16a34a" /><Text style={{ fontWeight: "800", color: "#111522" }}>Blink</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: light ? "#eef1f8" : "#0b1020" }}>
          <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 14 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color, fontWeight: "800", fontSize: 26 }}>Blink</Text>{link(t.close, () => setOpen(false))}</View>
            <Text style={{ color: "#8591aa" }}>{me ? t.info : t.login}</Text>
            {me && <>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <TextInput value={name} onChangeText={setName} placeholder={t.add} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} style={{ flex: 1, color, height: 46, borderRadius: 23, paddingHorizontal: 16, borderWidth: 1, borderColor: "#8591aa" }} />
                {link(t.share, add)}
              </View>
              {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
              <Text style={title}>{t.theirs}</Text>
              {theirs.length === 0 && <Text style={{ color: "#8591aa" }}>{t.none}</Text>}
              {theirs.map((r) => person(r.owner, r.o.username, r.spot ? link(`${t.map} · ${new Date(r.spot.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`, () => Linking.openURL(`https://maps.apple.com/?ll=${r.spot.lat},${r.spot.lng}&q=${r.o.username}`)) : <Text style={{ color: "#8591aa" }}>{t.none}</Text>))}
              <Text style={title}>{t.mine}</Text>
              {mine.length === 0 && <Text style={{ color: "#8591aa" }}>{t.none}</Text>}
              {mine.map((r) => person(r.viewer, r.v.username, link(t.stop, () => stop(r.owner, r.viewer), "#ff4d6d")))}
              {mine.length > 0 && link(t.all, stopAll, "#ff4d6d")}
            </>}
          </ScrollView>
        </SafeAreaView></SafeAreaProvider>
      </Modal>
    </>
  );
}
