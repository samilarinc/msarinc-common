import { useState, type ReactNode } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { Mail, GitBranch, Contrast, MoonStar } from 'lucide-react-native';
import {
  ThemeProvider,
  ThemeToggle,
  LanguageSelector,
  AboutScreen,
  Button,
  EXTRA_THEMES,
  OverlayProvider,
  SPACING,
  useTheme,
} from '@msarinc/ui';
import { ThemeFoundationDemo } from './src/demos/ThemeFoundationDemo';
import { FormControlsDemo } from './src/demos/FormControlsDemo';
import DataDisplayDemo from './src/demos/DataDisplayDemo';
import { OverlaysDemo } from './src/demos/OverlaysDemo';
import { WorkspaceDemo } from './src/demos/WorkspaceDemo';
import { FieldDemo } from './src/demos/FieldDemo';
import './src/i18n';

const LANGUAGES = [
  { code: 'tr', label: 'Türkçe' },
  { code: 'en', label: 'English' },
];

function About() {
  const { t } = useTranslation();
  return (
    <AboutScreen
      profile={{
        avatar: { uri: 'https://picsum.photos/200' },
        name: 'msarinc-common',
        role: t('role'),
        contacts: [
          { icon: Mail, label: 'msarinc@gmail.com', url: 'mailto:msarinc@gmail.com' },
          { icon: GitBranch, label: 'github.com/samilarinc', url: 'https://github.com/samilarinc' },
        ],
      }}
      sections={[
        { title: t('aboutTitle'), text: t('aboutText') },
        {
          title: t('updatesTitle'),
          updates: [{ date: '2026-08-17', bullets: ['Added the first demo screen.'] }],
        },
      ]}
    />
  );
}

// One entry per demo screen; each component group adds its own line here.
const DEMOS: { key: string; title: string; render: () => ReactNode }[] = [
  { key: 'about', title: 'About', render: () => <About /> },
  { key: 'theme', title: 'Theme', render: () => <ThemeFoundationDemo /> },
  {
    key: 'forms',
    title: 'Forms',
    render: () => (
      <ScrollView>
        <FormControlsDemo />
      </ScrollView>
    ),
  },
  { key: 'display', title: 'Display', render: () => <DataDisplayDemo /> },
  { key: 'overlays', title: 'Overlays', render: () => <OverlaysDemo /> },
  { key: 'workspace', title: 'Workspace', render: () => <WorkspaceDemo /> },
  { key: 'field', title: 'Field', render: () => <FieldDemo /> },
];

function Demo() {
  const { colors, scheme } = useTheme();
  const { t, i18n } = useTranslation();
  const { t: tc } = useTranslation('common');
  const [demo, setDemo] = useState(DEMOS[0].key);
  const current = DEMOS.find((d) => d.key === demo) ?? DEMOS[0];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('title')}</Text>
        <View style={styles.headerActions}>
          <LanguageSelector
            value={i18n.language}
            languages={LANGUAGES}
            onChange={(code) => i18n.changeLanguage(code)}
            buttonSize={48}
          />
          <ThemeToggle
            includeSystem
            buttonSize={48}
            labels={{
              system: tc('theme.system'),
              light: tc('theme.light'),
              dark: tc('theme.dark'),
              lightsOut: tc('theme.lights_out'),
            }}
            extraOptions={[
              { name: 'high-contrast', label: tc('theme.high_contrast'), Icon: Contrast },
              { name: 'night', label: tc('theme.night'), Icon: MoonStar },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>{t('subtitle')}</Text>
      <View style={styles.tabs}>
        {DEMOS.map((d) => (
          <Button
            key={d.key}
            label={d.title}
            kind={d.key === demo ? 'primary' : 'ghost'}
            onPress={() => setDemo(d.key)}
          />
        ))}
      </View>
      <View style={styles.body}>{current.render()}</View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" extraThemes={EXTRA_THEMES} waitUntilHydrated>
      <OverlayProvider>
        <Demo />
      </OverlayProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 13, paddingHorizontal: 20, marginTop: 4, marginBottom: 12 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, paddingHorizontal: SPACING.md },
  body: { flex: 1 },
});
