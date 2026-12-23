import React, { useMemo, useState } from "react";
import {
  Image, ImageSourcePropType, Pressable, SafeAreaView, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View
} from "react-native";

type Language = "uz" | "en" | "ru";
type Tab = "home" | "inbox" | "discover" | "studio" | "saved" | "accounts" | "settings";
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
    tabs: { home: "Bosh sahifa", inbox: "Inbox", discover: "Kashf", studio: "Yaratish", saved: "Saqlangan", accounts: "Hisoblar", settings: "Sozlama" },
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
    tabs: { home: "Home", inbox: "Inbox", discover: "Discover", studio: "Create", saved: "Saved", accounts: "Accounts", settings: "Settings" },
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
    tabs: { home: "Главная", inbox: "Inbox", discover: "Обзор", studio: "Создать", saved: "Сохранено", accounts: "Аккаунты", settings: "Настройки" },
  },
} as const;

const nav: { key: Tab; glyph: string }[] = [
  { key: "home", glyph: "⌂" }, { key: "inbox", glyph: "✉" }, { key: "discover", glyph: "⌕" },
  { key: "studio", glyph: "✧" }, { key: "saved", glyph: "▱" },
];

export default function App() {
  const [language, setLanguage] = useState<Language>("uz");
  const [tab, setTab] = useState<Tab>("home");
  const [draft, setDraft] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const t = useMemo(() => copy[language], [language]);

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
      <StatusBar barStyle="light-content" backgroundColor="#0b1020" />
      <View style={styles.screen}>
        <View style={styles.topbar}>
          <View style={styles.brandRow}>
            <View style={styles.logo}><Text style={styles.logoText}>S</Text></View>
            <View><Text style={styles.brand}>Social One</Text><Text style={styles.topSubtitle}>{title}</Text></View>
          </View>
          <View style={styles.languageSwitch}>
            {(["uz", "en", "ru"] as Language[]).map((lang) => (
              <Pressable key={lang} onPress={() => setLanguage(lang)} style={[styles.langButton, language === lang && styles.langActive]}>
                <Text style={[styles.langText, language === lang && styles.langTextActive]}>{lang.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <Text style={styles.eyebrow}>SOCIAL ONE  /  YOUR DIGITAL SPACE</Text>
            <Text style={styles.heroTitle}>{t.headline}</Text>
            <Text style={styles.heroText}>{t.sub}</Text>
            <Pressable style={styles.primaryButton} onPress={() => selectTab("accounts")}>
              <Text style={styles.primaryText}>{t.connect} <Text style={styles.arrow}>↗</Text></Text>
            </Pressable>
          </View>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{t.platforms}</Text>
            <Text style={styles.sectionMeta}>0 / 3 connected</Text>
          </View>
          <View style={styles.platformGrid}>
            {platforms.map((platform) => (
              <Pressable key={platform.name} onPress={() => { setTab("accounts"); setToast(t.notice); }} style={styles.platformCard}>
                <Image source={platform.image} style={styles.platformImage} resizeMode="cover" />
                <Text style={styles.platformName}>{platform.name}</Text>
                <View style={styles.setupRow}><View style={[styles.dot, { backgroundColor: platform.accent }]} /><Text style={styles.setupText}>{t.setup}</Text></View>
              </Pressable>
            ))}
          </View>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{t.create}</Text>
            <Text style={styles.sectionMeta}>LOCAL DRAFT</Text>
          </View>
          <View style={styles.composer}>
            <View style={styles.avatar}><Text style={styles.avatarText}>B</Text></View>
            <TextInput value={draft} onChangeText={setDraft} placeholder={t.placeholder} placeholderTextColor="#71809b" style={styles.input} multiline />
            <Pressable style={styles.saveButton} onPress={saveDraft}><Text style={styles.saveText}>＋</Text></Pressable>
          </View>
          {drafts.length > 0 && <View style={styles.draftCard}><Text style={styles.draftLabel}>{t.drafts.toUpperCase()} · {drafts.length}</Text><Text style={styles.draftText}>{drafts[0]}</Text></View>}

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>{t.yourSpace}</Text>
            <Text style={styles.sectionMeta}>PREVIEW</Text>
          </View>
          <View style={styles.postCard}>
            <View style={styles.postHeader}><View style={styles.postAvatar}><Text style={styles.postAvatarText}>S</Text></View><View><Text style={styles.postAuthor}>Social One</Text><Text style={styles.postMeta}>Product update · Preview</Text></View><Text style={styles.more}>•••</Text></View>
            <Text style={styles.postText}>{t.sample}</Text>
            <View style={styles.postArt}><Text style={styles.postArtText}>ONE ✦ SPACE</Text></View>
            <View style={styles.postActions}><Text style={styles.action}>♡ 128</Text><Text style={styles.action}>↗ 24</Text><Text style={styles.action}>▱ 16</Text></View>
          </View>

          <View style={styles.overview}>
            <Text style={styles.sectionTitle}>{t.overview}</Text>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.connected}</Text><Text style={styles.overviewValue}>0 / 3</Text></View>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.drafts}</Text><Text style={styles.overviewValue}>{drafts.length}</Text></View>
            <View style={styles.overviewRow}><Text style={styles.overviewLabel}>{t.mode}</Text><Text style={styles.overviewValue}>{t.standard}</Text></View>
            <Text style={styles.notice}>{t.notice}</Text>
          </View>
        </ScrollView>

        {toast !== "" && <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View>}
        <View style={styles.bottomBar}>
          {nav.map((item) => (
            <Pressable key={item.key} onPress={() => selectTab(item.key)} style={styles.tabButton}>
              <Text style={[styles.tabGlyph, tab === item.key && styles.tabGlyphActive]}>{item.glyph}</Text>
              <Text numberOfLines={1} style={[styles.tabLabel, tab === item.key && styles.tabLabelActive]}>{t.tabs[item.key]}</Text>
              {tab === item.key && <View style={styles.tabIndicator} />}
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  platformImage: { width: "100%", aspectRatio: 1, borderRadius: 12 },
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
  bottomBar: { minHeight: 66, flexDirection: "row", alignItems: "center", justifyContent: "space-around", paddingHorizontal: 5, paddingBottom: 4, borderTopWidth: 1, borderTopColor: "#263149", backgroundColor: "rgba(17,25,43,0.96)" },
  tabButton: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, height: 58, position: "relative" },
  tabGlyph: { color: "#75839e", fontSize: 19 },
  tabGlyphActive: { color: "#b5aaff" },
  tabLabel: { color: "#7f8da6", fontSize: 8, fontWeight: "600" },
  tabLabelActive: { color: "#d4ceff" },
  tabIndicator: { position: "absolute", bottom: -4, width: 18, height: 2, borderRadius: 2, backgroundColor: "#a99cff" },
});
