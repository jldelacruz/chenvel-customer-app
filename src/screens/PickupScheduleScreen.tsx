import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DatePickerModal, TimePickerModal, en, registerTranslation } from 'react-native-paper-dates';

import FormScreen from '../components/FormScreen';
import PickerField from '../components/PickerField';
import TextField from '../components/TextField';

registerTranslation('en', en);

export type PickupSchedule = {
  /** The pickup day, as YYYY-MM-DD. */
  date: string;
  /** Start and end of the pickup window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes; 0 when left empty. */
  regularQty: number;
  halfQty: number;
  note: string;
};

type Errors = Partial<Record<'date' | 'timeFrom' | 'timeTo', string>>;

type Props = {
  /** Values to pre-fill when the user comes back to this screen. */
  initialValues?: PickupSchedule;
  onBack: () => void;
  onNext: (schedule: PickupSchedule) => void;
};

type OpenPicker = 'date' | 'timeFrom' | 'timeTo' | null;

const MAX_QTY_DIGITS = 3;

const pad = (value: number) => String(value).padStart(2, '0');

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** "2026-12-05" -> "Sat, Dec 5, 2026". */
function formatDate(isoDate: string): string {
  return fromIsoDate(isoDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "14:30" -> "2:30 PM". */
function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours < 12 ? 'AM' : 'PM';
  return `${hours % 12 === 0 ? 12 : hours % 12}:${pad(minutes)} ${period}`;
}

function hoursAndMinutes(time: string, fallbackHours: number) {
  if (!time) return { hours: fallbackHours, minutes: 0 };
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

const digitsOnly = (text: string) => text.replace(/\D/g, '').slice(0, MAX_QTY_DIGITS);

export default function PickupScheduleScreen({ initialValues, onBack, onNext }: Props) {
  const [date, setDate] = useState(initialValues?.date ?? '');
  const [timeFrom, setTimeFrom] = useState(initialValues?.timeFrom ?? '');
  const [timeTo, setTimeTo] = useState(initialValues?.timeTo ?? '');
  const [regularQty, setRegularQty] = useState(
    initialValues?.regularQty ? String(initialValues.regularQty) : '',
  );
  const [halfQty, setHalfQty] = useState(
    initialValues?.halfQty ? String(initialValues.halfQty) : '',
  );
  const [note, setNote] = useState(initialValues?.note ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);

  const clearError = (field: keyof Errors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  const handleNext = () => {
    const nextErrors: Errors = {};
    if (!date) {
      nextErrors.date = 'Pickup date is required';
    } else if (fromIsoDate(date) < startOfToday()) {
      nextErrors.date = 'Pickup date cannot be in the past';
    }
    if (!timeFrom) nextErrors.timeFrom = 'Start time is required';
    if (!timeTo) {
      nextErrors.timeTo = 'End time is required';
    } else if (timeFrom && timeTo <= timeFrom) {
      // Both are zero-padded 24-hour HH:mm, so comparing the text compares the times.
      nextErrors.timeTo = 'Must be after the start time';
    }
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    onNext({
      date,
      timeFrom,
      timeTo,
      regularQty: Number(regularQty || 0),
      halfQty: Number(halfQty || 0),
      note: note.trim(),
    });
  };

  const closePicker = () => setOpenPicker(null);

  return (
    <>
      <FormScreen
        title="Schedule a Pickup"
        subtitle="When should we pick up your package? Fields marked * are required."
        onBack={onBack}
        onNext={handleNext}
      >
        <PickerField
          label="Pickup Date *"
          icon="calendar-blank-outline"
          value={date ? formatDate(date) : ''}
          errorText={errors.date}
          onPress={() => setOpenPicker('date')}
        />
        <View style={styles.row}>
          <PickerField
            label="Time (from) *"
            icon="clock-outline"
            value={timeFrom ? formatTime(timeFrom) : ''}
            errorText={errors.timeFrom}
            onPress={() => setOpenPicker('timeFrom')}
            hideChevron
            style={styles.half}
          />
          <PickerField
            label="Time (to) *"
            icon="clock-outline"
            value={timeTo ? formatTime(timeTo) : ''}
            errorText={errors.timeTo}
            onPress={() => setOpenPicker('timeTo')}
            hideChevron
            style={styles.half}
          />
        </View>
        <View style={styles.row}>
          <TextField
            label="Regular (Qty)"
            icon="package-variant-closed"
            placeholder="0"
            value={regularQty}
            onChangeText={(text) => setRegularQty(digitsOnly(text))}
            keyboardType="number-pad"
            containerStyle={styles.half}
          />
          <TextField
            label="Half (Qty)"
            icon="package-variant"
            placeholder="0"
            value={halfQty}
            onChangeText={(text) => setHalfQty(digitsOnly(text))}
            keyboardType="number-pad"
            containerStyle={styles.half}
          />
        </View>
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

      <DatePickerModal
        locale="en"
        mode="single"
        label="Select pickup date"
        visible={openPicker === 'date'}
        date={date ? fromIsoDate(date) : undefined}
        validRange={{ startDate: startOfToday() }}
        onDismiss={closePicker}
        onConfirm={({ date: picked }) => {
          closePicker();
          if (picked) {
            setDate(toIsoDate(picked));
            clearError('date');
          }
        }}
      />
      <TimePickerModal
        locale="en"
        label="Pickup from"
        visible={openPicker === 'timeFrom'}
        {...hoursAndMinutes(timeFrom, 9)}
        onDismiss={closePicker}
        onConfirm={({ hours, minutes }) => {
          closePicker();
          setTimeFrom(`${pad(hours)}:${pad(minutes)}`);
          clearError('timeFrom');
        }}
      />
      <TimePickerModal
        locale="en"
        label="Pickup until"
        visible={openPicker === 'timeTo'}
        {...hoursAndMinutes(timeTo, 17)}
        onDismiss={closePicker}
        onConfirm={({ hours, minutes }) => {
          closePicker();
          setTimeTo(`${pad(hours)}:${pad(minutes)}`);
          clearError('timeTo');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
});
