// Social One
import React, { useEffect, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder } from "expo-audio";
import * as ImagePicker from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "./Account";

export function Recorder({ to, me, done }: { to: string; me: string; done: () => void }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const send = async (uri: string, type: "audio" | "video", mime: string, ext: string) => {
    setBusy(true);
    const path = `${me}/${to}/${Date.now()}.${ext}`;
    const body = await (await fetch(uri)).arrayBuffer();
    const up = await supabase.storage.from("chat").upload(path, body, { contentType: mime });
    if (up.error) throw up.error;
    const row = await supabase.from("messages").insert({ recipient: to, body: type === "audio" ? "🎤" : "🎥", media_path: path, media_type: type });
    if (row.error) { await supabase.storage.from("chat").remove([path]); throw row.error; }
    done();
  };
  const safe = (work: () => Promise<void>) => () => { work().catch((e) => Alert.alert(e.message ?? String(e))).finally(() => setBusy(false)); };
  const voice = safe(async () => {
    if (!recording) {
      if (!(await AudioModule.requestRecordingPermissionsAsync()).granted) return Alert.alert("Microphone permission needed");
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      return setRecording(true);
    }
    setRecording(false);
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    if (recorder.uri) await send(recorder.uri, "audio", "audio/mp4", "m4a");
  });
  const video = safe(async () => {
    if (!(await ImagePicker.requestCameraPermissionsAsync()).granted) return Alert.alert("Camera permission needed");
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ["videos"], videoMaxDuration: 60, cameraType: ImagePicker.CameraType.front });
    if (!r.canceled) await send(r.assets[0].uri, "video", r.assets[0].mimeType ?? "video/quicktime", "mov");
  });
  const button = (label: string, icon: React.ComponentProps<typeof Ionicons>["name"], tint: string, onPress: () => void) => (
    <Pressable accessibilityLabel={label} disabled={busy} onPress={onPress} hitSlop={6} style={{ opacity: busy ? 0.4 : 1 }}><Ionicons name={icon} size={28} color={tint} /></Pressable>
  );
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      {!recording && button("Video message", "videocam", "#3b82f6", video)}
      {button(recording ? "Stop and send" : "Voice message", recording ? "stop-circle" : "mic", recording ? "#ff4d6d" : "#3b82f6", voice)}
      {recording && <Text style={{ color: "#ff4d6d", fontWeight: "800" }}>REC</Text>}
    </View>
  );
}
function Voice({ url }: { url: string }) {
  const player = useAudioPlayer(url);
  const status = useAudioPlayerStatus(player);
  const press = () => { if (status.playing) return player.pause(); if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) player.seekTo(0); player.play(); };
  return (
    <Pressable onPress={press} style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingVertical: 4 }}>
      <Ionicons name={status.playing ? "pause-circle" : "play-circle"} size={38} color="#fff" />
      <Text style={{ color: "#fff", fontWeight: "700" }}>▮▯▮▮▯▮▯▮ {Math.round(status.duration || 0)}s</Text>
    </Pressable>
  );
}
function Circle({ url }: { url: string }) {
  const player = useVideoPlayer(url);
  return (
    <Pressable onPress={() => { if (player.playing) player.pause(); else { if (player.currentTime >= player.duration) player.currentTime = 0; player.play(); } }}>
      <View pointerEvents="none" style={{ width: 200, height: 200, borderRadius: 100, overflow: "hidden", backgroundColor: "#000" }}><VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} /></View>
    </Pressable>
  );
}
export function Attachment({ path, type }: { path: string; type: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => { supabase.storage.from("chat").createSignedUrl(path, 3600).then(({ data }) => setUrl(data?.signedUrl ?? "")); }, [path]);
  if (!url) return <Text style={{ color: "#fff" }}>…</Text>;
  return type === "audio" ? <Voice url={url} /> : <Circle url={url} />;
}
