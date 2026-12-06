import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AboutScreen,
  Badge,
  Card,
  DataTable,
  EmptyState,
  ListRow,
  NoPrint,
  PrintOnly,
  ScreenHeader,
  Section,
  Timeline,
  printPage,
  setPrintPageStyle,
  useTheme,
  type BadgeTone,
  type DataTableColumn,
  type DataTableSort,
} from '@msarinc/ui';

type Pane = 'lists' | 'table' | 'timeline' | 'about';

type Sector = { id: string; name: string; team: string; pod: number; status: string; tone: BadgeTone };

const SECTORS: Sector[] = [
  { id: 'S-01', name: 'Kuzey sırtı', team: 'Alfa', pod: 0.62, status: 'Searched', tone: 'success' },
  { id: 'S-02', name: 'Dere yatağı', team: 'Bravo', pod: 0.18, status: 'In progress', tone: 'info' },
  { id: 'S-03', name: 'İğneada ormanı', team: 'Charlie', pod: 0, status: 'Unassigned', tone: 'neutral' },
  { id: 'S-04', name: 'Kayalık yamaç', team: 'Delta', pod: 0.35, status: 'Hazard', tone: 'danger' },
  { id: 'S-05', name: 'Göl kıyısı', team: 'Echo', pod: 0.44, status: 'Paused', tone: 'warning' },
];

type Event = { id: string; time: string; title: string; body?: string; tone?: BadgeTone };

const EVENTS: Event[] = [
  { id: '1', time: '08:02', title: 'Mission opened', body: 'Missing hiker, last seen near the lake.' },
  { id: '2', time: '08:40', title: 'Team Alfa deployed to S-01', tone: 'info' },
  { id: '3', time: '10:15', title: 'Clue found: backpack', body: 'Priority high, S-04 north edge.', tone: 'warning' },
  { id: '4', time: '11:30', title: 'Rockfall reported in S-04', tone: 'danger' },
  { id: '5', time: '12:05', title: 'S-01 searched, POD 62%', tone: 'success' },
];

const COLUMNS: DataTableColumn<Sector>[] = [
  { key: 'id', title: 'Sector', minWidth: 80, sortValue: (r) => r.id },
  { key: 'name', title: 'Name', flex: 2, minWidth: 160, sortValue: (r) => r.name },
  { key: 'team', title: 'Team', minWidth: 100, sortValue: (r) => r.team },
  {
    key: 'pod',
    title: 'POD',
    numeric: true,
    minWidth: 80,
    render: (r) => `${Math.round(r.pod * 100)}%`,
    sortValue: (r) => r.pod,
  },
  {
    key: 'status',
    title: 'Status',
    minWidth: 140,
    render: (r) => <Badge label={r.status} tone={r.tone} dot size="sm" />,
    sortValue: (r) => r.status,
  },
];

const TABLE_LABELS = {
  sortBy: (col: string) => `Sort by ${col}`,
  sortedAsc: 'sorted ascending',
  sortedDesc: 'sorted descending',
};

