import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useAuth } from "../../lib/auth";

/**
 * Bottom navigation is the OS's OWN tab bar (UITabBar on iOS, the
 * Material navigation bar on Android) instead of a hand-drawn pill.
 * On iOS 26 the system draws it as the floating Liquid Glass capsule —
 * the genuine article, rendered by Apple, not an imitation.
 * (Copied 1:1 from the proven Rewards setup, same
 * expo-router/react-native-screens versions; tab names adapted.)
 *
 * Session guard: the tabs exist ONLY behind a real signed-in session.
 * Any route that lands here without one is bounced to onboarding.
 * While the provider is still restoring the session, render the black
 * backdrop instead of flashing either the tabs or a redirect.
 *
 * NOTE: there is no separate "Companion" tab — per concept-visual-v2
 * the tab bar is Chat / Feed / Ideas / Tasks / More, and the companion
 * world (house + garden, voice call button) lives on its own screen,
 * reached by tapping the avatar on the Feed tab or from More.
 *
 * tvOS (Nov 27, 2026, mirroring the Flight Journal pilot): NativeTabs
 * (Liquid Glass UITabBar) is not the tvOS navigation model — Apple TV
 * needs a focus-driven bar the Siri Remote can move through. The JS
 * Tabs bar below is built from Pressables, which the react-native-tvos
 * fork makes focusable with native focus events, so the same five tabs
 * render and are reachable by remote. iOS/Android never take this
 * branch (Platform.isTV is false there); macOS resolves
 * _layout.macos.tsx instead and is untouched.
 */

const TAB_ACTIVE = "#ffffff";
const TAB_INACTIVE = "#666666";

interface TabDef {
  name: string;
  label: string;
  title: string;
  ion: {
    focused: keyof typeof Ionicons.glyphMap;
    outline: keyof typeof Ionicons.glyphMap;
  };
}

const TABS: TabDef[] = [
  { name: "index", label: "Chat", title: "Chat", ion: { focused: "chatbubble", outline: "chatbubble-outline" } },
  { name: "feed", label: "Feed", title: "Feed", ion: { focused: "newspaper", outline: "newspaper-outline" } },
  { name: "ideas", label: "Ideas", title: "Ideas", ion: { focused: "bulb", outline: "bulb-outline" } },
  { name: "tasks", label: "Tasks", title: "Tasks", ion: { focused: "checkbox", outline: "checkbox-outline" } },
  { name: "more", label: "More", title: "More", ion: { focused: "ellipsis-horizontal-circle", outline: "ellipsis-horizontal-circle-outline" } },
];

function NativeTabsLayout() {
  return (
    <NativeTabs
      tintColor="#ffffff"
      iconColor={{ default: "#666666", selected: "#ffffff" }}
      labelStyle={{
        default: { color: "#666666", fontWeight: "500" },
        selected: { color: "#ffffff", fontWeight: "700" },
      }}
    >
      <NativeTabs.Trigger
        name="index"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "message", selected: "message.fill" }}
          md="chat"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="feed"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Feed</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "newspaper", selected: "newspaper.fill" }}
          md="feed"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="ideas"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Ideas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "lightbulb", selected: "lightbulb.fill" }}
          md="lightbulb"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="tasks"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Tasks</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "checkmark.square", selected: "checkmark.square.fill" }}
          md="check_box"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="more"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>More</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "ellipsis.circle", selected: "ellipsis.circle.fill" }}
          md="more_horiz"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

/* ------------------------------------------------------------------ */
/* tvOS JS tab bar (Pressables — focusable via the react-native-tvos  */
/* fork's native focus events, driven by the Siri Remote)             */
/* ------------------------------------------------------------------ */

interface GlassBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (e: { type: string; target: string; canPreventDefault: boolean }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string) => void;
  };
  insets: { top: number; right: number; bottom: number; left: number };
}

function GlassTabBar({ state, navigation, insets }: GlassBarProps) {
  const barStyle: ViewStyle = {
    // Safe-area inset as INTERNAL padding: the bar background runs to
    // the very bottom edge of the screen while the icons stay clear.
    paddingBottom: Math.max(insets.bottom, 8),
  };
  return (
    <View style={[styles.glassBar, barStyle]}>
      {state.routes.map((route, i) => {
        const def = TABS.find((t) => t.name === route.name) ?? TABS[0];
        const focused = state.index === i;
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={styles.glassTab}>
            <Ionicons
              name={focused ? def.ion.focused : def.ion.outline}
              size={22}
              color={focused ? TAB_ACTIVE : TAB_INACTIVE}
            />
            <Text style={[styles.glassLabel, focused && styles.glassLabelActive]}>{def.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TvTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...(props as unknown as GlassBarProps)} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "#000000" },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
      ))}
    </Tabs>
  );
}

export default function TabsLayout() {
  const { status } = useAuth();

  if (status === "loading") {
    return <View style={{ flex: 1, backgroundColor: "#000000" }} />;
  }
  if (status !== "signedIn") {
    return <Redirect href="/onboarding" />;
  }

  // tvOS: JS Tabs bar (see header). Platform.isTV is false on
  // iOS/Android, so those platforms keep the NativeTabs path below.
  if ((Platform as unknown as { isTV?: boolean }).isTV) {
    return <TvTabsLayout />;
  }
  return <NativeTabsLayout />;
}

const styles = StyleSheet.create({
  glassBar: {
    flexDirection: "row",
    backgroundColor: "#000000",
    borderTopColor: "#1c1c1e",
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  glassTab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, paddingVertical: 2 },
  glassLabel: { color: TAB_INACTIVE, fontSize: 10, fontWeight: "500" },
  glassLabelActive: { color: TAB_ACTIVE, fontWeight: "700" },
});
