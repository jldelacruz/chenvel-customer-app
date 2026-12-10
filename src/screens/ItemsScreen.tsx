import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Icon,
  IconButton,
  Text,
  TouchableRipple,
} from "react-native-paper";

import EmptyState from "../components/EmptyState";
import FullScreenSelect from "../components/FullScreenSelect";
import ListCard from "../components/ListCard";
import PrimaryButton from "../components/PrimaryButton";
import ScreenLayout, {
  type ScrollViewHandle,
} from "../components/ScreenLayout";
import TextField, { STAY_FOCUSED_ON_SUBMIT } from "../components/TextField";
import { fonts, palette } from "../theme";
import type { PickupItem } from "../types";
import type { AddressChoice } from "./AddressChoiceScreen";

type Props = {
  /** Says which box this is: "Please input the items of the first box (Regular)." */
  subtitle: string;
  /** The user's addresses in the Philippines, as the cards show them. */
  destinationChoices: readonly AddressChoice[];
  /** The id of the address chosen as this box's delivery destination. */
  selectedDestinationId: string | undefined;
  /** True while the addresses are being loaded. */
  destinationsLoading?: boolean;
  onSelectDestination: (id: string) => void;
  /** Opens the form for adding a new address in the Philippines. */
  onAddDestination: () => void;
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
  /** False when there is no box to add items to; hides the form and the button. */
  canEdit?: boolean;
  /** Called by the Done button once there is a destination and at least one item. */
  onDone: () => void;
  /**
   * True when the box is DONE: the button then reads "Set as Preparing"
   * and calls onSetPreparing instead.
   */
  done?: boolean;
  onSetPreparing: () => void;
};

type FormError = {
  field: "destination" | "name" | "quantity" | "list";
  message: string;
};

const MAX_QUANTITY = 999;

