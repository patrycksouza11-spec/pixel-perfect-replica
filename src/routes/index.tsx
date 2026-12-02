import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/manager/dashboard";
import { pageMeta } from "@/services/demo-service";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => pageMeta("Visão geral"),
  component: Dashboard,
});
