// Social One
import React, { useEffect, useState } from "react";
import { Modal, Pressable, Switch, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./Account";
const KEY = "socialone.privacy.v1";
const text = {
  uz: { ask: "Hisobingiz turini tanlang", pub: "Ochiq", priv: "Yopiq", views: "Profil ko‘rishlari", info: "So‘nggi 30 kunda profilingizni ko‘rganlar shu yerda chiqadi. Faqat bu sozlamani yoqqanlar ko‘rsatiladi.", later: "Yopiq: postlaringizni faqat tasdiqlangan obunachilar ko‘radi. Ko‘rganlar Bildirishnomada." },
  en: { ask: "Choose your account type", pub: "Public", priv: "Private", views: "Profile views", info: "People who viewed your profile in the past 30 days will appear here. Only those who have turned on this setting will be shown.", later: "Private: only approved followers see your posts. Viewers are listed under Notifications." },
  ru: { ask: "Выберите тип аккаунта", pub: "Открытый", priv: "Закрытый", views: "Просмотры профиля", info: "Здесь появятся те, кто смотрел ваш профиль за последние 30 дней. Показываются только включившие эту настройку.", later: "Закрытый: посты видят только одобренные подписчики. Просмотры — в Уведомлениях." },
};
export default function Privacy({ language, light, show }: { language: "uz" | "en" | "ru"; light: boolean; show: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [v, setV] = useState<{ type: "" | "public" | "private"; views: boolean } | null>(null);
  useEffect(() => { AsyncStorage.getItem(KEY).then((s) => setV(s ? JSON.parse(s) : { type: "", views: false })).catch(() => setV({ type: "", views: false })); }, []);
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUid(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!uid || !v) return;
    supabase.from("profiles").select("is_private,show_views").eq("id", uid).maybeSingle().then(async ({ data }) => {
      if (!data) return;
      if (data.is_private === null) { if (v.type) await supabase.from("profiles").update({ is_private: v.type === "private", show_views: v.views }).eq("id", uid); }
      else setV({ type: data.is_private ? "private" : "public", views: data.show_views });
    });
  }, [uid, show, !!v]);
  if (!v) return null;
  const save = (n: typeof v) => { if (uid && n.type) supabase.from("profiles").update({ is_private: n.type === "private", show_views: n.views }).eq("id", uid).then(({ error }) => { if (error) setV(v); }); setV(n); AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); };
  const choices = (["public", "private"] as const).map((k) => (
    <Pressable key={k} onPress={() => save({ ...v, type: k })} style={{ padding: 14, borderRadius: 24, alignItems: "center", backgroundColor: v.type === k ? "#9db7e6" : "#d3d3d6" }}>
      <Text style={{ fontWeight: "800", color: "#111522" }}>{k === "public" ? t.pub : t.priv}</Text>
    </Pressable>
  ));
  return (
    <>
      <Modal visible={v.type === ""} transparent animationType="fade">
        <View style={{ flex: 1, justifyContent: "center", padding: 28, backgroundColor: "rgba(5,8,18,0.94)" }}>
          <View style={{ gap: 12 }}><Text style={{ color: "#fff", fontSize: 22, fontWeight: "800", textAlign: "center" }}>{t.ask}</Text>{choices}</View>
        </View>
      </Modal>
      {show && <View style={{ gap: 10, marginBottom: 18 }}>
        {choices}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color, fontWeight: "800", fontSize: 17 }}>{t.views}</Text>
          <Switch value={v.views} onValueChange={(views) => save({ ...v, views })} />
        </View>
        <Text style={{ color: "#8591aa" }}>{t.info} {t.later}</Text>
      </View>}
    </>
  );
}
