import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/matriz")({
  beforeLoad: () => {
    throw redirect({ to: "/administracion/matriz" });
  },
  component: () => null,
});
