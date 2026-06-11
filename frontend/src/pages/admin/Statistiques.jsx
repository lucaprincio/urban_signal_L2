import { useState, useEffect } from "react";
import { statsAPI } from "../../services/api";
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
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import {
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";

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
const COULEURS = [
  "#3182CE",
  "#48BB78",
  "#F6AD55",
  "#9F7AEA",
  "#ED64A6",
  "#4299E1",
  "#38A169",
];

export default function Statistiques() {
  const [stats, setStats] = useState(null);
  const [chargement, setChargement] = useState(true);

  const charger = async () => {
    setChargement(true);
    try {
      const res = await statsAPI.dashboard();
      setStats(res.data);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  if (chargement)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (!stats) return null;

  const { chiffres_cles, par_categorie, par_mois, par_statut, zones_touchees } =
    stats;

  const parMoisFormate = (par_mois || []).map((p) => ({
    mois: MOIS[(p._id.mois - 1) % 12],
    incidents: p.count,
  }));

  const parStatutFormate = (par_statut || []).map((s) => ({
    name: s.statut,
    value: s.count,
    couleur: s.couleur,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Statistiques</h1>
        <button onClick={charger} className="btn-secondary">
          <RefreshCw size={15} /> Actualiser
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total incidents",
            val: chiffres_cles.total_incidents,
            icon: AlertTriangle,
            color: "text-gray-600",
            bg: "bg-gray-100",
          },
          {
            label: "Taux de résolution",
            val: `${chiffres_cles.taux_resolution}%`,
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            label: "Temps moyen",
            val: chiffres_cles.temps_moyen_intervention_minutes
              ? `${Math.round(chiffres_cles.temps_moyen_intervention_minutes / 60)}h`
              : "N/A",
            icon: Clock,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Ce mois-ci",
            val: chiffres_cles.incidents_ce_mois,
            icon: TrendingUp,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
        ].map(({ label, val, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`stat-icon ${bg}`}>
              <Icon size={22} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{val}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incidents par mois */}
        {parMoisFormate.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">
              Évolution mensuelle
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={parMoisFormate}>
                <defs>
                  <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3182CE" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3182CE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  stroke="#3182CE"
                  strokeWidth={2}
                  fill="url(#gradBlue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Répartition par statut */}
        {parStatutFormate.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">
              Répartition par statut
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={parStatutFormate}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={3}
                >
                  {parStatutFormate.map((entry, i) => (
                    <Cell key={i} fill={entry.couleur} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name) => [val, name]} />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Par catégorie */}
        {par_categorie?.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">
              Incidents par catégorie
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={par_categorie} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis
                  dataKey="nom"
                  type="category"
                  tick={{ fontSize: 11 }}
                  width={120}
                />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {par_categorie.map((_, i) => (
                    <Cell key={i} fill={COULEURS[i % COULEURS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Zones les plus touchées */}
        {zones_touchees?.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <MapPin size={16} /> Zones les plus touchées
            </h3>
            <div className="space-y-3">
              {zones_touchees.map((z, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-5">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {z._id}
                      </span>
                      <span className="text-sm text-gray-500">
                        {z.count} incidents
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full transition-all"
                        style={{
                          width: `${(z.count / zones_touchees[0].count) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
