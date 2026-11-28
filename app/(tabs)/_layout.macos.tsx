import { Ionicons } from '@expo/vector-icons';
import { Redirect, Slot, usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../lib/auth';

/**
 * macOS variant of the (tabs) layout — Metro resolves this file
 * instead of _layout.tsx for platform === 'macos'; iOS/Android/web
 * are untouched.
 *
 * NativeTabs (Liquid Glass) is iOS/Android-only and has no macOS
 * renderer, so the desktop window gets a plain left SIDEBAR instead:
 * the same five tabs (Chat / Feed / Ideas / Tasks / More), same
 * labels, rendered as a vertical nav next to the matched screen
 * (<Slot />). Navigation goes through the router with the same group
 * hrefs the rest of the app already uses.
 *
 * Session guard copied from _layout.tsx: the tabs exist ONLY behind
 * a real signed-in session; anything else bounces to onboarding, and
 * while the session restores we render the black backdrop.
 */

interface TabDef {
  href: string;
  match: (pathname: string) => boolean;
  label: string;
  ion: { focused: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap };
}

const TABS: TabDef[] = [
  {
    href: '/(tabs)',
    match: (p) => p === '/' || p === '/index',
    label: 'Chat',
    ion: { focused: 'chatbubble', outline: 'chatbubble-outline' },
  },
  {
    href: '/(tabs)/feed',
    match: (p) => p.startsWith('/feed'),
    label: 'Feed',
    ion: { focused: 'newspaper', outline: 'newspaper-outline' },
  },
  {
    href: '/(tabs)/ideas',
    match: (p) => p.startsWith('/ideas'),
    label: 'Ideas',
    ion: { focused: 'bulb', outline: 'bulb-outline' },
  },
  {
    href: '/(tabs)/tasks',
    match: (p) => p.startsWith('/tasks'),
    label: 'Tasks',
    ion: { focused: 'checkbox', outline: 'checkbox-outline' },
  },
  {
    href: '/(tabs)/more',
    match: (p) => p.startsWith('/more'),
    label: 'More',
    ion: { focused: 'ellipsis-horizontal-circle', outline: 'ellipsis-horizontal-circle-outline' },
  },
];

export default function TabsLayoutMacOS() {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (status === 'loading') {
    return <View style={{ flex: 1, backgroundColor: '#000000' }} />;
  }
  if (status !== 'signedIn') {
    return <Redirect href="/onboarding" />;
  }

  return (
    <View style={styles.root}>
      <View style={styles.sidebar}>
        <Text style={styles.brand}>Snugbug</Text>
        {TABS.map((tab) => {
          const focused = tab.match(pathname);
          return (
            <Pressable
              key={tab.href}
              onPress={() => router.navigate(tab.href as never)}
              style={[styles.item, focused && styles.itemActive]}
            >
              <Ionicons
                name={focused ? tab.ion.focused : tab.ion.outline}
                size={19}
                color={focused ? '#ffffff' : '#666666'}
              />
              <Text style={[styles.label, focused && styles.labelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.content}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: '#000000' },
  sidebar: {
    width: 216,
    backgroundColor: '#0a0a0a',
    borderRightColor: '#1c1c1e',
    borderRightWidth: 1,
    paddingTop: 28,
    paddingHorizontal: 12,
    gap: 4,
  },
  brand: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingBottom: 18,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  itemActive: { backgroundColor: '#1c1c1e' },
  label: { color: '#666666', fontSize: 14, fontWeight: '500' },
  labelActive: { color: '#ffffff', fontWeight: '700' },
  content: { flex: 1, backgroundColor: '#000000' },
});
