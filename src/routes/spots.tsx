import { createFileRoute } from "@tanstack/react-router";
import { SpotsPage } from "@/features/manager/operations";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/spots")({
  head: () => pageMeta("Spots"),
  component: SpotsPage,
});
