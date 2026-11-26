import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/fuentes")({
  beforeLoad: () => {
    throw redirect({ to: "/administracion/fuentes" });
  },
  component: () => null,
});
