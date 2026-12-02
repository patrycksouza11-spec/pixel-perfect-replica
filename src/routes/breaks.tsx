import { createFileRoute } from "@tanstack/react-router";
import { BreaksPage } from "@/features/manager/operations";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/breaks")({
  head: () => pageMeta("Breaks"),
  component: BreaksPage,
});
