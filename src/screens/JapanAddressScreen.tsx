import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ActivityIndicator, Button, TextInput } from 'react-native-paper';
import { skipToken } from '@reduxjs/toolkit/query';

import FormScreen from '../components/FormScreen';
import SelectField from '../components/SelectField';
import TextField from '../components/TextField';
import { JAPAN_COUNTRY_ID } from '../config';
import {
  useGetCitiesQuery,
  useGetStatesQuery,
  useGetTownsQuery,
  useLazyGetCitiesQuery,
  useLazyGetStatesQuery,
  useLazyGetTownByPostalCodeQuery,
} from '../store/api';
import { palette } from '../theme';
import type { JapanAddress, PostalTown } from '../types';
import { findPlace, namesOf } from '../utils/places';

type Errors = Partial<Record<keyof JapanAddress, string>>;

type Props = {
  /** Values to pre-fill when the user comes back to this screen. */
  initialValues?: JapanAddress;
  /**
   * True when the screen is opened from Settings to change saved values,
   * instead of as a step of sign-up: it gets its own title and a Save button.
   */
  editing?: boolean;
  /** True while the address is being sent to the server. */
  saving?: boolean;
  onBack: () => void;
  onNext: (address: JapanAddress) => void;
  /** When set, the form shows a button that removes this saved address. */
  onRemove?: () => void;
};

const EMPTY_ADDRESS: JapanAddress = {
  postalCode: '',
  prefecture: '',
  prefectureId: null,
  city: '',
  cityId: null,
  town: '',
  townId: null,
  streetAddress: '',
  apartment: '',
};

// Japanese postal codes are 7 digits, written as 123-4567.
function formatPostalCode(text: string): string {
  const digits = text.replace(/\D/g, '');
  const trimmed = digits.slice(0, 7);
  return trimmed.length > 3 ? `${trimmed.slice(0, 3)}-${trimmed.slice(3)}` : trimmed;
}

