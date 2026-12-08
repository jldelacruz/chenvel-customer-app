import { useState } from 'react';

import FormScreen from '../components/FormScreen';
import ScheduleFields, { useScheduleForm, type TimeChoices } from '../components/ScheduleFields';
import SwitchField from '../components/SwitchField';
import TextField from '../components/TextField';
import type { EmptyBoxOrder } from '../types';

// The delivery windows the user can choose from. Values are 24-hour HH:mm.
const DELIVERY_TIMES: TimeChoices = {
  from: [
    { value: '08:00', label: '08:00 am' },
    { value: '12:00', label: '12:00 nn' },
    { value: '14:00', label: '02:00 pm' },
    { value: '16:00', label: '04:00 pm' },
    { value: '18:00', label: '06:00 pm' },
    { value: '19:00', label: '07:00 pm' },
  ],
  to: [
    { value: '08:00', label: '08:00 am' },
    { value: '12:00', label: '12:00 nn' },
    { value: '14:00', label: '02:00 pm' },
    { value: '16:00', label: '04:00 pm' },
    { value: '18:00', label: '06:00 pm' },
    { value: '20:00', label: '08:00 pm' },
    { value: '21:00', label: '09:00 pm' },
  ],
  defaultFrom: '08:00',
  defaultTo: '21:00',
};

type Props = {
  onBack: () => void;
  onSubmit: (order: EmptyBoxOrder) => void;
};

export default function EmptyBoxOrderScreen({ onBack, onSubmit }: Props) {
  const form = useScheduleForm({
    kind: 'Delivery',
    requireBoxes: true,
    timeChoices: DELIVERY_TIMES,
  });
  const [cod, setCod] = useState(false);
  const [genkan, setGenkan] = useState(false);
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    const values = form.validate();
    if (!values) return;
    onSubmit({
      deliveryDate: values.date,
      timeFrom: values.timeFrom,
      timeTo: values.timeTo,
      regularQty: values.regularQty,
      halfQty: values.halfQty,
      cod,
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
      <SwitchField label="COD (cash on delivery)" icon="cash" value={cod} onValueChange={setCod} />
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
