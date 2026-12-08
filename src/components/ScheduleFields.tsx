import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DatePickerModal, TimePickerModal, en, registerTranslation } from 'react-native-paper-dates';

import {
  formatDate,
  formatTime,
  fromIsoDate,
  startOfToday,
  toIsoDate,
  toTimeText,
} from '../utils/dateTime';
import DropdownField, { type DropdownOption } from './DropdownField';
import PickerField from './PickerField';
import TextField from './TextField';

// The pickers need their button and month names registered once.
registerTranslation('en', en);

/** What the fields below collect: a day, a time window and two box counts. */
export type ScheduleValues = {
  /** The day, as YYYY-MM-DD. */
  date: string;
  /** Start and end of the time window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes; 0 by default. */
  regularQty: number;
  halfQty: number;
};

type Options = {
  /** Used in labels and messages: "Pickup Date", "Delivery date is required", ... */
  kind: 'Pickup' | 'Delivery';
  /** Values to pre-fill. */
  initial?: Partial<ScheduleValues>;
  /** When true, the two quantities may not both be empty or zero. */
  requireBoxes?: boolean;
  /**
   * When set, the two times are chosen from these fixed lists with dropdowns
   * (and start on the given defaults) instead of with the clock picker.
   */
  timeChoices?: TimeChoices;
};

export type TimeChoices = {
  from: readonly DropdownOption[];
  to: readonly DropdownOption[];
  /** The values (24-hour HH:mm) selected when the form opens. */
  defaultFrom: string;
  defaultTo: string;
};

type Errors = Partial<Record<'date' | 'timeFrom' | 'timeTo' | 'quantity', string>>;
type OpenPicker = 'date' | 'timeFrom' | 'timeTo' | null;

const MAX_QTY_DIGITS = 3;
// Keeps digits only and drops leading zeros, so typing 2 into "0" gives "2", not "02".
const digitsOnly = (text: string) =>
  text
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_QTY_DIGITS);

