import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AttentionOverlay,
  Button,
  HoldButton,
  PhotoStrip,
  StatGrid,
  StatTile,
  StepperField,
  useTheme,
  useToast,
  type PhotoStripItem,
} from '@msarinc/ui';
import { LineChart, QrCode } from '@msarinc/ui/svg';

const ELEVATION = [820, 860, 910, 990, 1040, 1010, 1120, 1210, 1180, 1260, 1340, 1300, 1390, 1450];

/** Field components: hold-to-confirm, stat tiles, photos, stepper, attention overlay, chart and QR code. */
export function FieldDemo() {
  const { colors } = useTheme();
  const toast = useToast();
  const [progress, setProgress] = useState(0);
  const [photos, setPhotos] = useState<PhotoStripItem[]>([
    { key: 'a', uri: 'https://picsum.photos/seed/a/200' },
    { key: 'b', uri: 'https://picsum.photos/seed/b/200' },
  ]);
  const [spacing, setSpacing] = useState(20);
  const [alertOpen, setAlertOpen] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const yLabels = useMemo(() => [800, 1100, 1400].map((value) => ({ value, label: `${value}` })), []);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>Hold to confirm</Text>
      <HoldButton
        label="Hold to finish"
        kind="danger"
        fullWidth
        accessibilityHint="Press and hold for two seconds"
        armedAnnouncement="Activate again to confirm"
        onProgress={setProgress}
        onHoldCancel={() => toast.show({ message: 'Released early', tone: 'neutral' })}
        onConfirm={() => toast.show({ message: 'Confirmed', tone: 'success' })}
      />
      <View style={styles.row}>
        <HoldButton
          label="Panic"
          icon="!"
          hideLabel
          shape="round"
          size={72}
          kind="danger"
          durationMs={1500}
          onConfirm={() => setAlertOpen(true)}
        />
        <Text style={{ color: colors.textMuted }}>{Math.round(progress * 100)}%</Text>
      </View>

      <Text style={[styles.heading, { color: colors.text }]}>Stats</Text>
      <StatGrid columns={3}>
        <StatTile value="2.4" unit="km" label="Distance" />
        <StatTile value="01:12" label="Elapsed" caption="since 09:40" />
        <StatTile value={78} unit="%" label="Battery" tone="warning" />
        <StatTile value={12} label="Points" onPress={() => toast.show({ message: 'Points' })} />
      </StatGrid>

      <Text style={[styles.heading, { color: colors.text }]}>Photos</Text>
      <PhotoStrip
        photos={photos}
        addLabel="Add photo"
        photoLabel={(i, n) => `Photo ${i + 1} of ${n}`}
        removeLabel="Remove photo"
        thumbnailHint="Long press to remove"
        maxPhotos={5}
        onAdd={() => {
          const key = String(Date.now());
          setPhotos((p) => [...p, { key, uri: `https://picsum.photos/seed/${key}/200` }]);
        }}
        onRemove={(key) => setPhotos((p) => p.filter((photo) => photo.key !== key))}
      />

      <StepperField
        label="Spacing"
        value={spacing}
        onChange={setSpacing}
        min={5}
        max={100}
        step={5}
        unit="m"
        presets={[10, 20, 50]}
        presetsLabel="Presets"
        decrementLabel="Decrease"
        incrementLabel="Increase"
      />

      <Text style={[styles.heading, { color: colors.text }]}>Chart</Text>
      <Text style={{ color: colors.textMuted }}>
        {scrub === null ? 'Drag over the chart' : `Point ${scrub + 1}: ${ELEVATION[scrub]} m`}
      </Text>
      <LineChart
        values={ELEVATION}
        accessibilityLabel="Elevation, 820 to 1450 m"
        yLabels={yLabels}
        xLabels={[
          { index: 0, label: '0 km' },
          { index: ELEVATION.length - 1, label: '6.5 km' },
        ]}
        selectedIndex={scrub}
        onScrub={setScrub}
      />

      <Text style={[styles.heading, { color: colors.text }]}>QR code</Text>
      <QrCode value="https://github.com/samilarinc/msarinc-common" size={180} level="M" accessibilityLabel="Repository link" />

      <Button label="Show attention overlay" onPress={() => setAlertOpen(true)} />
      <AttentionOverlay
        visible={alertOpen}
        title="Check in now"
        message="No position report for 15 minutes."
        dismissable={false}
        blink
        actions={[
          { label: 'I am OK', onPress: () => setAlertOpen(false) },
          { label: 'Later', onPress: () => setAlertOpen(false) },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 12 },
  heading: { fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
