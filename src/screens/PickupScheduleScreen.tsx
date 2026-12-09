import { useState } from "react";

import FormScreen from "../components/FormScreen";
import ScheduleFields, { useScheduleForm } from "../components/ScheduleFields";
import TextField from "../components/TextField";
import type { PickupSchedule } from "../types";

type Props = {
	/** Values to pre-fill when the user comes back to this screen. */
	initialValues?: PickupSchedule;
	/** True while the pickup is being sent to the server. */
	saving?: boolean;
	onBack: () => void;
	onNext: (schedule: PickupSchedule) => void;
};

export default function PickupScheduleScreen({
	initialValues,
	saving = false,
	onBack,
	onNext,
}: Props) {
	// At least one box is required: the next screens ask for the items of
	// each box, so a pickup with no boxes would have nothing to list.
	const form = useScheduleForm({
		kind: "Pickup",
		initial: initialValues,
		requireBoxes: true,
	});
	const [note, setNote] = useState(initialValues?.note ?? "");

	const handleNext = () => {
		const values = form.validate();
		if (values) onNext({ ...values, note: note.trim() });
	};

	return (
		<FormScreen
			title="Schedule a Pickup"
			subtitle="When should we pick up your package? Fields marked * are required."
			onBack={onBack}
			onNext={handleNext}
			loading={saving}
		>
			<ScheduleFields form={form} />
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
