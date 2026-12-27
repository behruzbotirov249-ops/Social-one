// Social One
import React, { useEffect, useMemo, useState } from "react";
import {
  Image, ImageSourcePropType, Pressable, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import NavIcon from "./NavIcon";
import Profile from "./Profile";
import Feed from "./Feed";
import Chat, { useUnread } from "./Chat";
import YouTube from "./YouTube";
import Blink from "./Blink";
import Stories from "./Stories";
import Threads from "./Threads";
import Settings from "./Settings";
import MyProfile from "./MyProfile";
import { People, Notifications } from "./Social";
import Account from "./Account";
import Privacy from "./Privacy";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { themed, Mode } from "./theme";

type Language = "uz" | "en" | "ru";
type Tab = "home" | "inbox" | "discover" | "studio" | "saved" | "accounts" | "settings" | "profile" | "chat";
type Platform = { name: string; subtitle: string; image: ImageSourcePropType; accent: string };

const platforms: Platform[] = [
  { name: "YouTube", subtitle: "Setup required", image: require("./assets/platforms/youtube.webp"), accent: "#ff3157" },
  { name: "Telegram", subtitle: "Setup required", image: require("./assets/platforms/telegram.webp"), accent: "#27a8e8" },
  { name: "Instagram", subtitle: "Setup required", image: require("./assets/platforms/instagram.webp"), accent: "#d946a5" },
];

const copy = {
  uz: {
    greeting: "Xush kelibsiz", headline: "Barcha ijtimoiy tarmoqlaringiz — bitta makonda.",
    sub: "Kontent, suhbatlar va sevimli platformalaringizni yagona boshqaruv markazida jamlang.",
    connect: "Hisoblarni ulash", platforms: "Platformalar", setup: "Sozlash kerak",
    create: "Tezkor yaratish", placeholder: "Nima ulashmoqchisiz?", save: "Qoralamani saqlash",
    yourSpace: "Sizning makoningiz", sample: "Bitta joy. Ko‘proq imkoniyat. Social One bilan raqamli hayotingizni tartibga soling.",
    overview: "Ish maydoni", connected: "Ulangan platformalar", drafts: "Qoralamalar",
    mode: "Interfeys rejimi", standard: "Standart", notice: "Bu birinchi mobil UI prototipi. Haqiqiy ulanish, xabarlar, sinxronlash va nashr qilish hali yoqilmagan.",
    saved: "Qoralama saqlandi.", empty: "Avval matn kiriting.",
    tabs: { home: "Bosh sahifa", profile: "Profil", chat: "Chatlar", inbox: "Bildirishnoma", discover: "Qidiruv", studio: "Yaratish", saved: "Saqlangan", accounts: "Hisoblar", settings: "Sozlama" },
  },
  en: {
    greeting: "Welcome back", headline: "All your social platforms. One space.",
    sub: "Bring your content, conversations and favourite platforms together in one command centre.",
    connect: "Connect accounts", platforms: "Platforms", setup: "Setup required",
    create: "Quick create", placeholder: "What would you like to share?", save: "Save draft",
    yourSpace: "Your space", sample: "One place. More possibilities. Bring your digital life together with Social One.",
    overview: "Workspace", connected: "Connected platforms", drafts: "Saved drafts",
    mode: "Experience mode", standard: "Standard", notice: "This is the first mobile UI prototype. Real connections, messaging, syncing and publishing are not active yet.",
    saved: "Draft saved.", empty: "Write something first.",
    tabs: { home: "Home", profile: "Profile", chat: "Chats", inbox: "Notifications", discover: "Search", studio: "Create", saved: "Saved", accounts: "Accounts", settings: "Settings" },
  },
  ru: {
    greeting: "С возвращением", headline: "Все ваши социальные платформы — в одном месте.",
    sub: "Объедините контент, переписки и любимые платформы в одном центре управления.",
    connect: "Подключить аккаунты", platforms: "Платформы", setup: "Требуется настройка",
    create: "Быстрое создание", placeholder: "Чем хотите поделиться?", save: "Сохранить черновик",
    yourSpace: "Ваше пространство", sample: "Одно место. Больше возможностей. Управляйте цифровой жизнью вместе с Social One.",
    overview: "Рабочее пространство", connected: "Подключённые платформы", drafts: "Черновики",
    mode: "Режим интерфейса", standard: "Стандартный", notice: "Это первый мобильный UI-прототип. Подключения, сообщения, синхронизация и публикация пока не активны.",
    saved: "Черновик сохранён.", empty: "Сначала введите текст.",
    tabs: { home: "Главная", profile: "Профиль", chat: "Чаты", inbox: "Уведомления", discover: "Поиск", studio: "Создать", saved: "Сохранено", accounts: "Аккаунты", settings: "Настройки" },
  },
} as const;

const nav: { key: "home" | "discover" | "chat" | "inbox" | "profile" }[] = [{ key: "home" }, { key: "discover" }, { key: "chat" }, { key: "inbox" }, { key: "profile" }];

function SocialOne() {
  const [language, setLanguage] = useState<Language>("uz");
  const [tab, setTab] = useState<Tab>("home");
  const [draft, setDraft] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const go = (next: Tab) => { setTab(next); setToast(""); };
  const unread = useUnread();
  const seen = React.useRef(0);
  useEffect(() => {
    if (unread > seen.current) setToast({ uz: "Yangi xabar", en: "New message", ru: "Новое сообщение" }[language]);
    seen.current = unread;
  }, [unread]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(""), 2500); return () => clearTimeout(id); }, [toast]);
  const x = { uz: { conn: "ulangan", local: "QURILMADA", demo: "NAMUNA", soon: "Bu bo‘lim hali ishlamaydi.", none: "Hozircha qoralama yo‘q." },
    en: { conn: "connected", local: "LOCAL DRAFT", demo: "SAMPLE", soon: "This section is not available yet.", none: "No drafts yet." },
    ru: { conn: "подключено", local: "НА УСТРОЙСТВЕ", demo: "ПРИМЕР", soon: "Этот раздел пока не работает.", none: "Черновиков пока нет." } }[language];
  const t = useMemo(() => copy[language], [language]);
  const [mode, setMode] = useState<Mode>("standard");
  const [light, setLight] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const styles = useMemo(() => themed(base, light, mode), [light, mode]);
  useEffect(() => {
    AsyncStorage.getItem("socialone.app.v1").then((v) => {
      if (v) { const d = JSON.parse(v); setLanguage(d.language); setMode(d.mode); setLight(d.light); setDrafts(d.drafts); }
      setLoaded(true);
    }).catch(() => setToast("Storage error"));
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem("socialone.app.v1", JSON.stringify({ language, mode, light, drafts })).catch(() => setToast("Storage error"));
  }, [loaded, language, mode, light, drafts]);
  const look = { uz: { young: "Yosh", standard: "Standart", comfort: "Qulay", dark: "Qorong‘i", light: "Yorug‘" },
    en: { young: "Young", standard: "Standard", comfort: "Comfort", dark: "Dark", light: "Light" },
    ru: { young: "Молодёжный", standard: "Стандартный", comfort: "Комфорт", dark: "Тёмная", light: "Светлая" } }[language];
  const chip = (label: string, on: boolean, press: () => void) => (
    <Pressable key={label} onPress={press} accessibilityState={{ selected: on }} style={{ flexGrow: 1, padding: 12, borderRadius: 22, alignItems: "center", backgroundColor: on ? "#9db7e6" : "rgba(128,140,170,0.18)" }}>
      <Text style={{ fontWeight: "700", color: on || light ? "#111522" : "#ffffff" }}>{label}</Text>
    </Pressable>
  );

  const saveDraft = () => {
    if (!draft.trim()) { setToast(t.empty); return; }
    setDrafts((current) => [draft.trim(), ...current]);
    setDraft("");
    setToast(t.saved);
    setTimeout(() => setToast(""), 2200);
  };

  const selectTab = (key: Tab) => setTab(key);
  const title = tab === "home" ? t.greeting : t.tabs[tab as keyof typeof t.tabs] ?? t.greeting;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={light ? "dark-content" : "light-content"} />
      <View style={styles.screen}>
        <View style={styles.topbar}>
          <View style={styles.brandRow}>
            <View style={styles.logo}><Text style={styles.logoText}>S</Text></View>
            <View><Text style={styles.brand}>Social One</Text><Text style={styles.topSubtitle}>{title}</Text></View>
          </View>
          <Pressable accessibilityLabel={t.tabs.settings} onPress={() => go("settings")} style={{ marginLeft: "auto", marginRight: 10, padding: 8 }}><Ionicons name="settings-outline" size={20} color={light ? "#32305f" : "#d4ceff"} /></Pressable>
          <View style={styles.languageSwitch}>
            {(["uz", "en", "ru"] as Language[]).map((lang) => (
              <Pressable key={lang} onPress={() => setLanguage(lang)} style={[styles.langButton, language === lang && styles.langActive]}>
                <Text style={[styles.langText, language === lang && styles.langTextActive]}>{lang.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
{tab === "home" && <Stories language={language} light={light} />}
{tab === "home" && <Blink language={language} light={light} />}
{tab === "home" && <YouTube language={language} />}
{tab === "home" && <Threads language={language} light={light} />}
{tab === "home" && <Feed language={language} light={light} />}
<Privacy language={language} light={light} show={false} />
{tab === "settings" && <Settings language={language} light={light} go={go} />}
{tab === "settings" && <View style={{ gap: 10, marginBottom: 6 }}>
  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{(["young", "standard", "comfort"] as Mode[]).map((m) => chip(look[m], mode === m, () => setMode(m)))}</View>
  <View style={{ flexDirection: "row", gap: 8 }}>{chip(look.dark, !light, () => setLight(false))}{chip(look.light, light, () => setLight(true))}</View>
</View>}
          {(tab === "accounts") && <>
<View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{t.platforms}</Text>
            <Text style={styles.sectionMeta}>0 / 3 {x.conn}</Text>
          </View>
          <View style={styles.platformGrid}>
            {platforms.map((platform) => (
              <Pressable key={platform.name} onPress={() => { go("accounts"); setToast(t.notice); }} style={styles.platformCard}>
                <View style={styles.platformFrame}><Image source={platform.image} style={styles.platformImage} resizeMode="cover" /></View>
                <Text style={styles.platformName}>{platform.name}</Text>
                <View style={styles.setupRow}><View style={[styles.dot, { backgroundColor: platform.accent }]} /><Text style={styles.setupText}>{t.setup}</Text></View>
              </Pressable>
            ))}
          </View>

          </>}
{(tab === "studio") && <>
<View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{t.create}</Text>
            <Text style={styles.sectionMeta}>{x.local}</Text>
          </View>
          <View style={styles.composer}>
            <View style={styles.avatar}><Text style={styles.avatarText}>B</Text></View>
            <TextInput value={draft} onChangeText={setDraft} placeholder={t.placeholder} placeholderTextColor="#71809b" style={styles.input} multiline />
            <Pressable style={styles.saveButton} onPress={saveDraft}><Text style={styles.saveText}>＋</Text></Pressable>
          </View>
          {drafts.length > 0 && <View style={styles.draftCard}><Text style={styles.draftLabel}>{t.drafts.toUpperCase()} · {drafts.length}</Text><Text style={styles.draftText}>{drafts[0]}</Text></View>}

          </>}
{(tab === "accounts") && <>
<View style={styles.overview}>
            <Text style={styles.sectionTitle}>{t.overview}</Text>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.connected}</Text><Text style={styles.overviewValue}>0 / 3</Text></View>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.drafts}</Text><Text style={styles.overviewValue}>{drafts.length}</Text></View>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.mode}</Text><Text style={styles.overviewValue}>{look[mode]}</Text></View>
            <Text style={styles.notice}>{t.notice}</Text>
          </View>
        </>}
{tab === "profile" && <MyProfile language={language} light={light} mode={mode} go={go} />}
{(tab === "saved") && <View style={styles.overview}><Text style={styles.sectionTitle}>{t.tabs.saved}</Text>
  {drafts.length === 0 ? <Text style={styles.notice}>{x.none}</Text> : drafts.map((d, i) => <Text key={i} style={styles.draftText}>{d}</Text>)}</View>}
{tab === "inbox" && <Notifications language={language} light={light} />}
{tab === "discover" && <People language={language} light={light} />}
{tab === "chat" && <Chat language={language} light={light} />}
</ScrollView>

        {toast !== "" && <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View>}
        <View style={styles.bottomBar}>
          {nav.map((item) => {
            const on = tab === item.key;
            return (
              <Pressable key={item.key} accessibilityRole="tab" accessibilityLabel={t.tabs[item.key]} accessibilityState={{ selected: on }} onPress={() => go(item.key)} style={[styles.tabButton, on && styles.tabActive]}>
                <View><NavIcon name={item.key} color={on ? "#1b1e29" : "#ffffff"} />{item.key === "chat" && unread > 0 && <View style={{ position: "absolute", top: -7, right: -11, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: "#ff4d6d", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#fff", fontSize: 11, fontWeight: "800" }}>{unread > 99 ? "99+" : unread}</Text></View>}</View>
                {on && <Text numberOfLines={1} style={styles.tabLabelActive}>{t.tabs[item.key]}</Text>}
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const base = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b1020" },
  screen: { flex: 1, backgroundColor: "#0b1020" },
  topbar: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#202b42" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#9386ff" },
  logoText: { color: "#101426", fontWeight: "900", fontSize: 23 },
  brand: { color: "#f7f8ff", fontSize: 16, fontWeight: "800", letterSpacing: -0.3 },
  topSubtitle: { color: "#91a0bb", fontSize: 11, marginTop: 2 },
  languageSwitch: { flexDirection: "row", gap: 3, padding: 3, backgroundColor: "#151e32", borderRadius: 12 },
  langButton: { paddingHorizontal: 7, paddingVertical: 6, borderRadius: 8 },
  langActive: { backgroundColor: "#31375a" },
  langText: { color: "#8795ae", fontSize: 10, fontWeight: "700" },
  langTextActive: { color: "#fff" },
  content: { padding: 16, paddingBottom: 26 },
  hero: { padding: 21, borderRadius: 23, backgroundColor: "#24234c", borderWidth: 1, borderColor: "#464576", overflow: "hidden" },
  heroGlow: { position: "absolute", width: 170, height: 170, borderRadius: 100, backgroundColor: "#6261b7", opacity: 0.28, right: -70, top: -90 },
  eyebrow: { color: "#b7b2ff", fontSize: 9, letterSpacing: 1.5, fontWeight: "800" },
  heroTitle: { color: "#fff", fontSize: 28, lineHeight: 34, fontWeight: "800", letterSpacing: -0.8, marginTop: 12 },
  heroText: { color: "#c5cce0", fontSize: 13, lineHeight: 20, marginTop: 10 },
  primaryButton: { alignSelf: "flex-start", marginTop: 17, backgroundColor: "#a99cff", paddingHorizontal: 15, paddingVertical: 11, borderRadius: 12 },
  primaryText: { color: "#14172a", fontWeight: "800", fontSize: 12 },
  arrow: { fontSize: 15 },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 23, marginBottom: 11 },
  sectionTitle: { color: "#f2f5ff", fontSize: 16, fontWeight: "800", letterSpacing: -0.3 },
  sectionMeta: { color: "#8290aa", fontSize: 9, letterSpacing: 0.8, fontWeight: "700" },
  platformGrid: { flexDirection: "row", gap: 9 },
  platformCard: { flex: 1, minWidth: 0, padding: 9, borderRadius: 17, backgroundColor: "#141d31", borderWidth: 1, borderColor: "#27344e" },
  platformFrame: { width: "100%", aspectRatio: 1, borderRadius: 12, overflow: "hidden" },
  platformImage: { width: "100%", height: "100%" },
  platformName: { color: "#f5f6ff", fontWeight: "800", fontSize: 11, marginTop: 9 },
  setupRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 5 },
  setupText: { color: "#a4aec3", fontSize: 8, flexShrink: 1 },
  composer: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: "#141d31", borderColor: "#27344e", borderWidth: 1, borderRadius: 16 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#e79b7d", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#24172b", fontWeight: "900" },
  input: { flex: 1, color: "#fff", fontSize: 12, minHeight: 38, maxHeight: 80, paddingVertical: 7 },
  saveButton: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#8f82f5", alignItems: "center", justifyContent: "center" },
  saveText: { color: "#15172b", fontSize: 23, lineHeight: 26 },
  draftCard: { marginTop: 9, padding: 14, backgroundColor: "#18263a", borderRadius: 14, borderWidth: 1, borderColor: "#30425b" },
  draftLabel: { color: "#a99cff", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  draftText: { color: "#e5e9f4", fontSize: 12, marginTop: 7, lineHeight: 18 },
  postCard: { backgroundColor: "#141d31", borderColor: "#27344e", borderWidth: 1, borderRadius: 18, padding: 14 },
  postHeader: { flexDirection: "row", alignItems: "center", gap: 9 },
  postAvatar: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#7774d9", alignItems: "center", justifyContent: "center" },
  postAvatarText: { color: "#fff", fontWeight: "900" },
  postAuthor: { color: "#f7f8ff", fontSize: 12, fontWeight: "800" },
  postMeta: { color: "#8997b1", fontSize: 10, marginTop: 3 },
  more: { color: "#98a5bd", marginLeft: "auto", letterSpacing: 2 },
  postText: { color: "#d1d9e9", fontSize: 12, lineHeight: 19, marginTop: 13, marginBottom: 12 },
  postArt: { height: 116, borderRadius: 14, backgroundColor: "#282b59", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#454778" },
  postArtText: { color: "#b7b3ff", fontSize: 22, fontWeight: "900", letterSpacing: 3 },
  postActions: { flexDirection: "row", gap: 23, paddingTop: 13 },
  action: { color: "#94a1b9", fontSize: 11 },
  overview: { marginTop: 22, padding: 16, borderRadius: 18, backgroundColor: "#141d31", borderWidth: 1, borderColor: "#27344e" },
  overviewRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#27344e" },
  overviewLabel: { color: "#9aa7bf", fontSize: 11 },
  overviewValue: { color: "#f2f5ff", fontSize: 11, fontWeight: "800" },
  notice: { color: "#9aa7bf", backgroundColor: "#0e1628", borderRadius: 12, padding: 12, fontSize: 10, lineHeight: 16, marginTop: 13 },
  toast: { position: "absolute", bottom: 82, left: 20, right: 20, padding: 12, borderRadius: 12, backgroundColor: "#e7e5ff", zIndex: 5 },
  toastText: { color: "#17172d", fontSize: 11, fontWeight: "700", textAlign: "center" },
  bottomBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", margin: 10, padding: 8, borderRadius: 22, backgroundColor: "#1c1f2a" },
  tabButton: { height: 52, minWidth: 52, borderRadius: 26, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  tabActive: { backgroundColor: "#d3d3d6", paddingHorizontal: 14, flexShrink: 1 },
  tabLabelActive: { color: "#14172a", fontSize: 12, fontWeight: "700", flexShrink: 1 },
});

export default function App() {
  return <SafeAreaProvider><SocialOne /></SafeAreaProvider>;
}
