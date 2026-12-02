import { createFileRoute } from "@tanstack/react-router";
import { PaymentsPage } from "@/features/manager/operations";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/pagamentos")({
  head: () => pageMeta("Pagamentos"),
  component: PaymentsPage,
});
