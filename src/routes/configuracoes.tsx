import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/manager/commercial";
import { pageMeta } from "@/services/demo-service";
export const Route = createFileRoute("/configuracoes")({
  head: () => pageMeta("Configurações"),
  component: SettingsPage,
});
