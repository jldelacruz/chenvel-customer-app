import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import ListCard from '../components/ListCard';
import ScreenLayout from '../components/ScreenLayout';
import { fonts, palette } from '../theme';
import type { CustomerDetails, SavedJapanAddress, SavedPhilippineAddress } from '../types';

type Props = {
  details: CustomerDetails | null;
  japanAddresses: readonly SavedJapanAddress[];
  philippineAddresses: readonly SavedPhilippineAddress[];
  onBack: () => void;
  onEditDetails: () => void;
  onEditJapanAddress: (id: string) => void;
  onAddJapanAddress: () => void;
  onEditPhilippineAddress: (id: string) => void;
  onAddPhilippineAddress: () => void;
  onLogOut: () => void;
};

/** Joins the parts that have a value: ["CEBU", ""] -> "CEBU". */
const summary = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

/** A multiline street address shown on one line. */
const oneLine = (text: string) => text.replace(/\s*\n\s*/g, ', ');

type SectionProps = {
  title: string;
  addLabel: string;
  onAdd: () => void;
  children: React.ReactNode;
};

// A titled group of address cards with an "add" button under it.
function AddressSection({ title, addLabel, onAdd, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
      <Button
        mode="text"
        icon="plus"
        onPress={onAdd}
        style={styles.textButton}
        labelStyle={styles.textButtonLabel}
      >
        {addLabel}
      </Button>
    </View>
  );
}

export default function SettingsScreen({
  details,
  japanAddresses,
  philippineAddresses,
  onBack,
  onEditDetails,
  onEditJapanAddress,
  onAddJapanAddress,
  onEditPhilippineAddress,
  onAddPhilippineAddress,
  onLogOut,
}: Props) {
  return (
    <ScreenLayout title="Settings" subtitle="View and update your details." onBack={onBack}>
      <ListCard
        icon="account-outline"
        title="Personal Details"
        detail={summary(
          [details?.firstName, details?.lastName].filter(Boolean).join(' '),
          details?.contactNumber,
        )}
        onPress={onEditDetails}
      />

      <AddressSection
        title="Japan Addresses"
        addLabel="Add Japan address"
        onAdd={onAddJapanAddress}
      >
        {japanAddresses.map((address) => (
          <ListCard
            key={address.id}
            icon="home-outline"
            title={summary(address.prefecture, address.city)}
            detail={summary(address.town, oneLine(address.streetAddress))}
            onPress={() => onEditJapanAddress(address.id)}
          />
        ))}
      </AddressSection>

      <AddressSection
        title="Philippine Addresses"
        addLabel="Add Philippine address"
        onAdd={onAddPhilippineAddress}
      >
        {philippineAddresses.map((address) => (
          <ListCard
            key={address.id}
            icon="map-marker-outline"
            title={summary(address.state, address.city)}
            detail={oneLine(address.streetAddress)}
            onPress={() => onEditPhilippineAddress(address.id)}
          />
        ))}
      </AddressSection>

      <Button
        mode="text"
        icon="logout"
        textColor={palette.error}
        onPress={onLogOut}
        style={[styles.textButton, styles.logOut]}
        labelStyle={styles.textButtonLabel}
      >
        Log out
      </Button>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: palette.muted,
    marginBottom: 10,
  },
  textButton: {
    alignSelf: 'flex-start',
  },
  textButtonLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
  },
  logOut: {
    marginTop: 24,
  },
});
