import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/verify-email-address')({
  component: () => <Navigate to="/auth/verify-email" replace />,
});
