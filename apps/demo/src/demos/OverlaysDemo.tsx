import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ActionSheet,
  Banner,
  Dialog,
  ProgressBar,
  Select,
  Sheet,
  Spinner,
  useConfirm,
  useTheme,
  useToast,
} from '@msarinc/ui';

type Region = 'istanbul' | 'igdir' | 'sirnak' | 'izmir' | 'trabzon';

const REGIONS: { value: Region; label: string; description?: string; disabled?: boolean }[] = [
  { value: 'istanbul', label: 'İstanbul', description: '1.2 GB' },
  { value: 'igdir', label: 'Iğdır', description: '180 MB' },
  { value: 'sirnak', label: 'Şırnak', description: '240 MB' },
  { value: 'izmir', label: 'İzmir', description: 'Not downloaded', disabled: true },
  { value: 'trabzon', label: 'Trabzon', description: '310 MB' },
];

function DemoButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
    >
      <Text style={[styles.buttonText, { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

/** Overlays and feedback components. Needs an OverlayProvider above it for useConfirm and useToast. */
export function OverlaysDemo() {
  const { colors } = useTheme();
  const confirm = useConfirm();
  const toast = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [region, setRegion] = useState<Region | null>(null);
  const [showBanner, setShowBanner] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setProgress((p) => (p >= 1 ? 0 : Math.min(1, p + 0.05))), 400);
    return () => clearInterval(timer);
  }, []);

  const askDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete track?',
      message: 'The recorded track is removed from this device.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      destructive: true,
    });
    toast.show({ message: confirmed ? 'Track deleted' : 'Kept the track', tone: confirmed ? 'success' : 'neutral' });
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>Overlays and feedback</Text>

      {showBanner && (
        <Banner
          tone="warning"
          message="No offline regions installed."
          action={{ label: 'Download', onPress: () => setSheetOpen(true) }}
          onDismiss={() => setShowBanner(false)}
          dismissLabel="Dismiss"
        />
      )}
      <Banner tone="danger" title="Sync failed" message="The command post is unreachable." />

      <View style={styles.row}>
        <DemoButton label="Dialog" onPress={() => setDialogOpen(true)} />
        <DemoButton label="Confirm" onPress={askDelete} />
        <DemoButton label="Sheet" onPress={() => setSheetOpen(true)} />
        <DemoButton label="Action sheet" onPress={() => setActionsOpen(true)} />
      </View>
      <View style={styles.row}>
        <DemoButton label="Toast" onPress={() => toast.show({ message: 'Saved', tone: 'success' })} />
        <DemoButton
          label="Urgent toast"
          onPress={() =>
            toast.show({
              message: 'New priority clue in sector B-3',
              tone: 'danger',
              action: { label: 'Show', onPress: () => setDialogOpen(true) },
            })
          }
        />
      </View>

      <Select
        label="Region"
        value={region}
        options={REGIONS}
        onChange={setRegion}
        placeholder="Pick a region"
        closeLabel="Close"
        searchable
        searchLabel="Search regions"
        emptyLabel="No match"
        helper="Search ignores case and Turkish dots: try 'igdir'."
        required
      />

      <ProgressBar value={progress} accessibilityLabel="Download progress" />
      <ProgressBar accessibilityLabel="Installing" tone="info" />
      <View style={styles.row}>
        <Spinner accessibilityLabel="Loading" />
        <Spinner size="small" tone="warning" />
      </View>

      <Dialog
        visible={dialogOpen}
        title="Stop recording?"
        message="The track stays saved and can be exported later."
        onRequestClose={() => setDialogOpen(false)}
        actions={[
          { label: 'Continue', kind: 'ghost', onPress: () => setDialogOpen(false) },
          { label: 'Stop', kind: 'primary', onPress: () => setDialogOpen(false) },
        ]}
      />
      <Sheet visible={sheetOpen} onRequestClose={() => setSheetOpen(false)} title="Layers" closeLabel="Close">
        <Text style={{ color: colors.text }}>Bottom sheet below 640px wide, a centred panel above.</Text>
      </Sheet>
      <ActionSheet
        visible={actionsOpen}
        title="Trabzon package"
        cancelLabel="Cancel"
        onRequestClose={() => setActionsOpen(false)}
        actions={[
          { label: 'Show on map', onPress: () => toast.show({ message: 'Showing on map', tone: 'info' }) },
          { label: 'Delete', destructive: true, onPress: askDelete },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, maxHeight: '55%' },
  content: { paddingHorizontal: 20, paddingBottom: 16, gap: 12 },
  heading: { fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  button: { minHeight: 48, paddingHorizontal: 16, borderWidth: 1.5, borderRadius: 12, justifyContent: 'center' },
  buttonText: { fontWeight: '600' },
});
