import { useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';

import FormScreen from '../components/FormScreen';
import SelectField from '../components/SelectField';
import TextField from '../components/TextField';
import { useGetPhilippineCitiesQuery, useGetPhilippineStatesQuery } from '../store/api';
import { findPlace, namesOf } from '../utils/places';

export type PhilippineAddress = {
  /** Optional; empty when not given. */
  postalCode: string;
  state: string;
  /** Backend ids of the selected places; null when the value is not from a list. */
  stateId: number | null;
  city: string;
  cityId: number | null;
  streetAddress: string;
};

type Errors = Partial<Record<keyof PhilippineAddress, string>>;

type Props = {
  /** Values to pre-fill when the user comes back to this screen. */
  initialValues?: PhilippineAddress;
  onBack: () => void;
  onNext: (address: PhilippineAddress) => void;
};

const EMPTY_ADDRESS: PhilippineAddress = {
  postalCode: '',
  state: '',
  stateId: null,
  city: '',
  cityId: null,
  streetAddress: '',
};

// Philippine ZIP codes are 4 digits.
function formatPostalCode(text: string): string {
  return text.replace(/\D/g, '').slice(0, 4);
}

export default function PhilippineAddressScreen({ initialValues, onBack, onNext }: Props) {
  const [address, setAddress] = useState<PhilippineAddress>(initialValues ?? EMPTY_ADDRESS);
  const [errors, setErrors] = useState<Errors>({});

  // The city list depends on the selected state.
  const statesQuery = useGetPhilippineStatesQuery();
  const states = statesQuery.data;
  const selectedState = findPlace(states, address.state);

  const citiesQuery = useGetPhilippineCitiesQuery(selectedState?.id ?? skipToken);
  const cities = selectedState ? citiesQuery.data : undefined;
  const selectedCity = findPlace(cities, address.city);

  const statesLoading = statesQuery.isFetching;
  const citiesLoading = !!selectedState && citiesQuery.isFetching;

  const statesFailed = statesQuery.isError && !statesLoading;
  const citiesFailed = !!selectedState && citiesQuery.isError && !citiesLoading;

  const clearErrors = (...fields: (keyof PhilippineAddress)[]) =>
    setErrors((current) => {
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });

  const setField = (field: 'postalCode' | 'streetAddress') => (value: string) => {
    setAddress((current) => ({ ...current, [field]: value }));
    clearErrors(field);
  };

  // Picking a different state makes the chosen city meaningless, so it is cleared.
  const setState = (value: string) => {
    const changed = findPlace(states, value)?.id !== selectedState?.id;
    setAddress((current) => ({ ...current, state: value, ...(changed ? { city: '' } : null) }));
    clearErrors('state', ...(changed ? (['city'] as const) : []));
  };

  const setCity = (value: string) => {
    setAddress((current) => ({ ...current, city: value }));
    clearErrors('city');
  };

  const validate = (candidate: PhilippineAddress): Errors => {
    const next: Errors = {};
    if (candidate.postalCode && candidate.postalCode.length !== 4) {
      next.postalCode = 'Postal code must be 4 digits';
    }

    if (!states) {
      next.state = 'The state list has not loaded yet';
    } else if (!candidate.state) {
      next.state = 'State is required';
    } else if (candidate.stateId === null) {
      next.state = 'Select a state from the list';
    }

    // The city must come from the list whenever the list has entries; if the
    // list is empty, a typed value is accepted.
    if (!candidate.city) {
      next.city = 'City is required';
    } else if (citiesLoading) {
      next.city = 'The city list is still loading';
    } else if (cities?.length && candidate.cityId === null) {
      next.city = 'Select a city from the list';
    }

    if (!candidate.streetAddress) next.streetAddress = 'Street address is required';
    return next;
  };

  const handleNext = () => {
    // Typed values that match a list entry are saved in the list's spelling.
    const candidate: PhilippineAddress = {
      postalCode: address.postalCode.trim(),
      state: selectedState?.name ?? address.state.trim(),
      stateId: selectedState?.id ?? null,
      city: selectedCity?.name ?? address.city.trim(),
      cityId: selectedCity?.id ?? null,
      streetAddress: address.streetAddress.trim(),
    };
    const nextErrors = validate(candidate);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onNext(candidate);
    }
  };

  const loadError = (what: string) => `Could not load ${what}. Tap the refresh icon to try again.`;

  return (
    <FormScreen
      title="Philippine Address"
      subtitle="Your address in the Philippines. Fields marked * are required."
      onBack={onBack}
      onNext={handleNext}
      nextLabel="Finish"
      nextIcon="check"
    >
      <TextField
        label="Postal Code (optional)"
        icon="mailbox-outline"
        placeholder="1000"
        value={address.postalCode}
        onChangeText={(text) => setField('postalCode')(formatPostalCode(text))}
        errorText={errors.postalCode}
        keyboardType="number-pad"
        autoComplete="postal-code"
      />
      <SelectField
        label="State *"
        icon="map-outline"
        placeholder="Type or select a state"
        value={address.state}
        onChange={setState}
        options={namesOf(states)}
        loading={statesLoading}
        onRetry={statesFailed ? statesQuery.refetch : undefined}
        errorText={statesFailed ? loadError('states') : errors.state}
      />
      <SelectField
        label="City *"
        icon="city-variant-outline"
        placeholder={selectedState ? 'Type or select a city' : 'Select a state first'}
        value={address.city}
        onChange={setCity}
        options={namesOf(cities)}
        loading={citiesLoading}
        onRetry={citiesFailed ? citiesQuery.refetch : undefined}
        errorText={citiesFailed ? loadError('cities') : errors.city}
      />
      <TextField
        label="Street Address *"
        icon="home-outline"
        placeholder="House number, street, subdivision"
        value={address.streetAddress}
        onChangeText={setField('streetAddress')}
        errorText={errors.streetAddress}
        multiline
        numberOfLines={3}
        autoComplete="street-address"
      />
    </FormScreen>
  );
}
