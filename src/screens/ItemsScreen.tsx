import { useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import SelectField from '../components/SelectField';
import TextField, { STAY_FOCUSED_ON_SUBMIT, type FocusHandle } from '../components/TextField';
import type { PickupItem } from '../store/pickupSlice';
import { fonts, palette } from '../theme';

type Props = {
  items: readonly PickupItem[];
  /** Names offered in the item combobox; the user can also type a new one. */
  itemOptions: readonly string[];
  onBack: () => void;
  onAddItem: (item: PickupItem) => void;
  onRemoveItem: (name: string) => void;
  /** Called by the Continue button once there is at least one item. */
  onContinue: () => void;
};

type FormError = { field: 'name' | 'quantity' | 'list'; message: string };

const MAX_QUANTITY = 999;

export default function ItemsScreen({
  items,
  itemOptions,
  onBack,
  onAddItem,
  onRemoveItem,
  onContinue,
}: Props) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const itemInputRef = useRef<FocusHandle | null>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState<FormError | null>(null);

  const handleAdd = () => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName) {
      setError({ field: 'name', message: 'Enter or select an item' });
      itemInputRef.current?.focus();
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
    // Ready for the next item straight away. The form sits under the list, so
    // once the new row has been laid out, scroll down to keep the form in view.
    itemInputRef.current?.focus();
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

  const handleContinue = () => {
    if (items.length === 0) {
      setError({ field: 'list', message: 'Add at least one item to continue' });
      itemInputRef.current?.focus();
      return;
    }
    onContinue();
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.inner}>
          <IconButton
            icon="arrow-left"
            size={22}
            iconColor={palette.ink}
            onPress={onBack}
            accessibilityLabel="Back"
            style={styles.backButton}
          />
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <Text style={styles.title}>Package Items</Text>
          <Text style={styles.subtitle}>List down the items inside your package.</Text>

          {items.length === 0 ? (
            <View style={styles.empty}>
              <Icon source="package-variant" size={40} color={palette.border} />
              <Text style={styles.emptyText}>No items yet. Add your first one below.</Text>
            </View>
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
            <SelectField
              label="Item"
              placeholder="Type or select an item"
              value={name}
              onChange={(value) => {
                setName(value);
                if (error?.field !== 'quantity') setError(null);
              }}
              options={itemOptions}
              invalid={error?.field === 'name'}
              inputRef={itemInputRef}
              onSubmitEditing={handleAdd}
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
              iconColor="#FFFFFF"
              containerColor={palette.primary}
              onPress={handleAdd}
              accessibilityLabel="Add item"
              style={styles.addButton}
            />
          </View>
          {error ? <Text style={styles.error}>{error.message}</Text> : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.inner}>
          <PrimaryButton
            label="Continue"
            icon="arrow-right"
            iconPosition="right"
            onPress={handleContinue}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// Height of the outlined box of an input (the 56px field minus the 6px its
// floating label takes at the top); the add button matches it to form a square.
const FIELD_HEIGHT = 50;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  topBar: {
    paddingHorizontal: 24,
    paddingBottom: 4,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    margin: 0,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 480,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: palette.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: palette.muted,
    marginTop: 8,
    marginBottom: 24,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 12,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
    textAlign: 'center',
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
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
});
