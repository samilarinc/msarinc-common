import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  Checkbox,
  ChipGroup,
  ChoiceList,
  DateTimeField,
  NumberField,
  SearchField,
  SegmentedControl,
  SwitchRow,
  Tabs,
  TextField,
  useTheme,
} from '@msarinc/ui';

const TEXT = {
  tr: {
    title: 'Form kontrolleri',
    name: 'Olay adı',
    nameHelper: 'Örn. Uzungöl kayıp yürüyüşçü',
    required: 'Zorunlu alan',
    search: 'Ara',
    clear: 'Temizle',
    spacing: 'İz aralığı',
    invalidNumber: 'Geçerli bir sayı girin',
    decrease: 'Azalt',
    increase: 'Artır',
    start: 'Başlangıç',
    now: 'Şimdi',
    invalidDate: 'Biçim: gg.aa.yyyy SS:dd',
    drill: 'Tatbikat',
    drillSubtitle: 'Kayıtlar tatbikat olarak işaretlenir',
    invite: 'Davet gönder',
    pod: 'Bulma olasılığı',
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek',
    format: 'Koordinat biçimi',
    sectors: 'Sektörler',
    teams: 'Ekipler',
    clues: 'İpuçları',
    log: 'Kayıt',
    status: 'Durum',
    open: 'Açık',
    active: 'Aktif',
    done: 'Bitti',
    colour: 'Renk',
  },
  en: {
    title: 'Form controls',
    name: 'Case name',
    nameHelper: 'E.g. Uzungol missing hiker',
    required: 'Required field',
    search: 'Search',
    clear: 'Clear',
    spacing: 'Track spacing',
    invalidNumber: 'Enter a valid number',
    decrease: 'Decrease',
    increase: 'Increase',
    start: 'Start',
    now: 'Now',
    invalidDate: 'Format: MM/dd/yyyy HH:mm',
    drill: 'Drill',
    drillSubtitle: 'Records are marked as a drill',
    invite: 'Send invite',
    pod: 'Probability of detection',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    format: 'Coordinate format',
    sectors: 'Sectors',
    teams: 'Teams',
    clues: 'Clues',
    log: 'Log',
    status: 'Status',
    open: 'Open',
    active: 'Active',
    done: 'Done',
    colour: 'Colour',
  },
};

type Section = 'sectors' | 'teams' | 'clues' | 'log';
type Pod = 'low' | 'medium' | 'high';
type CoordFormat = 'dd' | 'dms' | 'utm';
type Status = 'open' | 'active' | 'done';

export function FormControlsDemo() {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const tr = i18n.language.startsWith('tr');
  const t = tr ? TEXT.tr : TEXT.en;
  const locale = tr ? 'tr-TR' : 'en-US';

  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [spacing, setSpacing] = useState<number | null>(25);
  const [start, setStart] = useState<Date | null>(null);
  const [drill, setDrill] = useState(false);
  const [invite, setInvite] = useState(true);
  const [pod, setPod] = useState<Pod>('medium');
  const [format, setFormat] = useState<CoordFormat>('dd');
  const [section, setSection] = useState<Section>('sectors');
  const [statuses, setStatuses] = useState<Status[]>(['open']);
  const [colour, setColour] = useState<string | null>('#d32f2f');

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>{t.title}</Text>

      <Tabs
        value={section}
        onChange={setSection}
        scrollable
        tabs={[
          { value: 'sectors', label: t.sectors, badge: 4 },
          { value: 'teams', label: t.teams },
          { value: 'clues', label: t.clues, badge: 12 },
          { value: 'log', label: t.log },
        ]}
      />

      <TextField
        label={t.name}
        helper={t.nameHelper}
        required
        value={name}
        onChangeText={setName}
        error={name.length === 0 ? t.required : undefined}
      />
      <SearchField accessibilityLabel={t.search} placeholder={t.search} clearLabel={t.clear} value={query} onChangeText={setQuery} />
      <NumberField
        label={t.spacing}
        value={spacing}
        onChange={setSpacing}
        min={5}
        max={500}
        step={5}
        unit="m"
        locale={locale}
        invalidLabel={t.invalidNumber}
        decrementLabel={t.decrease}
        incrementLabel={t.increase}
      />
      <DateTimeField
        label={t.start}
        value={start}
        onChange={setStart}
        locale={locale}
        nowLabel={t.now}
        invalidLabel={t.invalidDate}
      />

      <SwitchRow title={t.drill} subtitle={t.drillSubtitle} value={drill} onValueChange={setDrill} />
      <Checkbox label={t.invite} checked={invite} onChange={setInvite} />

      <Text style={[styles.label, { color: colors.text }]}>{t.pod}</Text>
      <SegmentedControl
        accessibilityLabel={t.pod}
        value={pod}
        onChange={setPod}
        options={[
          { value: 'low', label: t.low },
          { value: 'medium', label: t.medium },
          { value: 'high', label: t.high },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>{t.format}</Text>
      <ChoiceList
        accessibilityLabel={t.format}
        value={format}
        onChange={setFormat}
        options={[
          { value: 'dd', label: 'DD', description: '40.9862, 39.7179' },
          { value: 'dms', label: 'DMS', description: '40°59′10″N 39°43′04″E' },
          { value: 'utm', label: 'UTM', description: '37T 560520 4537430' },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>{t.status}</Text>
      <ChipGroup
        mode="multi"
        accessibilityLabel={t.status}
        value={statuses}
        onChange={setStatuses}
        options={[
          { value: 'open', label: t.open },
          { value: 'active', label: t.active },
          { value: 'done', label: t.done },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>{t.colour}</Text>
      <ChipGroup
        mode="single"
        accessibilityLabel={t.colour}
        value={colour}
        onChange={setColour}
        options={['#d32f2f', '#1976d2', '#388e3c', '#f9a825'].map((c) => ({ value: c, label: c, color: c }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: -8 },
});
