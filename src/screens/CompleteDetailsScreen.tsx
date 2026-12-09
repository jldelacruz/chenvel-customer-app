import { useState } from 'react';

import FormScreen from '../components/FormScreen';
import TextField from '../components/TextField';
import type { CustomerDetails } from '../types';

type Errors = Partial<Record<keyof CustomerDetails, string>>;

type Props = {
  /**
   * Values to pre-fill. They also carry the company (agent) chosen on the
   * company screen, which this form does not show but passes on unchanged.
   */
  initialValues?: Partial<CustomerDetails>;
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
  return errors;
}

export default function CompleteDetailsScreen({
  initialValues,
  editing = false,
  saving = false,
  onBack,
  onNext,
}: Props) {
  const [details, setDetails] = useState<CustomerDetails>({ ...EMPTY_DETAILS, ...initialValues });
  const [errors, setErrors] = useState<Errors>({});

  const setField = (field: keyof CustomerDetails) => (value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleNext = () => {
    const trimmed: CustomerDetails = {
      ...details,
      firstName: details.firstName.trim(),
      lastName: details.lastName.trim(),
      middleName: details.middleName.trim(),
      email: details.email.trim(),
      contactNumber: details.contactNumber.trim(),
    };
    const nextErrors = validate(trimmed);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onNext(trimmed);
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
      loading={saving}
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
    </FormScreen>
  );
}
