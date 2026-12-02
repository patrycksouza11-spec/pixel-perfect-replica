import { createFileRoute } from "@tanstack/react-router";
import { BreakDetail } from "@/features/manager/operations";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/breaks_/$id")({
  head: ({ params }) => pageMeta(`Break #${params.id.padStart(3, "0")}`),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <BreakDetail id={id} />;
}
