import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Crosshair, Plus, Trash2 } from 'lucide-react-native';
import { Button, IconButton, SPACING, TOUCH, Touchable, useTheme } from '@msarinc/ui';

export function ThemeFoundationDemo() {
  const { colors, semantic, activeTheme, activePreference, scheme, minTouchSize, setTheme } = useTheme();
  const { t: tc } = useTranslation('common');
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [presses, setPresses] = useState(0);

  const swatches = Object.entries(semantic);
  const text = { color: colors.text };
  const muted = { color: colors.textMuted };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.heading, text]}>Theme</Text>
      <Text style={muted}>
        activeTheme: {activeTheme} · activePreference: {activePreference} · scheme: {scheme} · minTouchSize:{' '}
        {minTouchSize}
      </Text>
      <View style={styles.row}>
        <Button label={tc('theme.light')} onPress={() => setTheme('light')} />
        <Button label={tc('theme.high_contrast')} onPress={() => setTheme('high-contrast')} />
        <Button label={tc('theme.night')} onPress={() => setTheme('night')} />
      </View>
      <View style={styles.row}>
        {swatches.map(([name, color]) => (
          <View key={name} style={styles.swatch}>
            <View style={[styles.swatchColor, { backgroundColor: color, borderColor: colors.border }]} />
            <Text style={[styles.swatchLabel, muted]}>{name}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.heading, text]}>Button</Text>
      <View style={styles.row}>
        <Button kind="primary" label={tc('common.save')} onPress={() => {}} />
        <Button kind="secondary" label={tc('common.cancel')} onPress={() => {}} />
        <Button kind="danger" label={tc('common.delete')} icon={(c) => <Trash2 size={18} color={c} />} onPress={() => {}} />
        <Button kind="ghost" label={tc('common.more')} onPress={() => {}} />
      </View>
      <View style={styles.row}>
        <Button
          kind="primary"
          size="lg"
          label={busy ? tc('status.saving') : tc('common.confirm')}
          busy={busy}
          onPress={() => {
            setBusy(true);
            setTimeout(() => setBusy(false), 1500);
          }}
        />
        <Button size="lg" label={tc('common.add')} icon="+" onPress={() => {}} />
        <Button label={tc('common.export')} disabled onPress={() => {}} />
      </View>
      <Button kind="primary" fullWidth label={tc('common.done')} onPress={() => {}} />

      <Text style={[styles.heading, text]}>IconButton</Text>
      <View style={styles.row}>
        <IconButton icon="+" accessibilityLabel={tc('common.add')} onPress={() => {}} />
        <IconButton
          icon={(c, s) => <Crosshair size={s} color={c} />}
          accessibilityLabel="Locate"
          active={locating}
          onPress={() => setLocating((v) => !v)}
        />
        <IconButton icon={(c, s) => <Plus size={s} color={c} />} size={TOUCH.primary} accessibilityLabel="Zoom in" onPress={() => {}} />
        <IconButton icon="✕" tint={colors.danger} accessibilityLabel={tc('common.clear')} onPress={() => {}} />
        <IconButton icon="?" disabled accessibilityLabel={tc('common.more')} onPress={() => {}} />
      </View>

      <Text style={[styles.heading, text]}>Touchable</Text>
      <View style={styles.row}>
        <Touchable
          accessibilityLabel="Default hit size"
          onPress={() => setPresses((n) => n + 1)}
          style={[styles.touchable, { borderColor: colors.border }]}
        >
          <Text style={text}>{minTouchSize}px · {presses}</Text>
        </Touchable>
        <Touchable
          minHitSize={32}
          accessibilityLabel="Compact hit size"
          onPress={() => setPresses((n) => n + 1)}
          style={[styles.touchable, { borderColor: colors.border }]}
        >
          <Text style={text}>32px</Text>
        </Touchable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: SPACING.md, gap: SPACING.sm },
  heading: { fontSize: 16, fontWeight: '700', marginTop: SPACING.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: TOUCH.gap },
  swatch: { alignItems: 'center', gap: 4 },
  swatchColor: { width: 40, height: 24, borderRadius: 4, borderWidth: 1 },
  swatchLabel: { fontSize: 11 },
  touchable: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.sm, borderWidth: 1, borderRadius: 8 },
});