function hoursAndMinutes(time: string, fallbackHours: number) {
  if (!time) return { hours: fallbackHours, minutes: 0 };
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

/**
 * State and validation for the date, time window and box quantity fields that
 * the pickup and box-order forms share. Pass the result to <ScheduleFields>.
 */
export function useScheduleForm({ kind, initial, requireBoxes = false, timeChoices }: Options) {
  const [date, setDate] = useState(initial?.date ?? '');
  const [timeFrom, setTimeFrom] = useState(initial?.timeFrom ?? timeChoices?.defaultFrom ?? '');
  const [timeTo, setTimeTo] = useState(initial?.timeTo ?? timeChoices?.defaultTo ?? '');
  // The quantities start at 0 instead of empty.
  const [regularQty, setRegularQty] = useState(String(initial?.regularQty ?? 0));
  const [halfQty, setHalfQty] = useState(String(initial?.halfQty ?? 0));
  const [errors, setErrors] = useState<Errors>({});
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);

  const clearError = (field: keyof Errors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  /** Shows any errors and returns the values, or null when something is wrong. */
  const validate = (): ScheduleValues | null => {
    const values: ScheduleValues = {
      date,
      timeFrom,
      timeTo,
      regularQty: Number(regularQty || 0),
      halfQty: Number(halfQty || 0),
    };
    const nextErrors: Errors = {};
    if (!date) {
      nextErrors.date = `${kind} date is required`;
    } else if (fromIsoDate(date) < startOfToday()) {
      nextErrors.date = `${kind} date cannot be in the past`;
    }
    if (!timeFrom) nextErrors.timeFrom = 'Start time is required';
    if (!timeTo) {
      nextErrors.timeTo = 'End time is required';
    } else if (timeFrom && timeTo <= timeFrom) {
      // Both are zero-padded 24-hour HH:mm, so comparing the text compares the times.
      nextErrors.timeTo = 'Must be after the start time';
    }
    if (requireBoxes && values.regularQty + values.halfQty === 0) {
      nextErrors.quantity = 'Enter at least one box';
    }
    setErrors(nextErrors);
    return Object.values(nextErrors).some(Boolean) ? null : values;
  };

  return {
    kind,
    timeChoices,
    date,
    setDate,
    timeFrom,
    setTimeFrom,
    timeTo,
    setTimeTo,
    regularQty,
    setRegularQty,
    halfQty,
    setHalfQty,
    errors,
    clearError,
    openPicker,
    setOpenPicker,
    validate,
  };
}

type Props = {
  form: ReturnType<typeof useScheduleForm>;
};

// The date field, the two time fields and the two quantity fields, together
// with the calendar and clock pickers they open.
export default function ScheduleFields({ form }: Props) {
  const { kind, timeChoices, date, timeFrom, timeTo, regularQty, halfQty, errors, openPicker } =
    form;
  const closePicker = () => form.setOpenPicker(null);
  // Opening one dropdown closes the other, since both share openPicker.
  const toggle = (picker: 'timeFrom' | 'timeTo') =>
    form.setOpenPicker(openPicker === picker ? null : picker);

  return (
    <>
      <PickerField
        label={`${kind} Date *`}
        icon="calendar-blank-outline"
        value={date ? formatDate(date, { weekday: true }) : ''}
        errorText={errors.date}
        onPress={() => form.setOpenPicker('date')}
      />
      {timeChoices ? (
        <View style={styles.row}>
          <DropdownField
            label="Time (from) *"
            value={timeFrom}
            onChange={(value) => {
              form.setTimeFrom(value);
              form.clearError('timeFrom');
              form.clearError('timeTo');
            }}
            options={timeChoices.from}
            open={openPicker === 'timeFrom'}
            onToggle={() => toggle('timeFrom')}
            errorText={errors.timeFrom}
            style={styles.half}
          />
          <DropdownField
            label="Time (to) *"
            value={timeTo}
            onChange={(value) => {
              form.setTimeTo(value);
              form.clearError('timeTo');
            }}
            options={timeChoices.to}
            open={openPicker === 'timeTo'}
            onToggle={() => toggle('timeTo')}
            errorText={errors.timeTo}
            style={styles.half}
          />
        </View>
      ) : (
        <View style={styles.row}>
          <PickerField
            label="Time (from) *"
            icon="clock-outline"
            value={timeFrom ? formatTime(timeFrom) : ''}
            errorText={errors.timeFrom}
            onPress={() => form.setOpenPicker('timeFrom')}
            hideChevron
            style={styles.half}
          />
          <PickerField
            label="Time (to) *"
            icon="clock-outline"
            value={timeTo ? formatTime(timeTo) : ''}
            errorText={errors.timeTo}
            onPress={() => form.setOpenPicker('timeTo')}
            hideChevron
            style={styles.half}
          />
        </View>
      )}
      <View style={styles.row}>
        <TextField
          label="Regular (Qty)"
          icon="package-variant-closed"
          placeholder="0"
          value={regularQty}
          onChangeText={(text) => {
            form.setRegularQty(digitsOnly(text));
            form.clearError('quantity');
          }}
          errorText={errors.quantity}
          keyboardType="number-pad"
          selectTextOnFocus
          containerStyle={styles.half}
        />
        <TextField
          label="Half (Qty)"
          icon="package-variant"
          placeholder="0"
          value={halfQty}
          onChangeText={(text) => {
            form.setHalfQty(digitsOnly(text));
            form.clearError('quantity');
          }}
          invalid={!!errors.quantity}
          keyboardType="number-pad"
          selectTextOnFocus
          containerStyle={styles.half}
        />
      </View>

      <DatePickerModal
        locale="en"
        mode="single"
        label={`Select ${kind.toLowerCase()} date`}
        visible={openPicker === 'date'}
        date={date ? fromIsoDate(date) : undefined}
        validRange={{ startDate: startOfToday() }}
        onDismiss={closePicker}
        onConfirm={({ date: picked }) => {
          closePicker();
          if (picked) {
            form.setDate(toIsoDate(picked));
            form.clearError('date');
          }
        }}
      />
      <TimePickerModal
        locale="en"
        label={`${kind} from`}
        visible={!timeChoices && openPicker === 'timeFrom'}
        {...hoursAndMinutes(timeFrom, 9)}
        onDismiss={closePicker}
        onConfirm={({ hours, minutes }) => {
          closePicker();
          form.setTimeFrom(toTimeText(hours, minutes));
          form.clearError('timeFrom');
        }}
      />
      <TimePickerModal
        locale="en"
        label={`${kind} until`}
        visible={!timeChoices && openPicker === 'timeTo'}
        {...hoursAndMinutes(timeTo, 17)}
        onDismiss={closePicker}
        onConfirm={({ hours, minutes }) => {
          closePicker();
          form.setTimeTo(toTimeText(hours, minutes));
          form.clearError('timeTo');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  // Aligned to the top so that an open dropdown in one column does not
  // stretch the field beside it.
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  half: {
    flex: 1,
  },
});
