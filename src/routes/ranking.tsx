import { createFileRoute } from "@tanstack/react-router";
import { CommercialPage } from "@/features/manager/commercial";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/ranking")({
  head: () => pageMeta("Ranking"),
  component: Page,
});
function Page() {
  return <CommercialPage module="ranking" />;
}
