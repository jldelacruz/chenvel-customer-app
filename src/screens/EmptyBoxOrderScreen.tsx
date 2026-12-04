import { useState } from 'react';

import FormScreen from '../components/FormScreen';
import ScheduleFields, { useScheduleForm } from '../components/ScheduleFields';
import SwitchField from '../components/SwitchField';
import TextField from '../components/TextField';
import type { EmptyBoxOrder } from '../types';

type Props = {
  onBack: () => void;
  onSubmit: (order: EmptyBoxOrder) => void;
};

export default function EmptyBoxOrderScreen({ onBack, onSubmit }: Props) {
  const form = useScheduleForm({ kind: 'Delivery', requireBoxes: true });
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