export default function JapanAddressScreen({
  initialValues,
  editing = false,
  saving = false,
  onBack,
  onNext,
  onRemove,
}: Props) {
  const [address, setAddress] = useState<JapanAddress>(initialValues ?? EMPTY_ADDRESS);
  const [errors, setErrors] = useState<Errors>({});

  // Each list depends on the selection above it: prefecture -> cities -> towns.
  const prefecturesQuery = useGetStatesQuery(JAPAN_COUNTRY_ID);
  const prefectures = prefecturesQuery.data;
  const selectedPrefecture = findPlace(prefectures, address.prefecture);

  const citiesQuery = useGetCitiesQuery(selectedPrefecture?.id ?? skipToken);
  const cities = selectedPrefecture ? citiesQuery.data : undefined;
  const selectedCity = findPlace(cities, address.city);

  const townsQuery = useGetTownsQuery(selectedCity?.id ?? skipToken);
  const towns = selectedCity ? townsQuery.data : undefined;
  const selectedTown = findPlace(towns, address.town);

  const prefecturesLoading = prefecturesQuery.isFetching;
  const citiesLoading = !!selectedPrefecture && citiesQuery.isFetching;
  const townsLoading = !!selectedCity && townsQuery.isFetching;

  const prefecturesFailed = prefecturesQuery.isError && !prefecturesLoading;
  const citiesFailed = !!selectedPrefecture && citiesQuery.isError && !citiesLoading;
  const townsFailed = !!selectedCity && townsQuery.isError && !townsLoading;

  // Postal code lookup: as soon as the 7th digit is typed, the matching
  // prefecture, city and town are filled in.
  const [lookUpPostalCode] = useLazyGetTownByPostalCodeQuery();
  const [fetchPrefectures] = useLazyGetStatesQuery();
  const [fetchCities] = useLazyGetCitiesQuery();
  const [postalStatus, setPostalStatus] = useState<'idle' | 'loading' | 'notFound' | 'failed'>(
    'idle',
  );
  // The code most recently looked up, so retyping the same code does not
  // overwrite what the user has since edited.
  const lastLookedUp = useRef(initialValues?.postalCode.replace(/\D/g, '') ?? '');
  // The digits currently in the field, readable from inside the async lookup
  // so a stale answer can be ignored.
  const latestPostalDigits = useRef('');
  useEffect(() => {
    latestPostalDigits.current = address.postalCode.replace(/\D/g, '');
  }, [address.postalCode]);
  // The exact town the lookup returned. Towns in one city can share a name,
  // so this keeps the right id when the name alone would be ambiguous.
  const [postalTown, setPostalTown] = useState<PostalTown | null>(null);

  const lookUpAddress = async (digits: string) => {
    if (digits.length !== 7 || digits === lastLookedUp.current) return;
    lastLookedUp.current = digits;
    setPostalStatus('loading');
    try {
      const found = await lookUpPostalCode(digits, true).unwrap();
      if (latestPostalDigits.current !== digits) return; // the code changed meanwhile
      if (!found) {
        setPostalStatus('notFound');
        return;
      }
      const [prefectureList, cityList] = await Promise.all([
        fetchPrefectures(JAPAN_COUNTRY_ID, true).unwrap(),
        fetchCities(found.stateId, true).unwrap(),
      ]);
      if (latestPostalDigits.current !== digits) return;
      const prefecture = prefectureList.find((place) => place.id === found.stateId);
      const city = cityList.find((place) => place.id === found.cityId);
      if (!prefecture) {
        setPostalStatus('notFound');
        return;
      }
      setPostalTown(found);
      setAddress((current) => ({
        ...current,
        prefecture: prefecture.name,
        city: city?.name ?? '',
        town: city ? found.name : '',
      }));
      clearErrors('prefecture', 'city', 'town');
      setPostalStatus('idle');
    } catch {
      if (latestPostalDigits.current !== digits) return;
      lastLookedUp.current = ''; // allow another try
      setPostalStatus('failed');
    }
  };

  const forgetPostalLookup = () => {
    lastLookedUp.current = '';
    setPostalTown(null);
    setPostalStatus('idle');
  };

  const clearErrors = (...fields: (keyof JapanAddress)[]) =>
    setErrors((current) => {
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });

  const setStreetAddress = (value: string) => {
    setAddress((current) => ({ ...current, streetAddress: value }));
    clearErrors('streetAddress');
  };

  const setApartment = (value: string) => {
    setAddress((current) => ({ ...current, apartment: value }));
  };

  const handlePostalCodeChange = (text: string) => {
    const postalCode = formatPostalCode(text);
    const digits = postalCode.replace('-', '');
    latestPostalDigits.current = digits;
    setAddress((current) => ({ ...current, postalCode }));
    clearErrors('postalCode');
    setPostalStatus('idle');
    void lookUpAddress(digits);
  };

  // Picking a different prefecture makes the chosen city and town meaningless,
  // so they are cleared; the same goes for the town when the city changes.
  const setPrefecture = (value: string) => {
    const changed = findPlace(prefectures, value)?.id !== selectedPrefecture?.id;
    setAddress((current) => ({
      ...current,
      prefecture: value,
      ...(changed ? { city: '', town: '', postalCode: '' } : null),
    }));
    clearErrors('prefecture', ...(changed ? (['city', 'town', 'postalCode'] as const) : []));
    if (changed) forgetPostalLookup();
  };

  const setCity = (value: string) => {
    const changed = findPlace(cities, value)?.id !== selectedCity?.id;
    setAddress((current) => ({
      ...current,
      city: value,
      ...(changed ? { town: '', postalCode: '' } : null),
    }));
    clearErrors('city', ...(changed ? (['town', 'postalCode'] as const) : []));
    if (changed) forgetPostalLookup();
  };

  // The postal code follows the town: selecting a town fills in its code, and
  // an empty town empties the code. While the user is still typing a name that
  // is not in the list yet, the code is left alone.
  const setTown = (value: string) => {
    const picked = findPlace(towns, value);
    if (!value.trim()) {
      setAddress((current) => ({ ...current, town: value, postalCode: '' }));
      clearErrors('town', 'postalCode');
      forgetPostalLookup();
    } else if (picked?.postalCode) {
      const digits = picked.postalCode.replace(/\D/g, '');
      setAddress((current) => ({ ...current, town: value, postalCode: formatPostalCode(digits) }));
      clearErrors('town', 'postalCode');
      // The code now comes from the town, so it must not be looked up again
      // and overwrite the selection.
      lastLookedUp.current = digits;
      setPostalTown(null);
      setPostalStatus('idle');
    } else {
      setAddress((current) => ({ ...current, town: value }));
      clearErrors('town');
    }
  };

  const validate = (candidate: JapanAddress): Errors => {
    const next: Errors = {};
    const postalDigits = candidate.postalCode.replace(/\D/g, '');
    if (!postalDigits) {
      next.postalCode = 'Postal code is required';
    } else if (postalDigits.length !== 7) {
      next.postalCode = 'Postal code must be 7 digits';
    }

    if (!prefectures) {
      next.prefecture = 'The prefecture list has not loaded yet';
    } else if (!candidate.prefecture) {
      next.prefecture = 'Prefecture is required';
    } else if (candidate.prefectureId === null) {
      next.prefecture = 'Select a prefecture from the list';
    }

    // City and town must come from their list whenever that list has entries;
    // if a list is empty, a typed value is accepted.
    if (!candidate.city) {
      next.city = 'City is required';
    } else if (citiesLoading) {
      next.city = 'The city list is still loading';
    } else if (cities?.length && candidate.cityId === null) {
      next.city = 'Select a city from the list';
    }

    if (!candidate.town) {
      next.town = 'Town is required';
    } else if (townsLoading) {
      next.town = 'The town list is still loading';
    } else if (towns?.length && candidate.townId === null) {
      next.town = 'Select a town from the list';
    }

    if (!candidate.streetAddress) next.streetAddress = 'Street address is required';
    return next;
  };

  const handleNext = () => {
    // Prefer the town from the postal lookup while it still matches what is on screen.
    const usePostalTown =
      !!postalTown &&
      !!selectedTown &&
      postalTown.cityId === selectedCity?.id &&
      postalTown.name.toUpperCase() === selectedTown.name.toUpperCase();
    // Typed values that match a list entry are saved in the list's spelling.
    const candidate: JapanAddress = {
      postalCode: address.postalCode.trim(),
      prefecture: selectedPrefecture?.name ?? address.prefecture.trim(),
      prefectureId: selectedPrefecture?.id ?? null,
      city: selectedCity?.name ?? address.city.trim(),
      cityId: selectedCity?.id ?? null,
      town: selectedTown?.name ?? address.town.trim(),
      townId: (usePostalTown ? postalTown?.id : selectedTown?.id) ?? null,
      streetAddress: address.streetAddress.trim(),
      apartment: (address.apartment ?? '').trim(),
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
      title="Japan Address"
      subtitle={
        editing
          ? `${initialValues ? 'Update your' : 'Add an'} address in Japan. Fields marked * are required.`
          : 'Where do you live? Fields marked * are required.'
      }
      onBack={onBack}
      onNext={handleNext}
      loading={saving}
      nextLabel={editing ? 'Save' : undefined}
      nextIcon={editing ? 'check' : undefined}
    >
      <TextField
        label="Postal Code *"
        icon="mailbox-outline"
        placeholder="123-4567"
        value={address.postalCode}
        onChangeText={handlePostalCodeChange}
        errorText={errors.postalCode}
        helperText={
          postalStatus === 'notFound'
            ? 'No address found for this postal code. Please fill in the fields below.'
            : postalStatus === 'failed'
              ? 'Could not look up this postal code. Please fill in the fields below.'
              : undefined
        }
        right={
          postalStatus === 'loading' ? (
            <TextInput.Icon
              icon={() => <ActivityIndicator size={18} color={palette.primary} />}
              forceTextInputFocus={false}
              tabIndex={-1}
              accessibilityLabel="Looking up postal code"
            />
          ) : undefined
        }
        keyboardType="number-pad"
        autoComplete="postal-code"
      />
      <SelectField
        label="Prefecture *"
        icon="map-outline"
        placeholder="Type or select a prefecture"
        value={address.prefecture}
        onChange={setPrefecture}
        options={namesOf(prefectures)}
        loading={prefecturesLoading}
        onRetry={prefecturesFailed ? prefecturesQuery.refetch : undefined}
        errorText={prefecturesFailed ? loadError('prefectures') : errors.prefecture}
      />
      <SelectField
        label="City *"
        icon="city-variant-outline"
        placeholder={selectedPrefecture ? 'Type or select a city' : 'Select a prefecture first'}
        value={address.city}
        onChange={setCity}
        options={namesOf(cities)}
        loading={citiesLoading}
        onRetry={citiesFailed ? citiesQuery.refetch : undefined}
        errorText={citiesFailed ? loadError('cities') : errors.city}
      />
      <SelectField
        label="Town *"
        icon="map-marker-outline"
        placeholder={selectedCity ? 'Type or select a town' : 'Select a city first'}
        value={address.town}
        onChange={setTown}
        options={namesOf(towns)}
        loading={townsLoading}
        onRetry={townsFailed ? townsQuery.refetch : undefined}
        errorText={townsFailed ? loadError('towns') : errors.town}
      />
      <TextField
        label="Street Address *"
        icon="home-outline"
        placeholder="Block and lot number"
        value={address.streetAddress}
        onChangeText={setStreetAddress}
        errorText={errors.streetAddress}
        multiline
        numberOfLines={3}
        autoComplete="street-address"
      />
      <TextField
        label="Apartment (optional)"
        icon="office-building-outline"
        placeholder="Building name, floor, room number"
        value={address.apartment ?? ''}
        onChangeText={setApartment}
        multiline
        numberOfLines={3}
      />
      {onRemove ? (
        <Button
          mode="text"
          icon="trash-can-outline"
          textColor={palette.error}
          onPress={onRemove}
          style={styles.remove}
        >
          Remove this address
        </Button>
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  remove: {
    alignSelf: 'flex-start',
  },
});
