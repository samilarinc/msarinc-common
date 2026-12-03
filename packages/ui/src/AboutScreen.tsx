import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Linking,
  TouchableOpacity,
  ImageSourcePropType,
  Pressable,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { type Palette } from '@msarinc/theme-core';
import { useTheme } from './BaseThemeProvider';

export interface AboutContact {
  icon: LucideIcon;
  label: string;
  url: string;
}

export interface AboutProfile {
  /** A URL string or an ImageSourcePropType such as require(...). */
  avatar: string | ImageSourcePropType;
  name: string;
  role: string;
  contacts: AboutContact[];
}

export interface AboutUpdate {
  date: string;
  bullets: string[];
}

export interface AboutSectionItem {
  title: string;
  subtitle?: string;
  onPress?: () => void;
}

export interface AboutSection {
  title: string;
  text?: string;
  updates?: AboutUpdate[];
  /** Rows such as data sources or licences; text is selectable unless the row is pressable. */
  items?: AboutSectionItem[];
  /** Small print under the section, e.g. a data accuracy note. */
  footnote?: string;
}

export interface AboutScreenProps {
  /** Without a profile the avatar and contact card is left out. */
  profile?: AboutProfile;
  sections: AboutSection[];
  /** Rendered above everything else, e.g. an app logo and name. */
  header?: React.ReactNode;
  /** Small selectable line at the bottom, e.g. the version or build id. */
  footer?: string;
  /** Set to false to render a plain View inside a parent scroll container. Default: true. */
  scrollEnabled?: boolean;
}

/** Presentational only: every text comes in through props, already translated. */
export default function AboutScreen({ profile, sections, header, footer, scrollEnabled = true }: AboutScreenProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = getStyles(colors);
  const minItemHeight = (theme as { minTouchSize?: number }).minTouchSize ?? 48;

  const body = (
    <>
      {header}
      {profile && (
        <View style={styles.card}>
          <Image
            source={typeof profile.avatar === 'string' ? { uri: profile.avatar } : profile.avatar}
            style={styles.avatar}
          />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.role}>{profile.role}</Text>

          <View style={styles.divider} />

          {profile.contacts.map((contact) => (
            <TouchableOpacity
              key={contact.url}
              style={styles.infoRow}
              onPress={() => Linking.openURL(contact.url)}
              activeOpacity={0.7}
            >
              <contact.icon color={colors.primary} size={18} style={styles.infoIcon} />
              <Text style={styles.infoLink}>{contact.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>

          {section.text && (
            <Text selectable style={styles.sectionText}>
              {section.text}
            </Text>
          )}

          {section.items?.map((item, i) => {
            const pressable = !!item.onPress;
            const text = (
              <View style={styles.itemText}>
                <Text selectable={!pressable} style={styles.itemTitle}>
                  {item.title}
                </Text>
                {item.subtitle ? (
                  <Text selectable={!pressable} style={styles.itemSubtitle}>
                    {item.subtitle}
                  </Text>
                ) : null}
              </View>
            );
            const rowStyle = [styles.item, { minHeight: minItemHeight }, i > 0 && styles.itemDivider];
            return pressable ? (
              <Pressable
                key={`${item.title}-${i}`}
                accessibilityRole="button"
                accessibilityLabel={[item.title, item.subtitle].filter(Boolean).join(', ')}
                onPress={item.onPress}
                style={({ pressed }) => [rowStyle, pressed && styles.itemPressed]}
              >
                {text}
                <Text style={styles.itemChevron} importantForAccessibility="no">
                  ›
                </Text>
              </Pressable>
            ) : (
              <View key={`${item.title}-${i}`} style={rowStyle}>
                {text}
              </View>
            );
          })}

          {section.updates?.map((update) => (
            <View key={update.date} style={styles.updateItem}>
              <Text style={styles.updateDate}>{update.date}</Text>
              <View style={styles.updateList}>
                {update.bullets.map((bullet, i) => (
                  <Text key={i} style={styles.updateBullet}>
                    • {bullet}
                  </Text>
                ))}
              </View>
            </View>
          ))}

          {section.footnote ? (
            <Text selectable style={styles.footnote}>
              {section.footnote}
            </Text>
          ) : null}
        </View>
      ))}

      {footer ? (
        <Text selectable style={styles.footer}>
          {footer}
        </Text>
      ) : null}
    </>
  );

  if (!scrollEnabled) return <View style={styles.content}>{body}</View>;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {body}
    </ScrollView>
  );
}

const getStyles = (colors: Palette) =>
  StyleSheet.create({
    content: {
      padding: 20,
      paddingBottom: 40,
      alignItems: 'center',
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 24,
      marginBottom: 16,
      alignItems: 'center',
      width: '100%',
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: { width: 72, height: 72, borderRadius: 18, marginBottom: 12 },
    name: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
    role: { fontSize: 14, fontWeight: '500', color: colors.textMuted, marginTop: 2 },
    divider: {
      width: '100%',
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    infoIcon: { marginRight: 8 },
    infoLink: { fontSize: 14, color: colors.primary, textDecorationLine: 'underline' },
    section: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 20,
      marginBottom: 16,
      width: '100%',
      borderWidth: 1,
      borderColor: colors.border,
    },
    sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 8 },
    sectionText: { fontSize: 14, color: colors.textMuted, lineHeight: 21 },
    updateItem: {
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingBottom: 12,
    },
    updateDate: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
    updateList: { paddingLeft: 2 },
    updateBullet: { fontSize: 14, color: colors.textMuted, lineHeight: 21, marginBottom: 6 },
    item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 },
    itemDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    itemPressed: { opacity: 0.6 },
    itemText: { flex: 1 },
    itemTitle: { fontSize: 15, color: colors.text },
    itemSubtitle: { fontSize: 13, color: colors.textMuted, lineHeight: 19, marginTop: 2 },
    itemChevron: { fontSize: 22, color: colors.textMuted },
    footnote: { fontSize: 12, color: colors.textMuted, lineHeight: 18, marginTop: 8 },
    footer: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
  });
