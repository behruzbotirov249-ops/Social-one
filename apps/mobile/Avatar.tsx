// Social One
import React, { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import { supabase } from "./Account";
const cache: Record<string, { at: number; url: Promise<string | null> }> = {};
function find(name: string) {
  const hit = cache[name];
  if (hit && Date.now() - hit.at < 15000) return hit.url;
  const url = Promise.resolve(supabase.from("profiles").select("avatar_path").eq("username", name).maybeSingle())
    .then(({ data }) => data?.avatar_path ? supabase.storage.from("avatars").getPublicUrl(data.avatar_path).data.publicUrl : null);
  cache[name] = { at: Date.now(), url };
  return url;
}
export default function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { let on = true; setUrl(null); if (name) find(name).then((v) => { if (on) setUrl(v); }).catch(() => {}); return () => { on = false; }; }, [name]);
  const round = { width: size, height: size, borderRadius: size / 2 };
  return url ? <Image source={{ uri: url }} style={round} /> : (
    <View style={[round, { backgroundColor: "#f2b56b", alignItems: "center", justifyContent: "center" }]}><Text style={{ color: "#fff", fontWeight: "800", fontSize: size * 0.42 }}>{name.slice(0, 1).toUpperCase()}</Text></View>
  );
}
