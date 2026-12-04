import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/equation/$equationId')({
  component: function LegacyEquationRedirect() {
    const { equationId } = Route.useParams();
    return (
      <Navigate
        to="/equations/$equationId"
        params={{ equationId: equationId.split('#')[0] }}
        search={(prev) => prev}
        replace
      />
    );
  },
});
