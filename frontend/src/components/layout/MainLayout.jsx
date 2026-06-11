import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  LayoutDashboard,
  List,
  Plus,
  Users,
  Tag,
  BarChart2,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  Briefcase,
  ChevronRight,
  Moon,
  Sun,
  AlertCircle,
  Map,
  ShieldCheck,
} from "lucide-react";
import NotificationDropdown from "../common/NotificationDropdown";

const MENUS = {
  citoyen: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    {
      to: "/signaler",
      icon: Plus,
      label: "Signaler un problème",
      urgent: true,
    },
    { to: "/incidents", icon: List, label: "Mes signalements" },
    { to: "/carte", icon: Map, label: "Carte interactive" },
  ],
  agent: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/missions", icon: Briefcase, label: "Mes missions" },
    { to: "/incidents", icon: List, label: "Incidents" },
    { to: "/carte", icon: Map, label: "Carte interactive" },
  ],
  service: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/incidents", icon: List, label: "Incidents" },
    { to: "/carte", icon: Map, label: "Carte interactive" },
    { to: "/statistiques", icon: BarChart2, label: "Statistiques" },
    { to: "/rapports", icon: FileText, label: "Rapports" },
  ],
  admin: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/incidents", icon: List, label: "Incidents" },
    { to: "/carte", icon: Map, label: "Carte interactive" },
    { to: "/utilisateurs", icon: Users, label: "Utilisateurs" },
    { to: "/categories", icon: Tag, label: "Catégories" },
    { to: "/statistiques", icon: BarChart2, label: "Statistiques" },
    { to: "/rapports", icon: FileText, label: "Rapports" },
  ],
};

