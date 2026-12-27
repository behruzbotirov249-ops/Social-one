// Social One
import Avatar from "./Avatar";
import React, { useEffect, useState } from "react";
import { AppState, Pressable, Text, TextInput, View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createClient, Session } from "@supabase/supabase-js";

// SecureStore items should stay small, so the session is stored in chunks.
const storage = {
  async getItem(k: string) {
    const n = Number(await SecureStore.getItemAsync(k + ".n"));
    if (!n) return null;
    const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(`${k}.${i}`)));
    return parts.some((p) => p === null) ? null : parts.join("");
  },
  async setItem(k: string, v: string) {
    const parts = v.match(/[\s\S]{1,500}/g) ?? [];
    await Promise.all(parts.map((p, i) => SecureStore.setItemAsync(`${k}.${i}`, p)));
    await SecureStore.setItemAsync(k + ".n", String(parts.length));
  },
  async removeItem(k: string) { await SecureStore.deleteItemAsync(k + ".n"); },
};
export const supabase = createClient("https://qoqxudahgvjdnuvjasuu.supabase.co", "sb_publishable_JXV5TPxR7p5plXnOy8IVPQ_os8ihJ04", { auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
AppState.addEventListener("change", (s) => { if (s === "active") supabase.auth.startAutoRefresh(); else supabase.auth.stopAutoRefresh(); });

const text = {
  uz: { in: "Kirish", up: "Ro‘yxatdan o‘tish", out: "Chiqish", email: "Email", pass: "Parol (kamida 8 belgi)", user: "Foydalanuvchi nomi", bad: "Email, parol va nomni tekshiring (nom: a-z, 0-9, . _)", check: "Emailingizdagi tasdiqlash havolasini bosing, so‘ng kiring.", taken: "Bu nom band. Boshqasini tanlang.", save: "Nomni saqlash" },
  en: { in: "Sign in", up: "Create account", out: "Sign out", email: "Email", pass: "Password (8+ characters)", user: "Username", bad: "Check email, password and username (a-z, 0-9, . _)", check: "Tap the confirmation link in your email, then sign in.", taken: "That username is taken. Choose another.", save: "Save username" },
  ru: { in: "Войти", up: "Создать аккаунт", out: "Выйти", email: "Email", pass: "Пароль (от 8 символов)", user: "Имя пользователя", bad: "Проверьте email, пароль и имя (a-z, 0-9, . _)", check: "Нажмите ссылку подтверждения в письме, затем войдите.", taken: "Это имя занято. Выберите другое.", save: "Сохранить имя" },
};
export default function Account({ language, light }: { language: "uz" | "en" | "ru"; light: boolean }) {
  const t = text[language]; const color = light ? "#151a2b" : "#f2f5ff";
  const [session, setSession] = useState<Session | null>(null);
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [saved, setSaved] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const id = session?.user.id;
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  const saveName = async (uid: string, name: string) => {
    const { error } = await supabase.from("profiles").upsert({ id: uid, username: name });
    if (error) setMessage(error.code === "23505" ? t.taken : error.message);
    else { setSaved(name); setMessage(""); }
  };
  useEffect(() => {
    setSaved("");
    if (!session) return;
    supabase.from("profiles").select("username").eq("id", session.user.id).maybeSingle().then(({ data, error }) => {
      if (error) return setMessage(error.message);
      if (data) return setSaved(data.username);
      const wanted = session.user.user_metadata.username;
      if (wanted) { setUsername(wanted); saveName(session.user.id, wanted); }
    });
  }, [id]);
  const submit = async () => {
    const mail = email.trim(); const name = username.trim().toLowerCase();
    if (!mail.includes("@") || password.length < 8 || (signup && !/^[a-z0-9._]{3,30}$/.test(name))) return setMessage(t.bad);
    setBusy(true); setMessage("");
    try {
      const { data, error } = signup
        ? await supabase.auth.signUp({ email: mail, password, options: { data: { username: name } } })
        : await supabase.auth.signInWithPassword({ email: mail, password });
      if (error) setMessage(error.message);
      else { setPassword(""); if (!data.session) { setSignup(false); setMessage(t.check); } }
    } catch (e) { setMessage(String(e)); } finally { setBusy(false); }
  };
  const field = { height: 48, borderRadius: 24, paddingHorizontal: 18, color, borderWidth: 1, borderColor: "#8591aa" };
  const button = (label: string, press: () => void) => (
    <Pressable disabled={busy} onPress={press} style={{ height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#9db7e6", opacity: busy ? 0.5 : 1 }}>
      <Text style={{ fontWeight: "800", color: "#111522" }}>{label}</Text>
    </Pressable>
  );
  const nameField = <TextInput style={field} value={username} onChangeText={setUsername} placeholder={t.user} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} />;
  return (
    <View style={{ gap: 10, marginBottom: 18 }}>
      {session ? <>
        {saved !== "" && <Avatar name={saved} size={88} />}
        <Text style={{ color, fontSize: 18, fontWeight: "800" }}>{saved ? "@" + saved : session.user.email}</Text>
        {!saved && <>{nameField}{button(t.save, () => /^[a-z0-9._]{3,30}$/.test(username) ? saveName(session.user.id, username) : setMessage(t.bad))}</>}
        {button(t.out, async () => { const { error } = await supabase.auth.signOut({ scope: "local" }); if (error) setMessage(error.message); })}
      </> : <>
        <TextInput style={field} value={email} onChangeText={setEmail} placeholder={t.email} placeholderTextColor="#8591aa" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
        <TextInput style={field} value={password} onChangeText={setPassword} placeholder={t.pass} placeholderTextColor="#8591aa" secureTextEntry />
        {signup && nameField}
        {button(signup ? t.up : t.in, submit)}
        <Pressable onPress={() => { setSignup(!signup); setMessage(""); }}><Text style={{ color, textAlign: "center", padding: 8 }}>{signup ? t.in : t.up}</Text></Pressable>
      </>}
      {message !== "" && <Text style={{ color: "#ff8095" }}>{message}</Text>}
    </View>
  );
}
