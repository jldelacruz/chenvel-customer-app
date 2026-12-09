import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import FormScreen from '../components/FormScreen';
import ListCard from '../components/ListCard';
import ScheduleFields, { useScheduleForm } from '../components/ScheduleFields';
import SwitchField from '../components/SwitchField';
import TextField from '../components/TextField';
import { fonts, palette } from '../theme';
import type { EmptyBoxOrder, SavedPhilippineAddress } from '../types';
import { philippineAddressLines } from '../utils/addressText';

type Props = {
  /** The user's addresses in the Philippines, offered when the order is COD. */
  philippineAddresses: readonly SavedPhilippineAddress[];
  /** True while those addresses are being loaded from the server. */
  loadingAddresses?: boolean;
  onBack: () => void;
  onSubmit: (order: EmptyBoxOrder) => void;
};

// The form asks only for what the app does not already know. The customer,
// their agent and company, and their address in Japan come from the
// logged-in user's profile and are added when the order is saved.
export default function EmptyBoxOrderScreen({
  philippineAddresses,
  loadingAddresses = false,
  onBack,
  onSubmit,
}: Props) {
  const form = useScheduleForm({ kind: 'Delivery', requireBoxes: true });
  const [cod, setCod] = useState(false);
  const [chosenAddressId, setChosenAddressId] = useState<string>();
  const [addressError, setAddressError] = useState<string>();
  const [genkan, setGenkan] = useState(false);
  const [note, setNote] = useState('');

  // For a COD order the first address is chosen until the user picks another.
  // It is looked up on every render because loading from the server can
  // replace the list.
  const codAddress =
    philippineAddresses.find((address) => address.id === chosenAddressId) ??
    philippineAddresses.at(0);

  const handleSubmit = () => {
    const values = form.validate();
    // A COD order needs a Philippine address; other orders do not have one.
    const missingAddress = cod && !codAddress;
    setAddressError(
      missingAddress ? 'Add an address in the Philippines from Settings first.' : undefined,
    );
    if (!values || missingAddress) return;

    onSubmit({
      deliveryDate: values.date,
      timeFrom: values.timeFrom,
      timeTo: values.timeTo,
      regularQty: values.regularQty,
      halfQty: values.halfQty,
      cod,
      ...(cod && codAddress ? { codAddress } : null),
      genkan,
      note: note.trim(),
    });
  };

  return (
    <FormScreen
      title="Order a Box"
      subtitle="When should we deliver your empty boxes? Fields marked * are required."
      onBack={onBack}
      onNext={handleSubmit}
      nextLabel="Place Order"
      nextIcon="check"
    >
      <ScheduleFields form={form} />
      <SwitchField
        label="COD (cash on delivery)"
        icon="cash"
        value={cod}
        onValueChange={(value) => {
          setCod(value);
          setAddressError(undefined);
        }}
      />

      {/* Only a COD order asks for a Philippine address. */}
      {cod ? (
        <View style={styles.addresses}>
          <Text style={styles.addressesTitle}>Philippine address *</Text>
          {loadingAddresses ? (
            <View style={styles.loading}>
              <ActivityIndicator size={16} color={palette.primary} />
              <Text style={styles.loadingText}>Getting your addresses…</Text>
            </View>
          ) : null}
          {philippineAddresses.map((address) => (
            <ListCard
              key={address.id}
              icon="map-marker-outline"
              {...philippineAddressLines(address)}
              selected={address.id === codAddress?.id}
              onPress={() => {
                setChosenAddressId(address.id);
                setAddressError(undefined);
              }}
            />
          ))}
          {philippineAddresses.length === 0 && !loadingAddresses ? (
            <Text style={styles.loadingText}>You have no saved address in the Philippines.</Text>
          ) : null}
          {addressError ? <Text style={styles.error}>{addressError}</Text> : null}
        </View>
      ) : null}

      <SwitchField label="Genkan" icon="door-open" value={genkan} onValueChange={setGenkan} />
      <TextField
        label="Note"
        icon="note-text-outline"
        placeholder="Anything the driver should know"
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  addresses: {
    marginBottom: 14,
  },
  addressesTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: palette.muted,
    marginBottom: 8,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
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
    marginTop: 2,
  },
});
