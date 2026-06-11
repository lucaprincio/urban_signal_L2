import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { statsAPI, incidentAPI } from "../services/api";
import { formatDate } from "../utils/format";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle,
  Clock,
  Eye,
  MapPin,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LabelList,
} from "recharts";

const COULEURS_STATUT = ["#f59e0b", "#3182ce", "#10b981", "#6b7280"];
const STATUT_LABELS = {
  en_attente: "En attente",
  en_cours: "En cours",
  resolu: "Résolu",
  rejete: "Rejeté",
};

const MOIS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Jun",
  "Jul",
  "Aoû",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];

const formatNombre = (valeur) =>
  new Intl.NumberFormat("fr-FR").format(Number(valeur) || 0);

// Amélioration UX : compteur animé pour rendre les statistiques plus vivantes sans changer leur source.
function CompteurAnime({ valeur }) {
  const nombre = Number(valeur) || 0;
  const [affichage, setAffichage] = useState(0);

  useEffect(() => {
    let frame;
    const duree = 850;
    const debut = performance.now();

    const animer = (maintenant) => {
      const progression = Math.min((maintenant - debut) / duree, 1);
      const easeOut = 1 - Math.pow(1 - progression, 3);
      setAffichage(Math.round(nombre * easeOut));

      if (progression < 1) {
        frame = requestAnimationFrame(animer);
      }
    };

    frame = requestAnimationFrame(animer);
    return () => cancelAnimationFrame(frame);
  }, [nombre]);

  return formatNombre(affichage);
}

function StatCard({
  titre,
  valeur,
  icone: Icone,
  couleur = "from-primary-500 to-primary-900",
  sous_titre,
  tendance = "up",
  delai = 0,
}) {
  const TrendIcon = tendance === "down" ? TrendingDown : TrendingUp;
  const tendanceClass =
    tendance === "down"
      ? "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300"
      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-white/80 bg-white p-5 shadow-[0_12px_32px_-20px_rgba(26,54,93,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_42px_-24px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800"
      style={{ animation: `slideUp 0.45s ease-out ${delai}ms both` }}
    >
      {/* Amélioration visuelle : halo discret dans la palette de la landing page. */}
      <div className="absolute right-0 top-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full bg-primary-50 transition-transform duration-300 group-hover:scale-125 dark:bg-primary-900/30" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {titre}
          </p>
          <p className="mt-3 text-3xl font-extrabold tracking-normal text-[#1a365d] dark:text-white">
            {valeur == null ? "—" : <CompteurAnime valeur={valeur} />}
          </p>
          {sous_titre && (
            <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
              {sous_titre}
            </p>
          )}
        </div>
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${couleur} text-white shadow-lg shadow-primary-900/10`}
        >
          <Icone size={22} />
        </div>
      </div>
      <div className="relative mt-4 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${tendanceClass}`}
        >
          <TrendIcon size={13} />
          Tendance
        </span>
        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
          <span className="block h-full w-2/3 rounded-full bg-gradient-to-r from-[#3182ce] to-[#1a365d]" />
        </span>
      </div>
    </div>
  );
}

