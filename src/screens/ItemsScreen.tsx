import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import EmptyState from '../components/EmptyState';
import FullScreenSelect from '../components/FullScreenSelect';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout, { type ScrollViewHandle } from '../components/ScreenLayout';
import TextField, { STAY_FOCUSED_ON_SUBMIT } from '../components/TextField';
import { fonts, palette } from '../theme';
import type { PickupItem } from '../types';

type Props = {
  /** Says which box this is: "Please input the items of the first box (Regular)." */
  subtitle: string;
  /** A short "Box 1 of 3" note shown above the list. */
  progress: string;
  /** The items already listed for this box. */
  items: readonly PickupItem[];
  /** Names offered in the item picker; the user can also type a new one. */
  itemOptions: readonly string[];
  itemOptionsLoading: boolean;
  /** Why the item names could not be fetched; unset when they were. */
  itemOptionsError?: string;
  onRetryItemOptions: () => void;
  onBack: () => void;
  onAddItem: (item: PickupItem) => void;
  onRemoveItem: (name: string) => void;
  /** Called by the Continue button once there is at least one item. */
  onContinue: () => void;
};

type FormError = { field: 'name' | 'quantity' | 'list'; message: string };

const MAX_QUANTITY = 999;

export default function ItemsScreen({
  subtitle,
  progress,
  items,
  itemOptions,
  itemOptionsLoading,
  itemOptionsError,
  onRetryItemOptions,
  onBack,
  onAddItem,
  onRemoveItem,
  onContinue,
}: Props) {
  const scrollRef = useRef<ScrollViewHandle>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState<FormError | null>(null);

  const handleAdd = () => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName) {
      setError({ field: 'name', message: 'Select an item' });
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError({ field: 'quantity', message: 'Quantity must be at least 1' });
      return;
    }
    // A typed name that matches an option is saved in the option's spelling.
    const matched = itemOptions.find(
      (option) => option.toLowerCase() === trimmedName.toLowerCase(),
    );
    onAddItem({ name: matched ?? trimmedName, quantity: parsedQuantity });
    setName('');
    setQuantity('1');
    setError(null);
    // The form sits under the list, so once the new row has been laid out,
    // scroll down to keep the form in view.
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

  const handleContinue = () => {
    if (items.length === 0) {
      setError({ field: 'list', message: 'Add at least one item to continue' });
      return;
    }
    onContinue();
  };

  return (
    <ScreenLayout
      title="Package Items"
      subtitle={subtitle}
      onBack={onBack}
      scrollRef={scrollRef}
      footer={
        <PrimaryButton
          label="Continue"
          icon="arrow-right"
          iconPosition="right"
          onPress={handleContinue}
        />
      }
    >
      <View style={styles.progress}>
        <Text style={styles.progressText}>{progress}</Text>
      </View>

      {items.length === 0 ? (
        <EmptyState icon="package-variant" message="No items yet. Add your first one below." />
      ) : (
        items.map((item) => (
          <View key={item.name} style={styles.row}>
            <Text style={styles.rowName}>{item.name}</Text>
            <View style={styles.rowQuantity}>
              <Text style={styles.rowQuantityText}>× {item.quantity}</Text>
            </View>
            <IconButton
              icon="close"
              size={18}
              iconColor={palette.muted}
              onPress={() => onRemoveItem(item.name)}
              accessibilityLabel={`Remove ${item.name}`}
              style={styles.rowRemove}
            />
          </View>
        ))
      )}

      {/* The add-item form comes right after the list and scrolls with it. */}
      <View style={styles.form}>
        <FullScreenSelect
          label="Item"
          title="Select an item"
          searchPlaceholder="Search or type an item"
          value={name}
          onChange={(value) => {
            setName(value);
            if (error?.field !== 'quantity') setError(null);
          }}
          options={itemOptions}
          allowCustom
          loading={itemOptionsLoading}
          loadError={itemOptionsError}
          onRetry={onRetryItemOptions}
          invalid={error?.field === 'name'}
          style={styles.itemField}
        />
        <TextField
          label="Qty"
          value={quantity}
          onChangeText={(text) => {
            setQuantity(text.replace(/\D/g, '').slice(0, String(MAX_QUANTITY).length));
            if (error?.field === 'quantity') setError(null);
          }}
          invalid={error?.field === 'quantity'}
          keyboardType="number-pad"
          selectTextOnFocus
          onSubmitEditing={handleAdd}
          {...STAY_FOCUSED_ON_SUBMIT}
          containerStyle={styles.quantityField}
          style={styles.quantityInput}
        />
        <IconButton
          icon="plus"
          mode="contained"
          size={26}
          iconColor={palette.onPrimary}
          containerColor={palette.primary}
          onPress={handleAdd}
          accessibilityLabel="Add item"
          style={styles.addButton}
        />
      </View>
      {error ? <Text style={styles.error}>{error.message}</Text> : null}
    </ScreenLayout>
  );
}

// Height of the outlined box of an input (the 56px field minus the 6px its
// floating label takes at the top); the add button matches it to form a square.
const FIELD_HEIGHT = 50;

const styles = StyleSheet.create({
  // A small pill saying which box of how many this is.
  progress: {
    alignSelf: 'flex-start',
    backgroundColor: palette.tint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 14,
  },
  progressText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: palette.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    paddingLeft: 14,
    paddingRight: 2,
    paddingVertical: 2,
    marginBottom: 6,
  },
  rowName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: palette.ink,
  },
  rowQuantity: {
    backgroundColor: palette.tint,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 12,
  },
  rowQuantityText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: palette.primary,
  },
  rowRemove: {
    margin: 0,
    marginLeft: 4,
  },
  // Children are aligned to the top so that the item field can grow downward
  // when its option list opens, without moving the Qty box or the + button.
  form: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 10,
  },
  itemField: {
    flex: 1,
    marginBottom: 0,
  },
  quantityField: {
    width: 76,
    marginBottom: 0,
  },
  quantityInput: {
    textAlign: 'center',
  },
  addButton: {
    width: FIELD_HEIGHT,
    height: FIELD_HEIGHT,
    borderRadius: 14,
    margin: 0,
    // Lines the button up with the input boxes, which start below their label.
    marginTop: 6,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
    marginTop: 6,
  },
});
