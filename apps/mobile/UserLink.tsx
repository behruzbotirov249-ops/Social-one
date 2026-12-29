// Social One
import ReportButton from "./Report";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";
import Avatar from "./Avatar";
import Feed from "./Feed";
function Sheet({ name, close }: { name: string; close: () => void }) {
  const [user, setUser] = useState<any>(null);
  const [me, setMe] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [counts, setCounts] = useState([0, 0]);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const uid = (await supabase.auth.getSession()).data.session?.user.id;
    if (!uid) return;
    setMe(uid);
    const { data, error: e } = await supabase.from("profiles").select("id,username,full_name,bio,is_private").eq("username", name).maybeSingle();
    if (!data) return setError(e?.message ?? "");
    setUser(data);
    if (data.id !== uid) await supabase.rpc("record_view", { target: data.id });
    const count = (column: string) => supabase.from("follows").select("*", { count: "exact", head: true }).eq(column, data.id).eq("status", "accepted");
    const [mine, a, b] = await Promise.all([supabase.from("follows").select("status").eq("follower", uid).eq("followee", data.id).maybeSingle(), count("followee"), count("follower")]);
    setStatus(mine.data?.status ?? null); setCounts([a.count ?? 0, b.count ?? 0]); setVersion((v) => v + 1);
  }, [name]);
  useEffect(() => { load(); }, [load]);
  const toggle = async () => {
    const { error: e } = status ? await supabase.from("follows").delete().eq("follower", me).eq("followee", user.id) : await supabase.from("follows").insert({ followee: user.id });
    if (e) setError(e.message); else load();
  };
  return (
    <SafeAreaProvider><SafeAreaView style={{ flex: 1, backgroundColor: "#0b1020" }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Pressable hitSlop={12} onPress={close}><Ionicons name="chevron-back" size={30} color="#fff" /></Pressable>
        <View style={{ alignItems: "center", gap: 6 }}>
          <Avatar name={name} size={100} />
          <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800" }}>{user?.is_private !== false && user ? "🔒 " : ""}@{name}</Text>
          {!!user?.full_name && <Text style={{ color: "#fff", fontWeight: "700" }}>{user.full_name}</Text>}
          {!!user?.bio && <Text style={{ color: "#c5ccdb", textAlign: "center" }}>{user.bio}</Text>}
          <Text style={{ color: "#8591aa" }}>{counts[0]} followers · {counts[1]} following</Text>
        </View>
        {user && user.id !== me && <Pressable onPress={toggle} style={{ padding: 13, borderRadius: 24, alignItems: "center", backgroundColor: "#9db7e6" }}><Text style={{ fontWeight: "800", color: "#111522" }}>{status === "accepted" ? "Following" : status ? "Requested" : "Follow"}</Text></Pressable>}
        {user && user.id !== me && <ReportButton kind="user" reported={user.id} color="#ff8095" language="en" label />}
        {error !== "" && <Text style={{ color: "#ff8095" }}>{error}</Text>}
        {user && <Feed key={version} owner={user.id} language="en" light={false} />}
      </ScrollView>
    </SafeAreaView></SafeAreaProvider>
  );
}
export default function UserLink({ name, children }: { name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)}>{children}</Pressable>
      {open && <Modal visible animationType="slide" onRequestClose={() => setOpen(false)}><Sheet name={name} close={() => setOpen(false)} /></Modal>}
    </>
  );
}
