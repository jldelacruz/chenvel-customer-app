import { useState } from 'react';

import FormScreen from '../components/FormScreen';
import TextField from '../components/TextField';
import { useLazyGetAgentByNameQuery } from '../store/api';
import type { CustomerDetails } from '../types';

type Errors = Partial<Record<keyof CustomerDetails, string>>;

type Props = {
  /** Values to pre-fill when the user comes back to this screen. */
  initialValues?: CustomerDetails;
  /**
   * True when the screen is opened from Settings to change saved values,
   * instead of as a step of sign-up: it gets its own title and a Save button.
   */
  editing?: boolean;
  /** True while the details are being sent to the server. */
  saving?: boolean;
  onBack: () => void;
  onNext: (details: CustomerDetails) => void;
};

const EMPTY_DETAILS: CustomerDetails = {
  firstName: '',
  lastName: '',
  middleName: '',
  email: '',
  contactNumber: '',
  agentName: '',
  agentId: null,
  companyId: null,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(details: CustomerDetails): Errors {
  const errors: Errors = {};
  if (!details.firstName) errors.firstName = 'First name is required';
  if (!details.lastName) errors.lastName = 'Last name is required';
  if (details.email && !EMAIL_PATTERN.test(details.email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!details.contactNumber) {
    errors.contactNumber = 'Contact number is required';
  } else if (details.contactNumber.replace(/\D/g, '').length < 7) {
    errors.contactNumber = 'Enter a valid contact number';
  }
  if (!details.agentName) errors.agentName = 'Agent name is required';
  return errors;
}

export default function CompleteDetailsScreen({
  initialValues,
  editing = false,
  saving = false,
  onBack,
  onNext,
}: Props) {
  // Details saved before the agent fields existed do not have them.
  const [details, setDetails] = useState<CustomerDetails>({ ...EMPTY_DETAILS, ...initialValues });
  const [errors, setErrors] = useState<Errors>({});
  const [lookUpAgent, { isFetching: checkingAgent }] = useLazyGetAgentByNameQuery();

  const setField = (field: keyof CustomerDetails) => (value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleNext = async () => {
    const trimmed: CustomerDetails = {
      ...details,
      agentName: details.agentName.trim(),
      firstName: details.firstName.trim(),
      lastName: details.lastName.trim(),
      middleName: details.middleName.trim(),
      email: details.email.trim(),
      contactNumber: details.contactNumber.trim(),
    };
    const nextErrors = validate(trimmed);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // The agent must exist; its id and its company's id are kept with the
    // details so a pickup can be booked under them.
    try {
      const agent = await lookUpAgent(trimmed.agentName).unwrap();
      onNext({ ...trimmed, ...agent });
    } catch (error) {
      const notFound = (error as { status?: unknown } | null)?.status === 404;
      setErrors({
        agentName: notFound
          ? 'No agent found with this name'
          : 'Could not check the agent name. Please try again.',
      });
    }
  };

  return (
    <FormScreen
      title={editing ? 'Personal Details' : 'Complete your details'}
      subtitle={
        editing
          ? 'Update your details. Fields marked * are required.'
          : 'Tell us a little about yourself. Fields marked * are required.'
      }
      onBack={onBack}
      onNext={handleNext}
      loading={saving || checkingAgent}
      nextLabel={editing ? 'Save' : undefined}
      nextIcon={editing ? 'check' : undefined}
    >
      <TextField
        label="First Name *"
        icon="account-outline"
        placeholder="Enter your first name"
        value={details.firstName}
        onChangeText={setField('firstName')}
        errorText={errors.firstName}
        autoCapitalize="words"
        autoComplete="given-name"
      />
      <TextField
        label="Last Name *"
        icon="account-outline"
        placeholder="Enter your last name"
        value={details.lastName}
        onChangeText={setField('lastName')}
        errorText={errors.lastName}
        autoCapitalize="words"
        autoComplete="family-name"
      />
      <TextField
        label="Middle Name (optional)"
        icon="account-outline"
        placeholder="Enter your middle name"
        value={details.middleName}
        onChangeText={setField('middleName')}
        errorText={errors.middleName}
        autoCapitalize="words"
        autoComplete="additional-name"
      />
      <TextField
        label="Email (optional)"
        icon="email-outline"
        placeholder="name@example.com"
        value={details.email}
        onChangeText={setField('email')}
        errorText={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        label="Contact Number *"
        icon="phone-outline"
        placeholder="Enter your contact number"
        value={details.contactNumber}
        onChangeText={setField('contactNumber')}
        errorText={errors.contactNumber}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <TextField
        label="Agent Name *"
        icon="account-tie-outline"
        placeholder="Enter your agent's name"
        value={details.agentName}
        onChangeText={setField('agentName')}
        errorText={errors.agentName}
        autoCapitalize="words"
        autoCorrect={false}
      />
    </FormScreen>
  );
}
