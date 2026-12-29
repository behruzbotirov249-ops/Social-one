// Social One
import React from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
const text = {
  uz: { report: "Shikoyat qilish", why: "Sababini tanlang", spam: "Spam", abuse: "Haqorat", unsafe: "Xavfli kontent", no: "Bekor qilish", ok: "Shikoyat yuborildi", again: "Siz allaqachon shikoyat qilgansiz", err: "Yuborilmadi" },
  en: { report: "Report", why: "Choose a reason", spam: "Spam", abuse: "Abuse", unsafe: "Unsafe content", no: "Cancel", ok: "Report sent", again: "You already reported this", err: "Could not send" },
  ru: { report: "Пожаловаться", why: "Выберите причину", spam: "Спам", abuse: "Оскорбления", unsafe: "Опасный контент", no: "Отмена", ok: "Жалоба отправлена", again: "Вы уже жаловались", err: "Не отправлено" },
};
type Props = { kind: "user" | "post" | "thread"; reported: string; contentId?: number; color: string; language: "uz" | "en" | "ru"; label?: boolean };
export default function ReportButton({ kind, reported, contentId, color, language, label }: Props) {
  const t = text[language];
  const send = async (reason: "spam" | "abuse" | "unsafe") => {
    const { error } = await supabase.from("reports").insert({ kind, reason, reported, content_id: contentId ?? null });
    Alert.alert(!error ? t.ok : error.code === "23505" ? t.again : t.err);
  };
  const ask = () => Alert.alert(t.report, t.why, [
    ...(["spam", "abuse", "unsafe"] as const).map((r) => ({ text: t[r], onPress: () => { send(r); } })),
    { text: t.no, style: "cancel" as const },
  ]);
  return (
    <Pressable accessibilityLabel={t.report} hitSlop={12} onPress={ask}>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="flag-outline" size={18} color={color} />
        {label && <Text style={{ color, fontWeight: "700" }}>{t.report}</Text>}
      </View>
    </Pressable>
  );
}
