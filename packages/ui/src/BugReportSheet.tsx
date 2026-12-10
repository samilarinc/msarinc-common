import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FONT_SIZES, SPACING } from '@msarinc/theme-core';
import { useTheme } from './BaseThemeProvider';
import { TextField } from './forms/TextField';
import { Button } from './primitives/Button';
import Sheet from './overlays/Sheet';

// Apps keep the same limits in their backend rules, so a report the form accepts is never rejected there.
export const BUG_REPORT_MAX_MESSAGE_LENGTH = 4000;
export const BUG_REPORT_MAX_NAME_LENGTH = 100;
export const BUG_REPORT_MAX_EMAIL_LENGTH = 200;

export interface BugReportDraft {
  message: string;
  name: string;
  email: string;
}

export interface BugReportSheetLabels {
  title: string;
  intro?: string;
  message: string;
  messagePlaceholder?: string;
  name: string;
  namePlaceholder?: string;
  email: string;
  emailPlaceholder?: string;
  /** Says what goes with the report besides what the user typed (app version, device, screen...). */
  attached?: string;
  submit: string;
  close: string;
  messageRequired: string;
  submitFailed: string;
  sentTitle: string;
  sentMessage?: string;
}

export interface BugReportSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Sends the report; a rejected promise shows labels.submitFailed and keeps what was typed. */
  onSubmit: (draft: BugReportDraft) => Promise<void>;
  labels: BugReportSheetLabels;
  /** Filled in on open (e.g. from the signed-in account) unless the field already has text. */
  initialName?: string;
  initialEmail?: string;
  /** Called after a report was sent. */
  onSubmitted?: () => void;
  /** Focus the message field on open. Default: false. */
  autoFocus?: boolean;
  /** Extra bottom padding of the sheet, e.g. the safe area inset. */
  bottomInset?: number;
  minHitSize?: number;
  testID?: string;
}

/** Bug report / suggestion form: a message, an optional name and e-mail. The app decides where it is sent. */
export default function BugReportSheet({
  visible,
  onClose,
  onSubmit,
  labels,
  initialName,
  initialEmail,
  onSubmitted,
  autoFocus = false,
  bottomInset,
  minHitSize,
  testID,
}: BugReportSheetProps) {
  const { colors } = useTheme();
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setSent(false);
    setError('');
    if (initialName) setName((prev) => prev || initialName);
    if (initialEmail) setEmail((prev) => prev || initialEmail);
  }, [visible, initialName, initialEmail]);

  const submit = async () => {
    if (busy) return;
    if (!message.trim()) {
      setError(labels.messageRequired);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit({ message, name, email });
      setMessage('');
      setSent(true);
      onSubmitted?.();
    } catch (e) {
      console.warn('bug report:', e instanceof Error ? e.message : e);
      setError(labels.submitFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible={visible} onRequestClose={onClose} title={labels.title} closeLabel={labels.close} bottomInset={bottomInset} minHitSize={minHitSize} testID={testID}>
      {sent ? (
        <View style={styles.sent} accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" style={[styles.sentTitle, { color: colors.text }]}>
            {labels.sentTitle}
          </Text>
          {labels.sentMessage ? <Text style={[styles.text, styles.center, { color: colors.textMuted }]}>{labels.sentMessage}</Text> : null}
          <Button label={labels.close} kind="primary" fullWidth onPress={onClose} minHitSize={minHitSize} />
        </View>
      ) : (
        <View style={styles.form}>
          {labels.intro ? <Text style={[styles.text, { color: colors.textMuted }]}>{labels.intro}</Text> : null}
          <TextField
            label={labels.message}
            placeholder={labels.messagePlaceholder}
            value={message}
            onChangeText={(text) => {
              setMessage(text);
              if (error) setError('');
            }}
            error={error === labels.messageRequired ? error : undefined}
            required
            multiline
            textAlignVertical="top"
            style={styles.message}
            maxLength={BUG_REPORT_MAX_MESSAGE_LENGTH}
            autoFocus={autoFocus}
            minHitSize={minHitSize}
          />
          <TextField
            label={labels.name}
            placeholder={labels.namePlaceholder}
            value={name}
            onChangeText={setName}
            maxLength={BUG_REPORT_MAX_NAME_LENGTH}
            autoComplete="name"
            textContentType="name"
            minHitSize={minHitSize}
          />
          <TextField
            label={labels.email}
            placeholder={labels.emailPlaceholder}
            value={email}
            onChangeText={setEmail}
            maxLength={BUG_REPORT_MAX_EMAIL_LENGTH}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            minHitSize={minHitSize}
          />
          {labels.attached ? <Text style={[styles.small, { color: colors.textMuted }]}>{labels.attached}</Text> : null}
          {error && error !== labels.messageRequired ? (
            <Text accessibilityLiveRegion="polite" style={[styles.text, styles.center, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}
          <Button label={labels.submit} kind="primary" fullWidth busy={busy} onPress={submit} minHitSize={minHitSize} />
        </View>
      )}
    </Sheet>
  );
}

export interface BugReportSubmission extends BugReportDraft {
  /** The screen last passed to setCurrentScreen. */
  screen: string;
}

export interface BugReportContextValue {
  openBugReport: () => void;
  closeBugReport: () => void;
  isOpen: boolean;
  /** The navigator reports the visible screen so it goes into the report. */
  setCurrentScreen: (screen: string) => void;
  /** Goes up after each report sent, so a list of reports knows to reload. */
  submittedCount: number;
}

export interface BugReportProviderProps extends Omit<BugReportSheetProps, 'visible' | 'onClose' | 'onSubmit'> {
  children: ReactNode;
  onSubmit: (submission: BugReportSubmission) => Promise<void>;
}

const BugReportContext = createContext<BugReportContextValue | null>(null);

/** Holds one BugReportSheet for the whole app; open it from anywhere with useBugReport().openBugReport. */
export function BugReportProvider({ children, onSubmit, onSubmitted, ...sheetProps }: BugReportProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);
  const screen = useRef('');

  const openBugReport = useCallback(() => setIsOpen(true), []);
  const closeBugReport = useCallback(() => setIsOpen(false), []);
  const setCurrentScreen = useCallback((name: string) => {
    screen.current = name;
  }, []);
  const value = useMemo(
    () => ({ openBugReport, closeBugReport, isOpen, setCurrentScreen, submittedCount }),
    [openBugReport, closeBugReport, isOpen, setCurrentScreen, submittedCount],
  );

  return (
    <BugReportContext.Provider value={value}>
      {children}
      <BugReportSheet
        {...sheetProps}
        visible={isOpen}
        onClose={closeBugReport}
        onSubmit={(draft) => onSubmit({ ...draft, screen: screen.current })}
        onSubmitted={() => {
          setSubmittedCount((c) => c + 1);
          onSubmitted?.();
        }}
      />
    </BugReportContext.Provider>
  );
}

export function useBugReport(): BugReportContextValue {
  const context = useContext(BugReportContext);
  if (!context) throw new Error('useBugReport must be used within a BugReportProvider');
  return context;
}

const styles = StyleSheet.create({
  form: { gap: SPACING.md },
  sent: { gap: SPACING.md, paddingVertical: SPACING.md },
  sentTitle: { fontSize: FONT_SIZES.large, fontWeight: '700', textAlign: 'center' },
  text: { fontSize: FONT_SIZES.medium, lineHeight: 22 },
  small: { fontSize: FONT_SIZES.small, lineHeight: 18 },
  center: { textAlign: 'center' },
  message: { minHeight: 120 },
});
