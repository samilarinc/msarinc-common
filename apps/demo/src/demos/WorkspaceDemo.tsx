import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Button,
  ColorSwatchPicker,
  COLOR_SWATCHES,
  FilePickerButton,
  IconButton,
  Menu,
  Popover,
  SplitView,
  ToggleButtonGroup,
  Tooltip,
  useHotkeys,
  useTheme,
  useToast,
  type PickedFile,
} from '@msarinc/ui';
import { QrCode } from '@msarinc/ui/svg';

const LAYERS = [
  { key: 'teams', label: 'Teams', icon: '◉', showLabel: true },
  { key: 'tracks', label: 'Tracks', icon: '〰', showLabel: true },
  { key: 'clues', label: 'Clues', icon: '✱', showLabel: true },
  { key: 'grid', label: 'Grid' },
];

const TOOLS = [
  { key: 'point', label: 'Point', icon: '•' },
  { key: 'line', label: 'Line', icon: '╱' },
  { key: 'area', label: 'Area', icon: '▭' },
];

/** SplitView, Menu, Popover, Tooltip, useHotkeys, FilePickerButton, QrCode, ColorSwatchPicker, ToggleButtonGroup. */
export function WorkspaceDemo() {
  const { colors } = useTheme();
  const toast = useToast();
  const [panelSize, setPanelSize] = useState(360);
  const [collapsed, setCollapsed] = useState(false);
  const [layers, setLayers] = useState<string[]>(['teams', 'tracks']);
  const [tool, setTool] = useState<string[]>([]);
  const [color, setColor] = useState<string>(COLOR_SWATCHES[0].value);
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [qrText, setQrText] = useState('https://github.com/samilarinc');
  const popoverAnchor = useRef<View>(null);

  useHotkeys([
    { keys: '[', handler: () => setCollapsed((c) => !c) },
    { keys: 'mod+k', handler: () => setPopoverOpen(true) },
    { keys: 'shift+?', handler: () => toast.show({ message: '[ toggles the panel, Ctrl/Cmd+K opens the popover', tone: 'info' }) },
  ]);

  const map = (
    <View style={[styles.fill, { backgroundColor: colors.surface }]}>
      <Text style={[styles.muted, { color: colors.textMuted }]}>
        Primary pane ({Math.round(panelSize)}px panel{collapsed ? ', collapsed' : ''}). Press ? for shortcuts.
      </Text>
      <View style={styles.row}>
        <Tooltip label="Zoom in">
          <IconButton icon="+" accessibilityLabel="Zoom in" onPress={() => {}} />
        </Tooltip>
        <Tooltip label="Needs a GNSS fix" placement="bottom">
          <IconButton icon="⌖" accessibilityLabel="Centre on me" onPress={() => {}} disabled />
        </Tooltip>
        <Menu
          accessibilityLabel="Map options"
          trigger={({ onPress, ref, expanded }) => (
            <View ref={ref} collapsable={false}>
              <Button label={expanded ? 'Options ▴' : 'Options ▾'} onPress={onPress} />
            </View>
          )}
          items={[
            { key: 'grid', label: 'Show grid', checked: showGrid, onSelect: () => setShowGrid((g) => !g) },
            { key: 'export', label: 'Export GPX', icon: <Text style={{ color: colors.text }}>⇩</Text>, onSelect: () => toast.show({ message: 'Exported' }) },
            { key: 'offline', label: 'Offline maps', disabled: true, onSelect: () => {} },
            { key: 'clear', label: 'Clear drawings', destructive: true, onSelect: () => toast.show({ message: 'Cleared', tone: 'danger' }) },
          ]}
        />
        <View ref={popoverAnchor} collapsable={false}>
          <Button label="Popover" onPress={() => setPopoverOpen(true)} />
        </View>
      </View>
      <Popover open={popoverOpen} onClose={() => setPopoverOpen(false)} anchorRef={popoverAnchor} accessibilityLabel="Line colour" placement="bottom-end">
        <View style={styles.popover}>
          <Text style={[styles.label, { color: colors.text }]}>Line colour</Text>
          <ColorSwatchPicker value={color} onChange={setColor} accessibilityLabel="Line colour" />
          <Button label="Done" kind="primary" onPress={() => setPopoverOpen(false)} />
        </View>
      </Popover>
    </View>
  );

  const panel = (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.panel}>
      <Text style={[styles.label, { color: colors.text }]}>Layers</Text>
      <ToggleButtonGroup items={LAYERS} selected={layers} onChange={setLayers} accessibilityLabel="Layers" />
      <Text style={[styles.label, { color: colors.text }]}>Drawing tool (one at a time)</Text>
      <ToggleButtonGroup items={TOOLS} selected={tool} onChange={setTool} multiple={false} size="lg" accessibilityLabel="Drawing tool" />
      <Text style={[styles.label, { color: colors.text }]}>Team colour</Text>
      <ColorSwatchPicker value={color} onChange={setColor} accessibilityLabel="Team colour" />
      <Text style={[styles.label, { color: colors.text }]}>Import</Text>
      <FilePickerButton
        label="Choose GPX / KML files"
        accept=".gpx,.kml,.geojson"
        multiple
        dropZone
        dropLabel="or drop files here"
        onFiles={setFiles}
      />
      {files.map((f) => (
        <Text key={f.name} style={{ color: colors.textMuted }}>
          {f.name} ({f.size} B)
        </Text>
      ))}
      <Text style={[styles.label, { color: colors.text }]}>Join link</Text>
      <View style={styles.row}>
        <Button label="Link A" onPress={() => setQrText('https://github.com/samilarinc')} />
        <Button label="Long text" onPress={() => setQrText('SAR team join token '.repeat(8))} />
      </View>
      <QrCode value={qrText} size={200} accessibilityLabel="QR code of the join link" />
    </ScrollView>
  );

  return (
    <SplitView
      primary={map}
      secondary={panel}
      size={panelSize}
      onSizeChange={setPanelSize}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      handleLabel="Resize side panel"
      testID="workspace-split"
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, padding: 16, gap: 12 },
  muted: { fontSize: 13 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  panel: { padding: 16, gap: 12 },
  popover: { padding: 16, gap: 12, maxWidth: 320 },
  label: { fontSize: 14, fontWeight: '600' },
});
