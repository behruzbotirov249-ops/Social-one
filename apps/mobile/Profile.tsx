// Social One
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { themed, Mode } from "./theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "socialone.profile.v1";
const fields = ["Social One", "Telegram", "Instagram", "YouTube", "TikTok", "Threads"];
const text = {
  uz: { title: "Foydalanuvchi nomlaringiz", note: "Faqat shu qurilmada saqlanadi. Hisob ulanmaydi va tekshirilmaydi. Parol kiritmang.", save: "Saqlash", ok: "Saqlandi", bad: "3–30 belgi: harf, raqam, nuqta yoki _", err: "Saqlash xatosi" },
  en: { title: "Your usernames", note: "Saved on this device only. This does not connect or verify accounts. Never enter a password.", save: "Save", ok: "Saved", bad: "3–30 characters: letters, numbers, dot or _", err: "Storage error" },
  ru: { title: "Ваши имена пользователя", note: "Хранится только на этом устройстве. Аккаунты не подключаются и не проверяются. Не вводите пароль.", save: "Сохранить", ok: "Сохранено", bad: "3–30 символов: буквы, цифры, точка или _", err: "Ошибка хранения" },
};
export default function Profile({ language, light, mode }: { language: "uz" | "en" | "ru"; light: boolean; mode: Mode }) {
  const s = themed(base, light, mode);
  const t = text[language];
  const [names, setNames] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<"" | "ok" | "bad" | "err">("");
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setNames(JSON.parse(v)); setReady(true); }).catch(() => setStatus("err"));
  }, []);
  const save = async () => {
    const clean = Object.fromEntries(fields.map((f) => [f, (names[f] ?? "").trim().replace(/^@/, "")]));
    if (Object.values(clean).some((v) => v && !/^[A-Za-z0-9._]{3,30}$/.test(v))) return setStatus("bad");
    try { await AsyncStorage.setItem(KEY, JSON.stringify(clean)); setNames(clean); setStatus("ok"); } catch { setStatus("err"); }
  };
  return (
    <View style={s.card}>
      <Text style={s.title}>{t.title}</Text>
      <Text style={s.note}>{t.note}</Text>
      {fields.map((f) => (
        <View key={f}>
          <Text style={s.label}>{f}</Text>
          <TextInput style={s.input} value={names[f] ?? ""} editable={ready} autoCapitalize="none" autoCorrect={false} maxLength={31}
            placeholder="@username" placeholderTextColor="#71809b" onChangeText={(v) => { setNames((n) => ({ ...n, [f]: v })); setStatus(""); }} />
        </View>
      ))}
      {status !== "" && <Text style={s.note}>{t[status]}</Text>}
      <Pressable style={[s.button, !ready && { opacity: 0.5 }]} disabled={!ready} onPress={save}><Text style={s.buttonText}>{t.save}</Text></Pressable>
    </View>
  );
}
const base = StyleSheet.create({
  card: { padding: 16, borderRadius: 22, backgroundColor: "#141d31", borderWidth: 1, borderColor: "#27344e" },
  title: { color: "#f2f5ff", fontSize: 18, fontWeight: "800" },
  note: { color: "#a4aec3", fontSize: 12, lineHeight: 17, marginTop: 8 },
  label: { color: "#d4ceff", fontSize: 12, fontWeight: "700", marginTop: 14, marginBottom: 6 },
  input: { height: 46, borderRadius: 23, paddingHorizontal: 18, color: "#fff", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(255,255,255,0.18)" },
  button: { marginTop: 16, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#9db7e6" },
  buttonText: { color: "#111522", fontWeight: "800", fontSize: 15 },
});
