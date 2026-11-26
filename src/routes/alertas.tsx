import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/alertas")({
  beforeLoad: () => {
    throw redirect({ to: "/riesgos" });
  },
  component: () => null,
});
