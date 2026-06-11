import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { incidentAPI, categorieAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import {
  Search,
  SlidersHorizontal,
  Plus,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Eye,
  UserCheck,
  ListChecks,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import ModalAssignerAgent from "../../components/common/ModalAssignerAgent";
import { formatDate } from "../../utils/format";

const STATUTS = [
  { val: "", label: "Tous les statuts" },
  { val: "en_attente", label: "En attente" },
  { val: "en_cours", label: "En cours" },
  { val: "resolu", label: "Résolu" },
  { val: "rejete", label: "Rejeté" },
];

const PRIORITES = [
  { val: "", label: "Toutes priorités" },
  { val: "urgente", label: "Urgente" },
  { val: "haute", label: "Haute" },
  { val: "normale", label: "Normale" },
  { val: "faible", label: "Faible" },
];

function BadgeStatut({ statut }) {
  const map = {
    en_attente: {
      cls: "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/30",
      label: "En attente",
      icon: Clock,
    },
    en_cours: {
      cls: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30",
      label: "En cours",
      icon: TrendingUp,
    },
    resolu: {
      cls: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
      label: "Résolu",
      icon: CheckCircle,
    },
    rejete: {
      cls: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
      label: "Rejeté",
      icon: XCircle,
    },
  };
  const s = map[statut] || {
    cls: "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-600",
    label: statut || "—",
    icon: AlertTriangle,
  };
  const Icon = s.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${s.cls}`}
    >
      <Icon size={12} />
      {s.label}
    </span>
  );
}

function BadgePriorite({ priorite }) {
  const map = {
    urgente:
      "bg-red-100 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
    haute:
      "bg-orange-100 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/30",
    normale:
      "bg-blue-100 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30",
    faible:
      "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-extrabold capitalize ring-1 ring-inset ${
        map[priorite] || map.faible
      }`}
    >
      {priorite || "—"}
    </span>
  );
}

