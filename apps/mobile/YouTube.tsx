// Social One
import React, { useRef, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
const close = { uz: "Yopish", en: "Close", ru: "Закрыть" };
export default function YouTube({ language }: { language: "uz" | "en" | "ru" }) {
  const [open, setOpen] = useState(false);
  const web = useRef<any>(null);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={{ flexDirection: "row", gap: 10, justifyContent: "center", alignItems: "center", padding: 16, marginBottom: 12, borderRadius: 26, backgroundColor: "#d3d3d6" }}>
        <Ionicons name="logo-youtube" size={24} color="#e60023" />
        <Text style={{ fontWeight: "800", color: "#111522" }}>YouTube</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: "#0f0f0f" }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 12 }}>
              <Pressable accessibilityLabel="Back" hitSlop={12} onPress={() => web.current?.goBack()}><Ionicons name="chevron-back" size={26} color="#fff" /></Pressable>
              <Pressable hitSlop={12} onPress={() => setOpen(false)}><Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>{close[language]}</Text></Pressable>
            </View>
            <WebView ref={web} source={{ uri: "https://m.youtube.com" }} style={{ flex: 1 }} originWhitelist={["*"]}
              onShouldStartLoadWithRequest={(r) => r.url.startsWith("https://") || r.url.startsWith("about:")}
              allowsInlineMediaPlayback allowsFullscreenVideo allowsBackForwardNavigationGestures startInLoadingState />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </>
  );
}
