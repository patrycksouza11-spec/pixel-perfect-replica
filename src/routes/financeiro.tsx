import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "@/features/manager/operations";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/financeiro")({
  head: () => pageMeta("Financeiro"),
  component: FinancePage,
});
