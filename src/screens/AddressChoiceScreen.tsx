import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import EmptyState from '../components/EmptyState';
import ListCard from '../components/ListCard';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import { fonts, palette } from '../theme';

/** One address the user can choose, already reduced to what the card shows. */
export type AddressChoice = {
  id: string;
  title: string;
  detail: string;
};

type Props = {
  title: string;
  subtitle: string;
  /** Icon on every card. */
  icon: string;
  choices: readonly AddressChoice[];
  /** The id of the address currently chosen. */
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  /** Shown when there are no addresses to choose from. */
  emptyMessage: string;
  /** True while the addresses are being loaded from the server. */
  loading?: boolean;
  /** Text and icon of the bottom button. */
  nextLabel: string;
  nextIcon: string;
  /** True while pressing the button is saving something; it shows a spinner. */
  saving?: boolean;
  /** Shown in red above the button. */
  errorText?: string;
  onBack: () => void;
  onNext: () => void;
};

// A screen where the user picks one of their saved addresses. Used twice when
// scheduling a pickup: for where the package is picked up (Japan) and for
// where it is delivered (the Philippines).
export default function AddressChoiceScreen({
  title,
  subtitle,
  icon,
  choices,
  selectedId,
  onSelect,
  emptyMessage,
  loading = false,
  nextLabel,
  nextIcon,
  saving = false,
  errorText,
  onBack,
  onNext,
}: Props) {
  return (
    <ScreenLayout
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      footer={
        <>
          {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
          <PrimaryButton
            label={nextLabel}
            icon={nextIcon}
            iconPosition="right"
            loading={saving}
            onPress={onNext}
          />
        </>
      }
    >
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size={16} color={palette.primary} />
          <Text style={styles.loadingText}>Getting your addresses…</Text>
        </View>
      ) : null}

      {choices.length === 0 && !loading ? (
        <EmptyState icon={icon} message={emptyMessage} />
      ) : (
        choices.map((choice) => (
          <ListCard
            key={choice.id}
            icon={icon}
            title={choice.title}
            detail={choice.detail}
            selected={choice.id === selectedId}
            onPress={() => onSelect(choice.id)}
          />
        ))
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  loadingText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
    marginBottom: 8,
  },
});
