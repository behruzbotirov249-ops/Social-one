// Social One
import React from "react";
import { Ionicons } from "@expo/vector-icons";
const icons = { home: "home-outline", discover: "search-outline", inbox: "notifications-outline", profile: "person-outline", chat: "chatbubbles-outline" } as const;
export default function NavIcon({ name, color }: { name: keyof typeof icons; color: string }) {
  return <Ionicons name={icons[name]} size={24} color={color} />;
}