const ROLE_LABELS = {
  citoyen: {
    label: "Citoyen",
    color: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  agent: {
    label: "Agent Terrain",
    color: "bg-orange-50 text-orange-700 ring-orange-200",
  },
  service: {
    label: "Service Municipal",
    color: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  admin: {
    label: "Administrateur",
    color: "bg-red-50 text-red-700 ring-red-200",
  },
};

export default function MainLayout() {
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();
  const [sidebarOuverte, setSidebarOuverte] = useState(false);
  const [sidebarReduite, setSidebarReduite] = useState(
    () => localStorage.getItem("sidebar-collapsed") === "true",
  );
  const [modeSombre, setModeSombre] = useState(
    () => localStorage.getItem("theme") === "dark",
  );

  const menu = MENUS[utilisateur?.role] || MENUS.citoyen;
  const roleInfo = ROLE_LABELS[utilisateur?.role] || ROLE_LABELS.citoyen;
  const initiale = utilisateur?.nom?.charAt(0)?.toUpperCase() || "U";
  const prenom = utilisateur?.nom?.split(" ")[0] || "Utilisateur";

  useEffect(() => {
    if (modeSombre) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [modeSombre]);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", String(sidebarReduite));
  }, [sidebarReduite]);

  const handleDeconnexion = async () => {
    await deconnexion();
    navigate("/connexion");
  };

  const NavItem = ({
    to,
    icon: Icon,
    label,
    urgent = false,
    reduite = false,
  }) => (
    <NavLink
      key={to}
      to={to}
      onClick={() => setSidebarOuverte(false)}
      title={reduite ? label : undefined}
      className={({ isActive }) =>
        `group relative flex min-h-[46px] items-center overflow-hidden rounded-xl text-sm font-semibold transition-all duration-300
        ${reduite ? "justify-center px-2.5 py-2.5" : "gap-3 px-3.5 py-2.5"}
        ${
          isActive
            ? "bg-[#3182ce] text-white shadow-lg shadow-primary-950/25"
            : "text-primary-100 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Amélioration active state : barre latérale lisible sans changer les routes. */}
          <span
            className={`absolute left-0 top-2 h-7 w-1 rounded-r-full transition-all duration-200 ${
              isActive
                ? urgent
                  ? "bg-[#f59e0b]"
                  : "bg-white"
                : "bg-transparent group-hover:bg-primary-300"
            }`}
          />
          {/* Amélioration interaction : icône légèrement mobile au survol. */}
          <span
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-all duration-200 group-hover:translate-x-0.5 ${
              isActive
                ? "bg-white/18 text-white"
                : urgent
                  ? "bg-orange-400/15 text-orange-200 group-hover:bg-orange-400/25"
                  : "bg-white/8 text-primary-100 group-hover:bg-white/14"
            }`}
          >
            <Icon size={18} />
          </span>
          <span
            className={`min-w-0 flex-1 truncate transition-all duration-300 ${
              reduite
                ? "pointer-events-none w-0 opacity-0"
                : "w-auto opacity-100"
            }`}
          >
            {label}
          </span>
          {urgent && !reduite && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                isActive
                  ? "bg-[#f59e0b] text-white"
                  : "bg-orange-400/15 text-orange-200"
              }`}
            >
              Urgent
            </span>
          )}
          <ChevronRight
            size={15}
            className={`flex-shrink-0 transition-all duration-200 ${
              reduite
                ? "hidden"
                : isActive
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-80"
            }`}
          />
        </>
      )}
    </NavLink>
  );

  const SecondaryLink = ({ to, icon: Icon, label, reduite = false }) => (
    <NavLink
      to={to}
      onClick={() => setSidebarOuverte(false)}
      title={reduite ? label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-300 ${
          reduite ? "justify-center px-2.5 py-2.5" : "gap-3 px-3.5 py-2.5"
        } ${
          isActive
            ? "bg-white text-[#1a365d] shadow-sm"
            : "text-primary-100 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      <Icon
        size={18}
        className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
      />
      <span
        className={`truncate transition-all duration-300 ${
          reduite ? "pointer-events-none w-0 opacity-0" : "w-auto opacity-100"
        }`}
      >
        {label}
      </span>
    </NavLink>
  );

  const SidebarContent = ({ reduite = false, mobile = false }) => (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Amélioration identité : logo plus premium, fond profond et séparateur subtil. */}
      <div
        className={`border-b border-white/10 py-5 ${reduite ? "px-3" : "px-4"}`}
      >
        <div
          className={`flex items-center transition-all duration-300 ${
            reduite ? "justify-center gap-0" : "gap-3"
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#1a365d] shadow-lg shadow-black/10">
            <AlertCircle size={23} />
          </div>
          <div
            className={`min-w-0 transition-all duration-300 ${
              reduite
                ? "pointer-events-none w-0 opacity-0"
                : "w-auto opacity-100"
            }`}
          >
            <h1 className="truncate text-lg font-extrabold leading-none tracking-normal text-white">
              UrbanSignal
            </h1>
            <p className="mt-1 text-xs font-medium text-primary-200">
              Signalement urbain
            </p>
          </div>
        </div>
      </div>

      {/* Amélioration profil : avatar, rôle et contexte utilisateur dans une carte compacte. */}
      <div
        className={`border-b border-white/10 py-4 ${reduite ? "px-3" : "px-4"}`}
      >
        <div
          className={`rounded-2xl border border-white/10 bg-white/[0.08] shadow-inner shadow-white/5 transition-all duration-300 ${
            reduite ? "p-2" : "p-3"
          }`}
        >
          <div
            className={`flex items-center transition-all duration-300 ${
              reduite ? "justify-center gap-0" : "gap-3"
            }`}
          >
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3182ce] to-[#1a365d] text-base font-extrabold text-white ring-2 ring-white/15">
              {initiale}
            </div>
            <div
              className={`min-w-0 flex-1 transition-all duration-300 ${
                reduite
                  ? "pointer-events-none w-0 flex-none opacity-0"
                  : "w-auto opacity-100"
              }`}
            >
              <p className="truncate text-sm font-bold text-white">
                {utilisateur?.nom || "Utilisateur"}
              </p>
              <span
                className={`mt-1 inline-flex max-w-full items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${roleInfo.color}`}
              >
                <ShieldCheck size={11} />
                <span className="truncate">{roleInfo.label}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Amélioration navigation : liens arrondis, hover lumineux et indicateur actif. */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p
          className={`px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-primary-300 transition-all duration-300 ${
            reduite ? "h-0 overflow-hidden pb-0 opacity-0" : "opacity-100"
          }`}
        >
          Navigation
        </p>
        {menu.map((item) => (
          <NavItem key={item.to} {...item} reduite={reduite} />
        ))}
      </nav>

      {/* Amélioration actions : section séparée avec thème et déconnexion stylisée. */}
      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <SecondaryLink
          to="/profil"
          icon={User}
          label="Mon profil"
          reduite={reduite}
        />
        <button
          onClick={() => setModeSombre(!modeSombre)}
          title={
            reduite ? (modeSombre ? "Mode clair" : "Mode sombre") : undefined
          }
          className={`group flex w-full items-center rounded-xl text-sm font-semibold text-primary-100 transition-all duration-300 hover:bg-white/10 hover:text-white ${
            reduite ? "justify-center px-2.5 py-2.5" : "gap-3 px-3.5 py-2.5"
          }`}
        >
          {modeSombre ? (
            <Sun
              size={18}
              className="flex-shrink-0 transition-transform duration-200 group-hover:rotate-12"
            />
          ) : (
            <Moon
              size={18}
              className="flex-shrink-0 transition-transform duration-200 group-hover:-rotate-12"
            />
          )}
          <span
            className={`truncate transition-all duration-300 ${
              reduite
                ? "pointer-events-none w-0 opacity-0"
                : "w-auto opacity-100"
            }`}
          >
            {modeSombre ? "Mode clair" : "Mode sombre"}
          </span>
        </button>
        <button
          onClick={handleDeconnexion}
          title={reduite ? "Déconnexion" : undefined}
          className={`group flex w-full items-center rounded-xl text-sm font-bold text-red-200 transition-all duration-300 hover:bg-red-500/15 hover:text-white ${
            reduite ? "justify-center px-2.5 py-2.5" : "gap-3 px-3.5 py-2.5"
          }`}
        >
          <LogOut
            size={18}
            className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          />
          <span
            className={`truncate transition-all duration-300 ${
              reduite
                ? "pointer-events-none w-0 opacity-0"
                : "w-auto opacity-100"
            }`}
          >
            Déconnexion
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Amélioration desktop : wrapper de largeur pour garder le bouton visible malgré l'overflow arrondi. */}
      <div
        className={`relative hidden flex-shrink-0 transition-[width] duration-300 ease-in-out lg:block ${
          sidebarReduite ? "w-20" : "w-60"
        }`}
      >
        {/* Amélioration border-radius : quatre coins arrondis à 20px et contenu interne clipsé. */}
        <aside className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#1a365d]/95 shadow-xl shadow-primary-950/20 backdrop-blur-sm transition-all duration-300 ease-in-out">
          <SidebarContent reduite={sidebarReduite} />
        </aside>
        <button
          type="button"
          onClick={() => setSidebarReduite((etat) => !etat)}
          className="absolute -right-3 top-7 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/95 text-[#1a365d] shadow-lg shadow-primary-950/20 transition-all duration-300 hover:scale-105 hover:bg-primary-50"
          aria-label={
            sidebarReduite ? "Étendre la sidebar" : "Réduire la sidebar"
          }
          title={sidebarReduite ? "Étendre la sidebar" : "Réduire la sidebar"}
        >
          <ChevronRight
            size={16}
            className={`transition-transform duration-300 ${
              sidebarReduite ? "rotate-0" : "rotate-180"
            }`}
          />
        </button>
      </div>

      {/* Amélioration mobile : overlay sombre et panneau en slide-in. */}
      {sidebarOuverte && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="fixed inset-0 bg-gray-950/55 backdrop-blur-[2px]"
            onClick={() => setSidebarOuverte(false)}
          />
          <aside className="relative z-10 m-3 flex h-[calc(100%-1.5rem)] w-72 max-w-[86vw] animate-slide-up flex-col overflow-hidden rounded-2xl bg-[#1a365d]/95 shadow-2xl shadow-gray-950/40 backdrop-blur-sm">
            <button
              onClick={() => setSidebarOuverte(false)}
              className="absolute right-3 top-3 rounded-xl p-2 text-primary-100 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Fermer la navigation"
            >
              <X size={20} />
            </button>
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:px-6">
          <button
            onClick={() => setSidebarOuverte(true)}
            className="rounded-xl p-2 text-gray-600 transition-all hover:bg-primary-50 hover:text-[#1a365d] dark:text-gray-300 dark:hover:bg-gray-700 lg:hidden"
            aria-label="Ouvrir la navigation"
          >
            <Menu size={22} />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-[#3182ce]">
              <AlertCircle size={18} />
            </div>
            <span className="text-base font-extrabold text-[#1a365d] dark:text-white">
              UrbanSignal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationDropdown />
            <NavLink
              to="/profil"
              className="hidden items-center gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 lg:flex"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#3182ce] to-[#1a365d] text-xs font-extrabold text-white shadow-sm">
                {initiale}
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                {prenom}
              </span>
            </NavLink>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
