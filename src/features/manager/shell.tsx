import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Layers,
  Ticket,
  Wallet,
  Users,
  Trophy,
  Gift,
  ChartNoAxesCombined,
  Truck,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  ChevronDown,
  Bell,
  Sun,
  Moon,
  CircleHelp,
  ShieldCheck,
  Database,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
const groups = [
  {
    name: "PRINCIPAL",
    items: [
      { title: "Visão geral", path: "/" as const, icon: LayoutDashboard },
      { title: "Breaks", path: "/breaks" as const, icon: Layers },
      { title: "Spots", path: "/spots" as const, icon: Ticket },
      { title: "Pagamentos", path: "/pagamentos" as const, icon: Wallet },
    ],
  },
  {
    name: "COMERCIAL",
    items: [
      { title: "Clientes", path: "/clientes" as const, icon: Users },
      { title: "Ranking", path: "/ranking" as const, icon: Trophy },
      { title: "Benefícios", path: "/beneficios" as const, icon: Gift },
    ],
  },
  {
    name: "OPERAÇÃO",
    items: [
      { title: "Financeiro", path: "/financeiro" as const, icon: ChartNoAxesCombined },
      { title: "Envios", path: "/envios" as const, icon: Truck },
    ],
  },
  {
    name: "SISTEMA",
    items: [{ title: "Configurações", path: "/configuracoes" as const, icon: Settings }],
  },
];
export function ManagerShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [light, setLight] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const { breaks } = useDemo();
  useEffect(() => {
    if (window.innerWidth < 761) setCollapsed(true);
  }, []);
  useEffect(() => {
    document.documentElement.dataset["theme"] = light ? "light" : "dark";
  }, [light]);
  const current =
    groups
      .find((g) => g.items.some((i) => i.path === pathname))
      ?.items.find((i) => i.path === pathname)?.title ?? "Detalhes do break";
  return (
    <>
      <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>
        <Link to="/" className="brand" aria-label="CARIOCARDS Manager">
          <span className="brand-mark">
            <Zap size={21} fill="currentColor" />
          </span>
          {!collapsed && (
            <div>
              <div className="brand-name">
                CARIO<span className="text-primary">CARDS</span>
              </div>
              <div className="brand-sub">MANAGER</div>
            </div>
          )}
        </Link>
        <nav className="flex-1 overflow-y-auto">
          {groups.map((g) => (
            <div className="nav-group" key={g.name}>
              {!collapsed && <div className="nav-label">{g.name}</div>}
              {g.items.map((i) => (
                <Link
                  key={i.path}
                  to={i.path}
                  title={i.title}
                  onClick={() => {
                    if (window.innerWidth < 761) setCollapsed(true);
                  }}
                  className={`nav-item ${(i.path === "/" ? pathname === "/" : pathname.startsWith(i.path)) ? "active" : ""}`}
                >
                  <i.icon size={17} />
                  {!collapsed && (
                    <>
                      <span>{i.title}</span>
                      {i.title === "Breaks" && <span className="nav-count">{breaks.length}</span>}
                      {i.title === "Pagamentos" && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-warning" />
                      )}
                    </>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        {!collapsed && (
          <div className="mx-5 mb-5 flex items-center gap-2 text-[10px] text-muted-foreground">
            <ShieldCheck size={13} className="text-success" /> Operação segura. Coleção forte.
          </div>
        )}
        <Link to="/configuracoes" className="admin" title="Perfil do administrador">
          <div className="avatar">PS</div>
          {!collapsed && (
            <>
              <div>
                <div className="text-xs font-medium">Patryck Souza</div>
                <div className="mt-1 text-[10px] text-muted-foreground">Administrador</div>
              </div>
              <ChevronDown size={13} className="ml-auto text-muted-foreground" />
            </>
          )}
        </Link>
      </aside>
      <div className={`app-main ${collapsed ? "collapsed" : ""}`}>
        <header className="app-header">
          <div className="header-left">
            <Button
              variant="ghost"
              size="icon"
              title={collapsed ? "Expandir menu" : "Recolher menu"}
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <div className="breadcrumb">
              Principal <ChevronRight size={12} />
              <strong>{current}</strong>
            </div>
          </div>
          <div className="header-right">
            <span className="demo-label">
              <span className="demo-dot" /> Ambiente de demonstração
            </span>
            <Button
              variant="ghost"
              size="icon"
              title={light ? "Ativar modo escuro" : "Ativar modo claro"}
              aria-label={light ? "Ativar modo escuro" : "Ativar modo claro"}
              onClick={() => setLight(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Notificações"
              aria-label="Notificações"
              onClick={() => setNotifications(!notifications)}
              className="relative"
            >
              <Bell />
              <span className="absolute right-2 top-1.5 h-1 w-1 rounded-full bg-primary" />
            </Button>
            <Link to="/configuracoes" title="Perfil do administrador" className="avatar">
              PS
            </Link>
          </div>
        </header>
        {notifications && (
          <div className="notification-pop">
            <strong className="text-sm">Central de notificações</strong>
            <p>Break #004 está com a lista aberta.</p>
            <p>Há pagamentos pendentes nos breaks #002 e #004.</p>
            <Button variant="link" size="sm" asChild>
              <Link to="/pagamentos" onClick={() => setNotifications(false)}>
                Ver pagamentos <ChevronRight />
              </Link>
            </Button>
          </div>
        )}
        <main className="content">
          {children}
          <footer className="footer">
            <span>
              © 2026 CARIOCARDS Manager <span className="mx-2">·</span> Cada card, uma
              possibilidade.
            </span>
            <span className="flex items-center gap-1.5">
              <Database size={10} /> Dados de demonstração <span className="mx-1">·</span> v1.0
            </span>
          </footer>
        </main>
      </div>
    </>
  );
}
