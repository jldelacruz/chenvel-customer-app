import { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ActivityIndicator, Button, Icon, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '../theme';
import PickerField from './PickerField';
import TextField from './TextField';

type Props = {
  label: string;
  /** Heading of the full-screen page, e.g. "Select an item". */
  title: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  /** Lets the user keep what they typed even when it is not in the list. */
  allowCustom?: boolean;
  searchPlaceholder?: string;
  /** Shows a spinner in place of the list while the options are being fetched. */
  loading?: boolean;
  /** Shown above the list when the options could not be fetched. */
  loadError?: string;
  /** With loadError: adds a "Try again" button that calls this. */
  onRetry?: () => void;
  /** Red outline on the field, without a message under it. */
  invalid?: boolean;
  style?: StyleProp<ViewStyle>;
};

// A combobox for phones: the field itself is not typed in. Pressing it opens
// a full-screen page with a search box and the options, which leaves far more
// room for long lists than a dropdown squeezed between the field and the
// keyboard.
export default function FullScreenSelect({
  label,
  title,
  icon,
  value,
  onChange,
  options,
  allowCustom = false,
  searchPlaceholder = 'Search',
  loading = false,
  loadError,
  onRetry,
  invalid = false,
  style,
}: Props) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim();
  const visibleOptions = useMemo(() => {
    const wanted = trimmedQuery.toLowerCase();
    return wanted ? options.filter((option) => option.toLowerCase().includes(wanted)) : options;
  }, [options, trimmedQuery]);
  const queryIsAnOption = options.some(
    (option) => option.toLowerCase() === trimmedQuery.toLowerCase(),
  );
  const canUseTyped = allowCustom && trimmedQuery !== '' && !queryIsAnOption;

  const openPage = () => {
    setQuery('');
    setOpen(true);
  };

  const choose = (chosen: string) => {
    onChange(chosen);
    setOpen(false);
  };

  // Pressing enter in the search box takes, in this order: the option that
  // matches what was typed exactly, the typed text itself when that is
  // allowed, or the only remaining match.
  const handleSubmitSearch = () => {
    const exact = options.find((option) => option.toLowerCase() === trimmedQuery.toLowerCase());
    if (trimmedQuery && exact) choose(exact);
    else if (canUseTyped) choose(trimmedQuery);
    else if (visibleOptions.length === 1) choose(visibleOptions[0]);
  };

  return (
    <>
      <PickerField
        label={label}
        icon={icon}
        value={value}
        invalid={invalid}
        onPress={openPage}
        style={style}
      />

      <Modal
        visible={open}
        animationType="slide"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <KeyboardAvoidingView style={styles.page} behavior="padding">
          <View style={[styles.column, { paddingTop: insets.top + 8 }]}>
            <View style={styles.header}>
              <IconButton
                icon="close"
                size={22}
                iconColor={palette.ink}
                onPress={() => setOpen(false)}
                accessibilityLabel="Close"
                style={styles.closeButton}
              />
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </View>

            <TextField
              icon="magnify"
              placeholder={searchPlaceholder}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSubmitSearch}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="done"
              accessibilityLabel={searchPlaceholder}
              containerStyle={styles.search}
            />

            {loadError ? (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>{loadError}</Text>
                {onRetry ? (
                  <Button mode="text" icon="refresh" onPress={onRetry} compact>
                    Try again
                  </Button>
                ) : null}
              </View>
            ) : null}

            {canUseTyped ? (
              <Pressable
                onPress={() => choose(trimmedQuery)}
                style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Use ${trimmedQuery}`}
              >
                <Icon source="plus" size={20} color={palette.primary} />
                <Text style={[styles.optionText, styles.useTyped]} numberOfLines={1}>
                  Use “{trimmedQuery}”
                </Text>
              </Pressable>
            ) : null}

            {loading ? (
              <ActivityIndicator style={styles.spinner} color={palette.primary} />
            ) : (
              <FlatList
                data={visibleOptions}
                keyExtractor={(option) => option}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
                renderItem={({ item: option }) => {
                  const selected = option === value;
                  return (
                    <Pressable
                      onPress={() => choose(option)}
                      style={({ pressed }) => [
                        styles.option,
                        (pressed || selected) && styles.optionPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={option}
                    >
                      <Text
                        style={[styles.optionText, selected && styles.optionTextSelected]}
                        numberOfLines={2}
                      >
                        {option}
                      </Text>
                      {selected ? <Icon source="check" size={18} color={palette.primary} /> : null}
                    </Pressable>
                  );
                }}
                ListEmptyComponent={
                  loadError || canUseTyped ? undefined : (
                    <Text style={styles.empty}>
                      {trimmedQuery ? 'No matches.' : 'Nothing to choose from yet.'}
                    </Text>
                  )
                }
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: palette.background,
    alignItems: 'center',
  },
  // Full width on a phone; capped at a readable width on wide (web) screens.
  column: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  closeButton: {
    margin: 0,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
  },
  title: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    color: palette.ink,
  },
  search: {
    marginBottom: 8,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 4,
  },
  noticeText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
  },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
  },
  optionPressed: {
    backgroundColor: palette.tint,
  },
  optionText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: palette.ink,
  },
  optionTextSelected: {
    fontFamily: fonts.semiBold,
    color: palette.primary,
  },
  useTyped: {
    color: palette.primary,
  },
  spinner: {
    marginTop: 32,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
    textAlign: 'center',
    marginTop: 32,
  },
});