function FiltreActif({ label, valeur, onRemove }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-bold text-[#1a365d] ring-1 ring-primary-100 dark:bg-primary-500/10 dark:text-primary-200 dark:ring-primary-500/20">
      <span className="text-primary-500">{label}</span>
      {valeur}
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 text-primary-500 transition-colors hover:bg-primary-100 hover:text-[#1a365d] dark:hover:bg-primary-500/20"
        aria-label={`Retirer le filtre ${label}`}
      >
        <X size={12} />
      </button>
    </span>
  );
}

export default function ListeIncidents() {
  const { estRole } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [incidentAAssigner, setIncidentAAssigner] = useState(null);

  const [filtres, setFiltres] = useState({
    statut: "",
    categorie: "",
    priorite: "",
    recherche: "",
    page: 1,
    limite: 15,
    tri: "-date_creation",
  });

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const params = {};
      Object.entries(filtres).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const res = await incidentAPI.liste(params);
      setIncidents(res.data || []);
      setTotal(res.total || 0);
      setPages(res.pages || 1);
    } catch {
      toast.error("Erreur lors du chargement");
    } finally {
      setChargement(false);
    }
  }, [filtres]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    categorieAPI
      .liste()
      .then((r) => setCategories(r.data || []))
      .catch(() => {});
  }, []);

  const setFiltre = (k, v) => setFiltres((f) => ({ ...f, [k]: v, page: 1 }));
  const setPage = (p) => setFiltres((f) => ({ ...f, page: p }));

  const changerStatut = async (id, statut) => {
    try {
      await incidentAPI.modifier(id, { statut });
      toast.success("Statut mis à jour");
      charger();
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const statutActif = STATUTS.find((s) => s.val === filtres.statut);
  const prioriteActive = PRIORITES.find((p) => p.val === filtres.priorite);
  const categorieActive = categories.find((c) => c._id === filtres.categorie);
  const filtresActifs = [
    filtres.recherche && {
      key: "recherche",
      label: "Recherche",
      valeur: filtres.recherche,
    },
    filtres.statut && {
      key: "statut",
      label: "Statut",
      valeur: statutActif?.label || filtres.statut,
    },
    filtres.categorie && {
      key: "categorie",
      label: "Catégorie",
      valeur: categorieActive?.nom || "Catégorie",
    },
    filtres.priorite && {
      key: "priorite",
      label: "Priorité",
      valeur: prioriteActive?.label || filtres.priorite,
    },
  ].filter(Boolean);

  return (
    <div className="space-y-6 pb-4 animate-fade-in">
      {/* Amélioration en-tête : icône, total lisible et actions responsive. */}
      <header className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(26,54,93,0.6)] dark:border-gray-700 dark:bg-gray-800 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3182ce] to-[#1a365d] text-white shadow-lg shadow-primary-900/20">
            <ListChecks size={24} />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-normal text-[#1a365d] dark:text-white sm:text-3xl">
              Incidents
            </h1>
            <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
              {total} signalement{total > 1 ? "s" : ""} trouvé
              {total > 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            onClick={charger}
            disabled={chargement}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-[#1f2937] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:bg-primary-50 hover:text-[#1a365d] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary-300 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <RefreshCw size={16} className={chargement ? "animate-spin" : ""} />
            <span>Actualiser</span>
          </button>
          {estRole("citoyen", "service", "admin") && (
            <Link
              to="/signaler"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3182ce] to-[#1a365d] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary-300"
            >
              <Plus size={17} />
              <span>Signaler</span>
            </Link>
          )}
        </div>
      </header>

      {/* Amélioration filtres : carte dédiée, grille responsive et focus states cohérents. */}
      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_14px_40px_-28px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-[#3182ce] dark:bg-primary-500/10 dark:text-primary-300">
            <SlidersHorizontal size={18} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#1a365d] dark:text-white">
              Filtres
            </h2>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Affinez la liste des signalements.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              className="h-11 w-full rounded-xl border border-gray-200 bg-[#f7fafc] pl-10 pr-3 text-sm font-medium text-[#1f2937] outline-none transition-all placeholder:text-gray-400 focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:bg-gray-900 dark:focus:ring-primary-500/20"
              placeholder="Rechercher un incident..."
              value={filtres.recherche}
              onChange={(e) => setFiltre("recherche", e.target.value)}
            />
          </div>
          <select
            className="h-11 rounded-xl border border-gray-200 bg-[#f7fafc] px-3 text-sm font-bold text-[#1f2937] outline-none transition-all focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20"
            value={filtres.statut}
            onChange={(e) => setFiltre("statut", e.target.value)}
          >
            {STATUTS.map((s) => (
              <option key={s.val} value={s.val}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            className="h-11 rounded-xl border border-gray-200 bg-[#f7fafc] px-3 text-sm font-bold text-[#1f2937] outline-none transition-all focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20"
            value={filtres.categorie}
            onChange={(e) => setFiltre("categorie", e.target.value)}
          >
            <option value="">Toutes catégories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.nom}
              </option>
            ))}
          </select>
          <select
            className="h-11 rounded-xl border border-gray-200 bg-[#f7fafc] px-3 text-sm font-bold text-[#1f2937] outline-none transition-all focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20"
            value={filtres.priorite}
            onChange={(e) => setFiltre("priorite", e.target.value)}
          >
            {PRIORITES.map((p) => (
              <option key={p.val} value={p.val}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Amélioration filtres actifs : badges supprimables sans changer la logique de filtrage. */}
        {filtresActifs.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {filtresActifs.map((filtre) => (
              <FiltreActif
                key={filtre.key}
                label={filtre.label}
                valeur={filtre.valeur}
                onRemove={() => setFiltre(filtre.key, "")}
              />
            ))}
          </div>
        )}
      </section>

      {/* Amélioration tableau : carte moderne, zebra stripes, hover et responsive progressif. */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_14px_40px_-26px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800">
        {chargement ? (
          <div className="p-5">
            <div className="mb-4 h-10 rounded-xl bg-gray-100 dark:bg-gray-700" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="grid animate-pulse grid-cols-12 gap-3 rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="col-span-5 h-5 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="col-span-2 h-5 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="col-span-2 h-5 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="col-span-3 h-5 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          </div>
        ) : incidents.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#f59e0b] dark:bg-orange-500/10">
              <AlertTriangle size={28} />
            </div>
            <p className="mt-4 font-bold text-[#1f2937] dark:text-gray-100">
              Aucun incident trouvé
            </p>
            <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
              Modifiez vos filtres ou créez un nouveau signalement
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[980px] w-full">
              <thead>
                <tr className="bg-[#f7fafc] dark:bg-gray-900/70">
                  <th className="px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Titre
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400 md:table-cell">
                    Catégorie
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Statut
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400 lg:table-cell">
                    Priorité
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400 xl:table-cell">
                    Localisation
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400 lg:table-cell">
                    Date
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {incidents.map((inc, index) => (
                  <tr
                    key={inc._id}
                    className={`transition-colors duration-200 hover:bg-primary-50/70 dark:hover:bg-gray-700/60 ${
                      index % 2 === 0
                        ? "bg-white dark:bg-gray-800"
                        : "bg-[#f7fafc]/70 dark:bg-gray-800/60"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="max-w-xs">
                        <p className="truncate text-sm font-extrabold text-[#1f2937] dark:text-gray-100">
                          {inc.titre}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-gray-500 dark:text-gray-400">
                          {inc.description
                            ? `${inc.description.slice(0, 70)}${
                                inc.description.length > 70 ? "..." : ""
                              }`
                            : "Sans description"}
                        </p>
                      </div>
                    </td>
                    <td className="hidden px-5 py-4 md:table-cell">
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                        {inc.categorie?.nom || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <BadgeStatut statut={inc.statut} />
                    </td>
                    <td className="hidden px-5 py-4 lg:table-cell">
                      <BadgePriorite priorite={inc.priorite} />
                    </td>
                    <td className="hidden px-5 py-4 xl:table-cell">
                      <span className="flex max-w-[210px] items-center gap-1.5 truncate text-xs font-semibold text-gray-500 dark:text-gray-400">
                        <MapPin
                          size={13}
                          className="flex-shrink-0 text-[#3182ce]"
                        />
                        {inc.localisation?.adresse?.slice(0, 38) ||
                          "Non renseignée"}
                      </span>
                    </td>
                    <td className="hidden px-5 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 lg:table-cell">
                      {formatDate(inc.date_creation, "dd MMM yyyy")}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          to={`/incidents/${inc._id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-primary-100 bg-white text-[#3182ce] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-50 hover:text-[#1a365d] hover:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-primary-300 dark:hover:bg-gray-700"
                          title="Voir"
                        >
                          <Eye size={15} />
                        </Link>
                        {estRole("admin", "service") &&
                          inc.statut === "en_attente" && (
                            <button
                              onClick={() => setIncidentAAssigner(inc)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#3182ce] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-100 hover:text-[#1a365d] hover:shadow-md dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
                              title="Assigner"
                            >
                              <UserCheck size={15} />
                            </button>
                          )}
                        {estRole("admin", "service") && (
                          <select
                            className="h-9 rounded-xl border border-gray-200 bg-white px-2 text-xs font-bold text-gray-600 outline-none transition-all hover:border-primary-200 focus:border-[#3182ce] focus:ring-4 focus:ring-primary-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 dark:focus:ring-primary-500/20"
                            value={inc.statut}
                            onChange={(e) =>
                              changerStatut(inc._id, e.target.value)
                            }
                          >
                            <option value="en_attente">En attente</option>
                            <option value="en_cours">En cours</option>
                            <option value="resolu">Résolu</option>
                            <option value="rejete">Rejeté</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Amélioration pagination : boutons arrondis, page active claire et responsive. */}
        {pages > 1 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 bg-white px-4 py-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Page <span className="text-[#1a365d] dark:text-white">{filtres.page}</span>{" "}
              sur <span className="text-[#1a365d] dark:text-white">{pages}</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setPage(filtres.page - 1)}
                disabled={filtres.page === 1}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-all hover:bg-primary-50 hover:text-[#1a365d] disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <ChevronLeft size={15} />
              </button>
              {[...Array(Math.min(pages, 5))].map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-extrabold transition-all ${
                      filtres.page === p
                        ? "bg-[#3182ce] text-white shadow-md shadow-primary-900/20"
                        : "border border-gray-200 bg-white text-gray-600 hover:bg-primary-50 hover:text-[#1a365d] dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-700"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(filtres.page + 1)}
                disabled={filtres.page === pages}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-all hover:bg-primary-50 hover:text-[#1a365d] disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Modal assigner agent */}
      {incidentAAssigner && (
        <ModalAssignerAgent
          incident={incidentAAssigner}
          onClose={() => setIncidentAAssigner(null)}
          onSuccess={() => {
            setIncidentAAssigner(null);
            charger();
          }}
        />
      )}
    </div>
  );
}
