import { useState } from 'react';

import FormScreen from '../components/FormScreen';
import TextField from '../components/TextField';
import { useLazyGetAgentByNameQuery } from '../store/api';
import type { AgentInfo } from '../types';

type Props = {
  /** The name to pre-fill when the user comes back to this screen. */
  initialName?: string;
  onBack: () => void;
  /** Called once the typed name has been found on the backend. */
  onContinue: (agent: AgentInfo) => void;
};

// First step after logging in: the user names the company (agent) they send
// their packages through. The name must match one the backend knows; its id
// and its company's id are then kept with the user's details.
export default function CompanyScreen({ initialName = '', onBack, onContinue }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string>();
  const [lookUpAgent, { isFetching }] = useLazyGetAgentByNameQuery();

  const handleContinue = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Company name is required');
      return;
    }
    try {
      const ids = await lookUpAgent(trimmed).unwrap();
      onContinue({ agentName: trimmed, ...ids });
    } catch (lookupError) {
      const notFound = (lookupError as { status?: unknown } | null)?.status === 404;
      setError(
        notFound
          ? 'No company found with this name'
          : 'Could not check the company name. Please try again.',
      );
    }
  };

  return (
    <FormScreen
      title="Enter company name"
      subtitle="The company you send your packages through."
      onBack={onBack}
      onNext={handleContinue}
      nextLabel="Continue"
      loading={isFetching}
    >
      <TextField
        label="Company Name *"
        icon="domain"
        placeholder="Enter the company name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError(undefined);
        }}
        errorText={error}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={handleContinue}
      />
    </FormScreen>
  );
}
