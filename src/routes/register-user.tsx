import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/register-user')({
  component: () => <Navigate to="/auth/sign-up" replace />,
});
