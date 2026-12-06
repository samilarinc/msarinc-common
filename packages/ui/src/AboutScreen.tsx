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
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { type Palette } from '@msarinc/theme-core';
import { useTheme } from './BaseThemeProvider';

/** A Lucide icon, or any component drawn the same way (e.g. a brand logo, which Lucide doesn't ship). */
export type AboutIcon = LucideIcon | React.ComponentType<{ color?: string; size?: number; style?: StyleProp<ViewStyle> }>;

export interface AboutContact {
  icon: AboutIcon;
  label: string;
  url: string;
  /** Handles the press instead of opening `url`, e.g. to move to a screen of the app; `url` stays its key */
  onPress?: () => void;
}

export interface AboutProfile {
  /** A URL string or an ImageSourcePropType such as require(...). */
  avatar: string | ImageSourcePropType;
  name: string;
  role: string;
  /** Optional highlighted link (e.g. a donation page) shown as a button under the role. */
  support?: AboutContact;
  contacts: AboutContact[];
  /**
   * Links into the app itself (e.g. its roadmap), shown under the contacts past a divider labelled `title`, in
   * filled buttons so they don't read as more ways to reach the author.
   */
  appLinks?: { title: string; links: AboutContact[] };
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
  /** Justify the text to both edges. */
  justify?: boolean;
  /** URL pill buttons shown side by side under the text, e.g. the sites a section credits. */
  links?: AboutContact[];
  updates?: AboutUpdate[];
  /** Stacked title/subtitle rows under the links, e.g. data sources with their licence; text is selectable unless the row is pressable. */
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
  /** Overrides the content column, e.g. a maxWidth and padding matching the app's other screens. */
  contentStyle?: StyleProp<ViewStyle>;
}

/** Presentational only: every text comes in through props, already translated. */
export default function AboutScreen({
  profile,
  sections,
  header,
  footer,
  scrollEnabled = true,
  contentStyle,
}: AboutScreenProps) {
  const { colors, minTouchSize } = useTheme();
  const styles = getStyles(colors);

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

          {profile.support && (
            <TouchableOpacity
              style={styles.supportButton}
              onPress={() => Linking.openURL(profile.support!.url)}
              activeOpacity={0.8}
            >
              <profile.support.icon color={colors.white} size={16} style={styles.infoIcon} />
              <Text style={styles.supportText}>{profile.support.label}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.divider} />

          <View style={[styles.linkRow, styles.contactRow]}>
            {profile.contacts.map((contact) => (
              <TouchableOpacity
                key={contact.url}
                style={styles.linkButton}
                onPress={() => Linking.openURL(contact.url)}
                activeOpacity={0.7}
              >
                <contact.icon color={colors.primary} size={16} style={styles.infoIcon} />
                <Text style={styles.linkText}>{contact.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {profile.appLinks && (
            <>
              <View style={styles.labeledDivider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerLabel}>{profile.appLinks.title}</Text>
                <View style={styles.dividerLine} />
              </View>
              <View style={[styles.linkRow, styles.contactRow]}>
                {profile.appLinks.links.map((link) => (
                  <TouchableOpacity
                    key={link.url}
                    style={[styles.linkButton, styles.appLinkButton]}
                    onPress={link.onPress ?? (() => Linking.openURL(link.url))}
                    activeOpacity={0.8}
                    accessibilityRole="link"
                  >
                    <link.icon color={colors.white} size={16} style={styles.infoIcon} />
                    <Text style={[styles.linkText, styles.appLinkText]}>{link.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>
      )}

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>

          {section.text && (
            <Text style={[styles.sectionText, section.justify && styles.justified]}>{section.text}</Text>
          )}

          {section.links && (
            <View style={styles.linkRow}>
              {section.links.map((link) => (
                <TouchableOpacity
                  key={link.url}
                  style={styles.linkButton}
                  onPress={() => Linking.openURL(link.url)}
                  activeOpacity={0.7}
                >
                  <link.icon color={colors.primary} size={16} style={styles.infoIcon} />
                  <Text style={styles.linkText}>{link.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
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
            const rowStyle = [styles.item, { minHeight: minTouchSize }, i > 0 && styles.itemDivider];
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

  if (!scrollEnabled) return <View style={[styles.content, contentStyle]}>{body}</View>;

  return (
    <ScrollView contentContainerStyle={[styles.content, contentStyle]} showsVerticalScrollIndicator={false}>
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
    supportButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingVertical: 8,
      paddingHorizontal: 16,
      marginTop: 14,
    },
    supportText: { fontSize: 14, fontWeight: '600', color: colors.white },
    divider: {
      width: '100%',
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 16,
    },
    labeledDivider: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 20,
      marginBottom: 14,
    },
    dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
    dividerLabel: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
    appLinkButton: { backgroundColor: colors.primary, borderColor: colors.primary },
    appLinkText: { color: colors.white },
    infoIcon: { marginRight: 8 },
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
    justified: { textAlign: 'justify' },
    linkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
    contactRow: { justifyContent: 'center', marginTop: 0 },
    linkButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },
    linkText: { fontSize: 14, fontWeight: '600', color: colors.primary },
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