export default function DataDisplayDemo() {
  const { colors } = useTheme();
  const [pane, setPane] = useState<Pane>('lists');
  const [sort, setSort] = useState<DataTableSort>({ key: 'id', dir: 'asc' });
  const [selected, setSelected] = useState<string | undefined>();
  const [notice, setNotice] = useState('');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <NoPrint>
        <ScreenHeader
          title="Data display"
          onBack={pane === 'lists' ? undefined : () => setPane('lists')}
          backLabel="Back"
          right={<Badge label="Night drill" tone="primary" size="sm" />}
        />
        <View style={styles.tabs}>
          {(['lists', 'table', 'timeline', 'about'] as const).map((p) => (
            <Pressable
              key={p}
              accessibilityRole="tab"
              accessibilityState={{ selected: pane === p }}
              onPress={() => setPane(p)}
              style={[styles.tab, { borderColor: pane === p ? colors.primary : colors.border }]}
            >
              <Text style={{ color: pane === p ? colors.primary : colors.text }}>{p}</Text>
            </Pressable>
          ))}
        </View>
      </NoPrint>

      {pane === 'lists' && (
        <ScrollView contentContainerStyle={styles.pad}>
          <Section title="Settings" footer="Section titles use toLocaleUpperCase, so Turkish 'i' becomes 'İ'." locale="tr">
            <ListRow title="Coordinate format" value="UTM" chevron onPress={() => setNotice('Coordinate format')} />
            <ListRow title="Offline packages" subtitle="3 regions, 1.2 GB" chevron onPress={() => setNotice('Packages')} />
            <ListRow title="GNSS fix" value={<Badge label="3D" tone="success" dot size="sm" />} />
            <ListRow title="Delete all tracks" danger onPress={() => setNotice('Delete')} />
            <ListRow title="Disabled row" disabled onPress={() => undefined} />
          </Section>
          {notice ? <Text style={[styles.notice, { color: colors.textMuted }]}>Pressed: {notice}</Text> : null}

          <Section title="Badges">
            <View style={[styles.wrap, { backgroundColor: colors.surface }]}>
              {(['neutral', 'primary', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
                <Badge key={tone} label={tone} tone={tone} />
              ))}
              <Badge label="POD 62%" tone="success" dot size="sm" />
            </View>
          </Section>

          <View style={styles.cards}>
            <Card onPress={() => setNotice('Card')}>
              <Text style={{ color: colors.text }}>Assignment A-12, team Bravo</Text>
            </Card>
            <Card tone="warning">
              <Text style={{ color: colors.text }}>Weather warning for sector S-05</Text>
            </Card>
            <Card tone="danger">
              <Text style={{ color: colors.text }}>Rockfall in sector S-04</Text>
            </Card>
          </View>

          <EmptyState
            title="No packages"
            message="Download a map package to use the map offline."
            action={{ label: 'Download', onPress: () => setNotice('Download') }}
          />
        </ScrollView>
      )}

      {pane === 'table' && (
        <View style={styles.flex}>
          <PrintOnly>
            <Text style={[styles.printTitle, { color: colors.text }]}>Sector report</Text>
          </PrintOnly>
          <NoPrint>
            <View style={[styles.pad, styles.printRow]}>
              <Card onPress={() => printPage()}>
                <Text style={{ color: colors.text }}>Print this table (web)</Text>
              </Card>
              <Card onPress={() => printPage({ size: 'A3', orientation: 'landscape' })}>
                <Text style={{ color: colors.text }}>Print on A3 landscape</Text>
              </Card>
              <Card onPress={() => setPrintPageStyle(null)}>
                <Text style={{ color: colors.text }}>Back to A4</Text>
              </Card>
            </View>
          </NoPrint>
          <DataTable
            data={SECTORS}
            keyExtractor={(r) => r.id}
            columns={COLUMNS}
            sort={sort}
            onSortChange={setSort}
            onRowPress={(r) => setSelected(r.id)}
            selectedKey={selected}
            rowTone={(r) => (r.tone === 'danger' ? 'danger' : r.tone === 'warning' ? 'warning' : undefined)}
            labels={TABLE_LABELS}
            locale="tr"
            empty="No sectors"
          />
        </View>
      )}

      {pane === 'timeline' && (
        <Timeline
          items={EVENTS}
          keyExtractor={(e) => e.id}
          time={(e) => e.time}
          title={(e) => e.title}
          body={(e) => e.body}
          tone={(e) => e.tone}
          onItemPress={(e) => setNotice(e.title)}
          empty="No events"
        />
      )}

      {pane === 'about' && (
        <AboutScreen
          sections={[
            {
              title: 'Map data',
              items: [
                { title: '© OpenStreetMap contributors', subtitle: 'ODbL 1.0' },
                { title: 'Copernicus DEM GLO-30', subtitle: 'Elevation data' },
                { title: 'Open licences', onPress: () => setNotice('Licences') },
              ],
              footnote: 'Elevation accuracy is about ±4 m; do not use it for navigation alone.',
            },
          ]}
          footer="v1.0.0 (build 42)"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  tabs: { flexDirection: 'row', gap: 8, padding: 12, flexWrap: 'wrap' },
  tab: { minHeight: 48, paddingHorizontal: 16, borderWidth: 1, borderRadius: 999, justifyContent: 'center' },
  pad: { padding: 16, gap: 16 },
  notice: { fontSize: 13, paddingHorizontal: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  cards: { gap: 12 },
  printRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  printTitle: { fontSize: 20, fontWeight: '700', padding: 16 },
});
