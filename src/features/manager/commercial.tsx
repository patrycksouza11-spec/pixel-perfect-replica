import { useState, type FormEvent } from "react";
import {
  Users,
  Trophy,
  Gift,
  Truck,
  Search,
  Plus,
  Pencil,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useDemo } from "./store";
import { Heading, Panel, Metric, Badge, Field } from "./shared";
import {
  customers,
  money,
  commercialValue,
  outstanding,
  round,
} from "@/services/demo-service";
export function CommercialPage({
  module,
}: {
  module: "clientes" | "ranking" | "beneficios" | "envios";
}) {
  const { spots, extraCustomers: extra, shipments, tracking, benefits, addCustomer, updateShipment, toggleBenefit } = useDemo();
  const [search, setSearch] = useState("");
  const [newCustomer, setNewCustomer] = useState(false);
  const [shipment, setShipment] = useState<string | null>(null);
  const people = Array.from(
    new Set([...customers, ...spots.map((s) => s.customer).filter(Boolean), ...extra]),
  );
  const rows = people
    .map((name) => ({
      name,
      spots: spots.filter((s) => s.customer === name).length,
      total: round(
        spots.filter((s) => s.customer === name).reduce((sum, s) => sum + commercialValue(s), 0),
      ),
      pending: round(
        spots.filter((s) => s.customer === name).reduce((sum, s) => sum + outstanding(s), 0),
      ),
    }))
    .sort((a, b) => b.total - a.total)
    .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));
  const titles = {
    clientes: "Clientes",
    ranking: "Ranking",
    beneficios: "Benefícios",
    envios: "Envios",
  };
  const subtitles = {
    clientes: "Os colecionadores que fazem parte da sua operação.",
    ranking: "Quem está liderando a coleção? Acompanhe a participação.",
    beneficios: "Reconhecimento para quem coleciona com a CARIOCARDS.",
    envios: "Do break à coleção. Acompanhe a entrega dos cards.",
  };
  const Icon = { clientes: Users, ranking: Trophy, beneficios: Gift, envios: Truck }[module];
  return (
    <>
      <Heading title={titles[module]} subtitle={subtitles[module]}>
        {module === "clientes" && (
          <Button size="sm" onClick={() => setNewCustomer(true)}>
            <Plus /> Novo cliente
          </Button>
        )}
      </Heading>
      <div className="kpi-grid mb-6">
        <Metric
          title={module === "envios" ? "Destinatários" : "Colecionadores"}
          value={String(people.length)}
          detail="Clientes de demonstração"
          icon={Icon}
        />
        <Metric
          title="Spots reservados"
          value={String(spots.filter((s) => commercialValue(s) > 0).length)}
          detail="Participação nos breaks"
          icon={Users}
        />
        <Metric
          title={module === "beneficios" ? "Benefícios elegíveis" : "Receita reservada"}
          value={
            module === "beneficios"
              ? String(rows.filter((r) => r.total >= 1000).length)
              : money(spots.reduce((sum, s) => sum + commercialValue(s), 0))
          }
          detail={
            module === "beneficios"
              ? "Colecionadores com R$ 1.000 em reservas"
              : "Reservas comerciais"
          }
          icon={Trophy}
          tone="text-primary"
        />
        <Metric
          title={module === "envios" ? "Entregas concluídas" : "Participação média"}
          value={
            module === "envios"
              ? String(Object.values(shipments).filter((s) => s === "Entregue").length)
              : `${(spots.filter((s) => commercialValue(s) > 0).length / Math.max(1, people.length)).toFixed(1).replace(".", ",")} spots`
          }
          detail={module === "envios" ? "Registros desta sessão" : "Por colecionador"}
          icon={Truck}
        />
      </div>
      <div className="filters">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-muted-foreground" size={13} />
          <input
            className="control pl-8"
            placeholder="Buscar colecionador..."
            aria-label="Buscar colecionador"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="small-label">Somente dados fictícios · {rows.length} registros</span>
      </div>
      <Panel
        title={
          module === "ranking"
            ? "Ranking de colecionadores"
            : module === "envios"
              ? "Controle de envios"
              : module === "beneficios"
                ? "Benefícios dos colecionadores"
                : "Base de clientes"
        }
        subtitle={
          module === "beneficios"
            ? "Programa de demonstração · sem transações de cashback"
            : module === "ranking"
              ? "Classificação por valor de reservas comerciais"
              : "Dados de demonstração, sem informações privadas"
        }
      >
        <div className="data-table-wrap mt-4">
          <table className="data-table">
            <thead>
              <tr>
                {module === "ranking" && <th>POSIÇÃO</th>}
                <th>COLECIONADOR</th>
                <th>SPOTS</th>
                <th>RESERVAS</th>
                {module === "clientes" && (
                  <>
                    <th>A RECEBER</th>
                    <th>STATUS</th>
                  </>
                )}
                {module === "envios" && (
                  <>
                    <th>STATUS DO ENVIO</th>
                    <th>RASTREAMENTO</th>
                    <th />
                  </>
                )}
                {module === "beneficios" && (
                  <>
                    <th>NÍVEL</th>
                    <th>BENEFÍCIO</th>
                    <th />
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.name}>
                  {module === "ranking" && (
                    <td>
                      <span
                        className={i < 3 ? "text-primary font-semibold" : "text-muted-foreground"}
                      >
                        {i === 0 ? "🏆 " : ""}
                        {i + 1}º
                      </span>
                    </td>
                  )}
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="avatar">{r.name.slice(0, 2).toUpperCase()}</span>
                      <strong className="font-medium">{r.name}</strong>
                    </div>
                  </td>
                  <td>{r.spots}</td>
                  <td>{money(r.total)}</td>
                  {module === "clientes" && (
                    <>
                      <td className="text-warning">{money(r.pending)}</td>
                      <td>
                        <Badge>{r.spots ? "Reservado" : "Disponível"}</Badge>
                      </td>
                    </>
                  )}
                  {module === "envios" && (
                    <>
                      <td>
                        <Badge>{shipments[r.name] ?? "Em preparação"}</Badge>
                      </td>
                      <td>{tracking[r.name] || "—"}</td>
                      <td>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Editar envio"
                          aria-label={`Editar envio de ${r.name}`}
                          onClick={() => setShipment(r.name)}
                        >
                          <Pencil />
                        </Button>
                      </td>
                    </>
                  )}
                  {module === "beneficios" && (
                    <>
                      <td>{r.total >= 1000 ? "Colecionador Gold" : "Colecionador"}</td>
                      <td>{r.total >= 1000 ? "Prioridade nas listas" : "—"}</td>
                      <td>
                        {r.total >= 1000 && (
                          <Button
                            size="sm"
                            variant={benefits[r.name] ? "secondary" : "outline"}
                            onClick={() => {
                              toggleBenefit(r.name);
                              toast.success("Benefício atualizado na demonstração");
                            }}
                          >
                            {benefits[r.name] ? "Ativo" : "Ativar"}
                          </Button>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <div className="empty">Nenhum colecionador encontrado.</div>}
        </div>
      </Panel>
      <Dialog open={newCustomer} onOpenChange={setNewCustomer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo cliente de demonstração</DialogTitle>
            <DialogDescription>Use um nome fictício, sem informações privadas.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name")).trim();
              if (!name) return;
              if (people.includes(name)) {
                toast.error("Este cliente já está cadastrado");
                return;
              }
              try { addCustomer(name); } catch(e) { toast.error(e instanceof Error ? e.message : "Cliente inválido"); return; }
              setNewCustomer(false);
              toast.success("Cliente de demonstração criado");
            }}
          >
            <Field label="Nome de exibição">
              <input className="control" name="name" required maxLength={60} />
            </Field>
            <Button type="submit">Salvar cliente</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={shipment !== null}
        onOpenChange={(o) => {
          if (!o) setShipment(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Envio · {shipment}</DialogTitle>
            <DialogDescription>Atualize o status deste envio de demonstração.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!shipment) return;
              const d = new FormData(e.currentTarget);
              updateShipment(shipment, String(d.get("status")), String(d.get("tracking")));
              setShipment(null);
              toast.success("Envio atualizado");
            }}
          >
            <Field label="Status">
              <select
                name="status"
                className="control"
                defaultValue={shipments[shipment ?? ""] ?? "Em preparação"}
              >
                <option>Em preparação</option>
                <option>Enviado</option>
                <option>Entregue</option>
              </select>
            </Field>
            <Field label="Código de rastreamento fictício">
              <input
                className="control"
                name="tracking"
                defaultValue={tracking[shipment ?? ""] ?? ""}
              />
            </Field>
            <Button type="submit">Salvar envio</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function SettingsPage() {
  const { reset, settings, updateSettings, storageError } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const [savedName, setSavedName] = useState("Patryck Souza");
  return (
    <>
      <Heading
        title="Configurações"
        subtitle="Os parâmetros que mantêm sua operação no ritmo certo."
      />
      <div className="settings-grid">
        <section>
          <div className="settings-band">
            <h2>Perfil do administrador</h2>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSavedName(String(new FormData(e.currentTarget).get("name")));
                toast.success("Perfil de demonstração atualizado");
              }}
            >
              <Field label="Nome de exibição">
                <input className="control" name="name" defaultValue={savedName} required />
              </Field>
              <Field label="Permissão">
                <input className="control" value="Administrador" readOnly />
              </Field>
              <Button className="justify-self-start" type="submit">
                Salvar perfil
              </Button>
            </form>
          </div>
          <div className="settings-band">
            <h2>Ambiente de demonstração</h2>
            <p className="text-xs text-muted-foreground leading-6 mb-4">
              Os dados fictícios são salvos neste navegador. Não há sincronização, autenticação ou backup remoto. Não insira dados reais de clientes.
            </p>
            {storageError && <p role="alert">Não foi possível acessar o armazenamento local. As alterações podem ser perdidas.</p>}
            <Button variant="outline" onClick={() => setConfirm(true)}>
              <RotateCcw /> Restaurar dados iniciais
            </Button>
          </div>
        </section>
        <section>
          <div className="settings-band">
            <h2>Parâmetros financeiros</h2>
            <form className="grid gap-3" onSubmit={e=>{
              e.preventDefault();const f=new FormData(e.currentTarget);
              try {updateSettings({pixFee:Number(f.get("pixFee")),cardFee:Number(f.get("cardFee")),supplies:Number(f.get("supplies")),paymentFees:Number(f.get("paymentFees"))});toast.success("Parâmetros salvos");}
              catch(err){toast.error(err instanceof Error?err.message:"Parâmetros inválidos");}
            }}>
              {([["pixFee","Taxa PIX (%)"],["cardFee","Taxa cartão de referência (%)"],["supplies","Provisão de insumos (%)"],["paymentFees","Provisão de taxas (%)"]] as const).map(([key,label])=><Field key={key} label={label}><input name={key} className="control" type="number" min="0" max="100" step="0.01" required defaultValue={settings[key]} /></Field>)}
              <p>Provisão total estimada: {round(settings.supplies+settings.paymentFees)}%</p>
              <p className="text-xs text-muted-foreground">Taxas efetivas são informadas ao registrar pagamentos; provisões não são despesas reais.</p>
              <Button type="submit">Salvar parâmetros</Button>
            </form>
          </div>
          <div className="settings-band">
            <h2>Preferências da operação</h2>
            <div className="list-row px-0">
              <span>Moeda</span>
              <strong>Real brasileiro · R$</strong>
            </div>
            <div className="list-row px-0">
              <span>Idioma</span>
              <strong>Português do Brasil</strong>
            </div>
            <div className="list-row px-0">
              <span>Formato de data</span>
              <strong>DD/MM/AAAA</strong>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={14} className="text-success" /> Sem conexão a serviços externos
            </p>
          </div>
        </section>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restaurar a demonstração?</DialogTitle>
            <DialogDescription>
              Breaks, spots, pagamentos e despesas voltarão aos valores iniciais. As alterações
              armazenadas neste navegador serão descartadas.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                reset();
                setConfirm(false);
                toast.success("Dados iniciais restaurados");
              }}
            >
              Restaurar dados
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