function GraphCard({ titre, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_14px_40px_-26px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800 ${className}`}
      style={{ animation: "slideUp 0.5s ease-out 160ms both" }}
    >
      {/* Amélioration structurelle : titre compact et cohérent pour les panneaux de données. */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-[#1a365d] dark:text-white">
          {titre}
        </h3>
      </div>
      {children}
    </section>
  );
}

function TooltipGraphique({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-sm shadow-xl dark:border-gray-700 dark:bg-gray-900">
      <p className="font-semibold text-gray-800 dark:text-gray-100">{label}</p>
      <p className="mt-1 text-primary-600 dark:text-primary-300">
        {payload[0].name || "Incidents"} : {formatNombre(payload[0].value)}
      </p>
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-sm shadow-xl dark:border-gray-700 dark:bg-gray-900">
      <p className="font-semibold text-gray-800 dark:text-gray-100">
        {STATUT_LABELS[item.name] || item.name}
      </p>
      <p className="mt-1 text-primary-600 dark:text-primary-300">
        {formatNombre(item.value)} incident{item.value > 1 ? "s" : ""}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { utilisateur, estRole } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const chargerDonnees = async () => {
    setChargement(true);
    setErreur("");
    try {
      if (estRole("admin", "service")) {
        const [s, inc] = await Promise.all([
          statsAPI.dashboard(),
          incidentAPI.liste({ limite: 5 }),
        ]);
        setStats(s.data);
        setRecentIncidents(inc.data || []);
      } else if (estRole("citoyen")) {
        const [s, inc] = await Promise.all([
          statsAPI.citoyen(),
          incidentAPI.liste({ limite: 5 }),
        ]);
        setStats(s.data);
        setRecentIncidents(inc.data || []);
      } else {
        const inc = await incidentAPI.liste({ limite: 5 });
        setRecentIncidents(inc.data || []);
      }
    } catch (err) {
      setErreur("Erreur lors du chargement des données");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerDonnees();
  }, []);

  const statutBadge = (statut) => {
    const styles = {
      en_attente:
        "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/30",
      en_cours:
        "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30",
      resolu:
        "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
      rejete:
        "bg-gray-100 text-gray-700 ring-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:ring-gray-600",
    };

    return (
      <span
        className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
          styles[statut] || styles.rejete
        }`}
      >
        {STATUT_LABELS[statut] || statut}
      </span>
    );
  };

  const parMoisFormate =
    stats?.par_mois?.map((p) => ({
      mois: MOIS[(p._id.mois - 1) % 12],
      incidents: p.count,
    })) || [];

  const parStatutFormate =
    stats?.par_statut?.map((p) => ({
      ...p,
      statut_label: STATUT_LABELS[p.statut] || p.statut,
    })) || [];

  const totalParStatut = parStatutFormate.reduce(
    (total, item) => total + (Number(item.count) || 0),
    0,
  );

  const prenom = utilisateur?.nom?.split(" ")[0] || "bienvenue";
  const dateDuJour = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 pb-4">
      {/* Amélioration en-tête : salutation personnalisée, date avec icône et actions visibles sur tous les formats. */}
      <header
        className="overflow-hidden rounded-2xl border border-primary-100 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(26,54,93,0.6)] dark:border-gray-700 dark:bg-gray-800 sm:p-6"
        style={{ animation: "slideUp 0.4s ease-out both" }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-wide text-[#3182ce] dark:text-primary-300">
              Tableau de bord urbain
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-normal text-[#1a365d] dark:text-white sm:text-3xl">
              Bonjour, {prenom}
            </h1>
            <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl bg-[#f7fafc] px-3 py-2 text-sm font-medium text-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <CalendarDays
                size={16}
                className="flex-shrink-0 text-[#3182ce]"
              />
              <span className="truncate capitalize">{dateDuJour}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              onClick={chargerDonnees}
              disabled={chargement}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-[#1f2937] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:bg-primary-50 hover:text-[#1a365d] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary-300 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <RefreshCw
                size={16}
                className={chargement ? "animate-spin" : "transition-transform"}
              />
              <span>Actualiser</span>
            </button>
            {estRole("citoyen", "service", "admin") && (
              <Link
                to="/signaler"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3182ce] to-[#1a365d] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary-300"
              >
                <Plus size={17} />
                <span>Nouveau signalement</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {erreur && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {erreur}
        </div>
      )}

      {chargement ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-gray-700" />
              <div className="mt-5 h-5 w-24 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="mt-3 h-8 w-16 rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Amélioration responsive : 1 colonne mobile, 2 tablette, 4 desktop. */}
          {estRole("admin", "service") && stats?.chiffres_cles && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                titre="Total incidents"
                valeur={stats.chiffres_cles.total_incidents}
                icone={AlertTriangle}
                couleur="from-[#3182ce] to-[#1a365d]"
                sous_titre={`+${stats.chiffres_cles.incidents_cette_semaine} cette semaine`}
                delai={40}
              />
              <StatCard
                titre="En attente"
                valeur={stats.chiffres_cles.en_attente}
                icone={Clock}
                couleur="from-[#f59e0b] to-[#b45309]"
                sous_titre="À prioriser"
                delai={100}
              />
              <StatCard
                titre="En cours"
                valeur={stats.chiffres_cles.en_cours}
                icone={TrendingUp}
                couleur="from-[#63b3ed] to-[#3182ce]"
                sous_titre="Traitement actif"
                delai={160}
              />
              <StatCard
                titre="Résolus"
                valeur={stats.chiffres_cles.resolus}
                icone={CheckCircle}
                couleur="from-[#10b981] to-[#047857]"
                sous_titre={`${stats.chiffres_cles.taux_resolution}% de résolution`}
                delai={220}
              />
            </div>
          )}

          {/* Amélioration citoyen : mêmes composants, données métier inchangées. */}
          {estRole("citoyen") && stats && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                titre="Mes signalements"
                valeur={stats.total}
                icone={AlertTriangle}
                couleur="from-[#3182ce] to-[#1a365d]"
                sous_titre="Historique personnel"
                delai={40}
              />
              <StatCard
                titre="En attente"
                valeur={stats.en_attente}
                icone={Clock}
                couleur="from-[#f59e0b] to-[#b45309]"
                sous_titre="Analyse à venir"
                delai={100}
              />
              <StatCard
                titre="En cours"
                valeur={stats.en_cours}
                icone={TrendingUp}
                couleur="from-[#63b3ed] to-[#3182ce]"
                sous_titre="Suivi par la ville"
                delai={160}
              />
              <StatCard
                titre="Résolus"
                valeur={stats.resolus}
                icone={CheckCircle}
                couleur="from-[#10b981] to-[#047857]"
                sous_titre="Clôturés"
                delai={220}
              />
            </div>
          )}

          {/* Amélioration graphiques : dégradés, légendes stylisées et animation progressive Recharts. */}
          {estRole("admin", "service") && stats && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              {parMoisFormate.length > 0 && (
                <GraphCard titre="Incidents par mois" className="xl:col-span-2">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={parMoisFormate}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="barGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#3182ce" />
                          <stop offset="100%" stopColor="#1a365d" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="mois"
                        tick={{ fontSize: 12, fill: "#4b5563" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: "#6b7280" }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<TooltipGraphique />} />
                      <Bar
                        name="Incidents"
                        dataKey="incidents"
                        fill="url(#barGradient)"
                        radius={[8, 8, 0, 0]}
                        animationDuration={1100}
                      >
                        <LabelList
                          dataKey="incidents"
                          position="top"
                          className="fill-gray-600 text-xs font-semibold"
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </GraphCard>
              )}

              {parStatutFormate.length > 0 && (
                <GraphCard titre="Répartition des statuts">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={parStatutFormate}
                        cx="50%"
                        cy="48%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={4}
                        dataKey="count"
                        nameKey="statut"
                        animationDuration={1000}
                        labelLine={false}
                        label={({ percent }) =>
                          percent > 0.06 ? `${Math.round(percent * 100)}%` : ""
                        }
                      >
                        {parStatutFormate.map((entry, i) => (
                          <Cell
                            key={entry.statut}
                            fill={COULEURS_STATUT[i % COULEURS_STATUT.length]}
                            stroke="#ffffff"
                            strokeWidth={3}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                      <Legend
                        verticalAlign="bottom"
                        iconSize={9}
                        iconType="circle"
                        formatter={(value) => (
                          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                            {STATUT_LABELS[value] || value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="-mt-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
                    {formatNombre(totalParStatut)} incident
                    {totalParStatut > 1 ? "s" : ""} classé
                    {totalParStatut > 1 ? "s" : ""}
                  </div>
                </GraphCard>
              )}
            </div>
          )}

          {/* Amélioration tableau : zebra stripes, badges carrés arrondis, date lisible et action explicite. */}
          <section
            className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_14px_40px_-26px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800"
            style={{ animation: "slideUp 0.5s ease-out 240ms both" }}
          >
            <div className="flex flex-col gap-3 border-b border-gray-100 p-5 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1a365d] dark:text-white">
                  Incidents récents
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Les derniers signalements enregistrés sur la plateforme.
                </p>
              </div>
              <Link
                to="/incidents"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[#3182ce] transition-all hover:bg-primary-50 hover:text-[#1a365d] dark:hover:bg-gray-700"
              >
                Voir tout
                <Eye size={15} />
              </Link>
            </div>

            {recentIncidents.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#f59e0b] dark:bg-orange-500/10">
                  <AlertTriangle size={26} />
                </div>
                <p className="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                  Aucun incident pour le moment
                </p>
                {estRole("citoyen") && (
                  <Link
                    to="/signaler"
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3182ce] to-[#1a365d] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <Plus size={16} /> Signaler un problème
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-[760px] w-full">
                  <thead>
                    <tr className="bg-[#f7fafc] dark:bg-gray-900/70">
                      <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Titre
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Catégorie
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Statut
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Date
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {recentIncidents.map((inc, index) => (
                      <tr
                        key={inc._id}
                        className={`transition-colors hover:bg-primary-50/70 dark:hover:bg-gray-700/60 ${
                          index % 2 === 0
                            ? "bg-white dark:bg-gray-800"
                            : "bg-[#f7fafc]/70 dark:bg-gray-800/60"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-[#3182ce] dark:bg-primary-500/10 dark:text-primary-300">
                              <MapPin size={16} />
                            </span>
                            <span className="max-w-xs truncate text-sm font-bold text-[#1f2937] dark:text-gray-100">
                              {inc.titre}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm font-medium text-gray-600 dark:text-gray-300">
                          {inc.categorie?.nom || "—"}
                        </td>
                        <td className="px-5 py-4">{statutBadge(inc.statut)}</td>
                        <td className="px-5 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                          {formatDate(inc.date_creation, "dd MMM yyyy")}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            to={`/incidents/${inc._id}`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-100 bg-white px-3 py-2 text-xs font-bold text-[#3182ce] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-50 hover:text-[#1a365d] hover:shadow-md dark:border-gray-600 dark:bg-gray-900 dark:text-primary-300 dark:hover:bg-gray-700"
                          >
                            Voir
                            <Eye size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