export default function ItemsScreen({
  subtitle,
  destinationChoices,
  selectedDestinationId,
  destinationsLoading = false,
  onSelectDestination,
  onAddDestination,
  items,
  itemOptions,
  itemOptionsLoading,
  itemOptionsError,
  onRetryItemOptions,
  onBack,
  onAddItem,
  onRemoveItem,
  canEdit = true,
  onDone,
  done = false,
  onSetPreparing,
}: Props) {
  const scrollRef = useRef<ScrollViewHandle>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<FormError | null>(null);
  // The delivery destination section can be minimized to leave more room
  // for the items; it starts open.
  const [destinationOpen, setDestinationOpen] = useState(true);
  const selectedDestination = destinationChoices.find(
    (choice) => choice.id === selectedDestinationId,
  );

  const handleAdd = () => {
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);
    if (!trimmedName) {
      setError({ field: "name", message: "Select an item" });
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError({ field: "quantity", message: "Quantity must be at least 1" });
      return;
    }
    // A typed name that matches an option is saved in the option's spelling.
    const matched = itemOptions.find(
      (option) => option.toLowerCase() === trimmedName.toLowerCase(),
    );
    onAddItem({ name: matched ?? trimmedName, quantity: parsedQuantity });
    setName("");
    setQuantity("1");
    setError(null);
    // The form sits under the list, so once the new row has been laid out,
    // scroll down to keep the form in view.
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

  const handleDone = () => {
    if (!selectedDestinationId) {
      setDestinationOpen(true);
      setError({
        field: "destination",
        message: "Select a delivery destination first",
      });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    if (items.length === 0) {
      setError({
        field: "list",
        message: "Add at least one item before marking the box as done",
      });
      return;
    }
    onDone();
  };

  return (
    <ScreenLayout
      title="Package Items"
      subtitle={subtitle}
      onBack={onBack}
      scrollRef={scrollRef}
      footer={
        canEdit ? (
          <>
            {/* What stops Done, right above the button so it is always seen. */}
            {error?.field === "destination" || error?.field === "list" ? (
              <Text style={styles.footerError}>{error.message}</Text>
            ) : null}
            {done ? (
              <PrimaryButton
                label="Set as Preparing"
                icon="pencil-outline"
                iconPosition="right"
                onPress={() => {
                  setError(null);
                  onSetPreparing();
                }}
              />
            ) : (
              <PrimaryButton
                label="Done"
                icon="check"
                iconPosition="right"
                onPress={handleDone}
              />
            )}
          </>
        ) : undefined
      }
    >
      {canEdit ? (
        <View style={styles.destination}>
          <TouchableRipple
            borderless
            onPress={() => setDestinationOpen((open) => !open)}
            accessibilityRole="button"
            accessibilityLabel={
              destinationOpen
                ? "Minimize delivery destination"
                : "Expand delivery destination"
            }
            accessibilityState={{ expanded: destinationOpen }}
            style={styles.sectionToggle}
          >
            <View style={styles.sectionToggleRow}>
              <Text style={[styles.sectionTitle, styles.sectionToggleTitle]}>
                Delivery destination (Philippines)
              </Text>
              <Icon
                source={destinationOpen ? "chevron-up" : "chevron-down"}
                size={22}
                color={palette.muted}
              />
            </View>
          </TouchableRipple>
          {destinationOpen ? (
            <>
              {destinationsLoading ? (
                <View style={styles.loading}>
                  <ActivityIndicator size={16} color={palette.primary} />
                  <Text style={styles.loadingText}>Getting your addresses…</Text>
                </View>
              ) : null}
              {destinationChoices.length === 0 && !destinationsLoading ? (
                <Text style={styles.loadingText}>
                  You have no saved address in the Philippines yet.
                </Text>
              ) : (
                destinationChoices.map((choice) => (
                  <ListCard
                    key={choice.id}
                    icon="map-marker-outline"
                    title={choice.title}
                    detail={choice.detail}
                    selected={choice.id === selectedDestinationId}
                    onPress={() => {
                      onSelectDestination(choice.id);
                      if (error?.field === "destination") setError(null);
                    }}
                  />
                ))
              )}
              {error?.field === "destination" ? (
                <Text style={styles.error}>{error.message}</Text>
              ) : null}
              <Button
                mode="text"
                icon="plus"
                compact
                onPress={onAddDestination}
                style={styles.addDestination}
                labelStyle={styles.addDestinationLabel}
              >
                Add a new Philippine address
              </Button>
            </>
          ) : (
            <Text style={styles.collapsedText} numberOfLines={1}>
              {selectedDestination
                ? `${selectedDestination.title} · ${selectedDestination.detail}`
                : "No destination selected"}
            </Text>
          )}
        </View>
      ) : null}

      {canEdit ? <Text style={styles.sectionTitle}>Items</Text> : null}

      {!canEdit ? null : items.length === 0 ? (
        <EmptyState
          icon="package-variant"
          message="No items yet. Add your first one below."
        />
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
      {canEdit ? (
        <View style={styles.form}>
          <FullScreenSelect
            label="Item"
            title="Select an item"
            searchPlaceholder="Search or type an item"
            value={name}
            onChange={(value) => {
              setName(value);
              if (error?.field !== "quantity") setError(null);
            }}
            options={itemOptions}
            allowCustom
            loading={itemOptionsLoading}
            loadError={itemOptionsError}
            onRetry={onRetryItemOptions}
            invalid={error?.field === "name"}
            style={styles.itemField}
          />
          <TextField
            label="Qty"
            value={quantity}
            onChangeText={(text) => {
              setQuantity(
                text.replace(/\D/g, "").slice(0, String(MAX_QUANTITY).length),
              );
              if (error?.field === "quantity") setError(null);
            }}
            invalid={error?.field === "quantity"}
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
      ) : null}
      {error && error.field !== "destination" && error.field !== "list" ? (
        <Text style={styles.error}>{error.message}</Text>
      ) : null}
    </ScreenLayout>
  );
}

// Height of the outlined box of an input (the 56px field minus the 6px its
// floating label takes at the top); the add button matches it to form a square.
const FIELD_HEIGHT = 50;

const styles = StyleSheet.create({
  destination: {
    marginBottom: 18,
  },
  loading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  loadingText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
  },
  sectionToggle: {
    borderRadius: 8,
    marginBottom: 10,
  },
  sectionToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  sectionToggleTitle: {
    flex: 1,
    marginBottom: 0,
  },
  collapsedText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  addDestination: {
    alignSelf: "flex-start",
    marginTop: 4,
  },
  addDestinationLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: palette.muted,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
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
    flexDirection: "row",
    alignItems: "flex-start",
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
    textAlign: "center",
  },
  addButton: {
    width: FIELD_HEIGHT,
    height: FIELD_HEIGHT,
    borderRadius: 14,
    margin: 0,
    // Lines the button up with the input boxes, which start below their label.
    marginTop: 6,
  },
  footerError: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
    textAlign: "center",
    marginBottom: 10,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
    marginTop: 6,
  },
});
