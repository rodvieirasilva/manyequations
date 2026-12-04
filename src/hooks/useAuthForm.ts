import { useState, type FormEvent } from 'react';

export function useAuthForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const runAction = async (action: () => Promise<void>, fallbackMessage: string) => {
    setError('');
    setSubmitting(true);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallbackMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (action: () => Promise<void>, fallbackMessage: string) => (e: FormEvent) => {
    e.preventDefault();
    void runAction(action, fallbackMessage);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    submitting,
    error,
    runAction,
    handleSubmit,
  };
}
