import { createFileRoute } from "@tanstack/react-router";
import { CommercialPage } from "@/features/manager/commercial";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/beneficios")({
  head: () => pageMeta("Benefícios"),
  component: Page,
});
function Page() {
  return <CommercialPage module="beneficios" />;
}
