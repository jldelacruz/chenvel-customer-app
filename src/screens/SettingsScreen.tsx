import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';

import ListCard from '../components/ListCard';
import ScreenLayout from '../components/ScreenLayout';
import { fonts, palette } from '../theme';
import type { CustomerDetails, SavedJapanAddress, SavedPhilippineAddress } from '../types';
import { japanAddressLines, philippineAddressLines, summary } from '../utils/addressText';

type Props = {
  details: CustomerDetails | null;
  japanAddresses: readonly SavedJapanAddress[];
  philippineAddresses: readonly SavedPhilippineAddress[];
  /** True while the latest details are being loaded from the server. */
  refreshing?: boolean;
  onBack: () => void;
  onEditDetails: () => void;
  onEditJapanAddress: (id: string) => void;
  onAddJapanAddress: () => void;
  onEditPhilippineAddress: (id: string) => void;
  onAddPhilippineAddress: () => void;
  onLogOut: () => void;
};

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
  refreshing = false,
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
      {refreshing ? (
        <View style={styles.refreshing}>
          <ActivityIndicator size={16} color={palette.primary} />
          <Text style={styles.refreshingText}>Getting your latest details…</Text>
        </View>
      ) : null}

      <ListCard
        icon="account-outline"
        title={
          [details?.firstName, details?.middleName, details?.lastName].filter(Boolean).join(' ') ||
          'Personal Details'
        }
        detail={summary(details?.contactNumber, details?.email)}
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
            {...japanAddressLines(address)}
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
            {...philippineAddressLines(address)}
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
  refreshing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  refreshingText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
  },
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
