import { useState, useEffect } from "react";
import { interventionAPI } from "../../services/api";
import {
  Briefcase,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  Camera,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import MapViewer from "../../components/map/MapViewer";

const STATUT_CONFIG = {
  planifiee: { cls: "bg-gray-100 text-gray-700", label: "Planifiée" },
  en_cours: { cls: "bg-blue-100 text-blue-700", label: "En cours" },
  terminee: { cls: "bg-green-100 text-green-700", label: "Terminée" },
  annulee: { cls: "bg-red-100 text-red-700", label: "Annulée" },
};

function CarteIntervention({ intervention, onMiseAJour }) {
  const [commentaire, setCommentaire] = useState(
    intervention.commentaire || "",
  );
  const [chargement, setChargement] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const changerStatut = async (statut) => {
    setChargement(true);
    try {
      await interventionAPI.modifier(intervention._id, {
        statut_intervention: statut,
        commentaire,
      });
      toast.success(
        `Mission ${statut === "en_cours" ? "démarrée" : "terminée"} !`,
      );
      onMiseAJour();
    } catch {
      toast.error("Erreur");
    } finally {
      setChargement(false);
    }
  };

  const incident = intervention.incident;
  const coords = incident?.localisation?.coordinates;
  const config =
    STATUT_CONFIG[intervention.statut_intervention] || STATUT_CONFIG.planifiee;

  return (
    <div className="card space-y-4">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Briefcase size={18} className="text-primary-700" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {incident?.titre || "Mission"}
            </h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`badge text-xs ${config.cls}`}>
                {config.label}
              </span>
              {incident?.categorie?.nom && (
                <span className="badge bg-purple-50 text-purple-700 text-xs">
                  {incident.categorie.nom}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Infos mission */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-gray-500">
          <Calendar size={14} className="text-gray-400" />
          <span>
            {new Date(intervention.date_debut).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        {coords && (
          <div className="flex items-center gap-2 text-gray-500">
            <MapPin size={14} className="text-gray-400" />
            <span className="truncate">
              {incident?.localisation?.adresse?.slice(0, 30) || "Voir carte"}
            </span>
          </div>
        )}
      </div>

      {incident?.description && (
        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          {incident.description}
        </p>
      )}

      {/* Carte */}
      {coords && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 mb-2"
          >
            <MapPin size={12} /> {expanded ? "Masquer" : "Afficher"} la carte
          </button>
          {expanded && (
            <MapViewer
              lat={coords[1]}
              lng={coords[0]}
              titre={incident?.titre}
              statut={incident?.statut}
              hauteur="200px"
            />
          )}
        </div>
      )}

      {/* Commentaire */}
      {intervention.statut_intervention !== "terminee" && (
        <div>
          <label className="label text-xs flex items-center gap-1">
            <MessageSquare size={12} /> Commentaire de terrain
          </label>
          <textarea
            className="input resize-none h-16 text-sm"
            placeholder="Notes, observations, difficultés rencontrées..."
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
          />
        </div>
      )}

      {/* Actions */}
      {intervention.statut_intervention === "planifiee" && (
        <button
          onClick={() => changerStatut("en_cours")}
          disabled={chargement}
          className="btn-primary w-full justify-center"
        >
          {chargement ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Clock size={15} /> Démarrer l'intervention
            </>
          )}
        </button>
      )}
      {intervention.statut_intervention === "en_cours" && (
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => changerStatut("annulee")}
            disabled={chargement}
            className="btn-secondary"
          >
            Annuler
          </button>
          <button
            onClick={() => changerStatut("terminee")}
            disabled={chargement}
            className="btn-success justify-center"
          >
            {chargement ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle size={15} /> Clôturer
              </>
            )}
          </button>
        </div>
      )}
      {intervention.statut_intervention === "terminee" && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 flex items-center gap-2">
          <CheckCircle size={16} /> Mission terminée{" "}
          {intervention.duree_minutes && `(${intervention.duree_minutes} min)`}
        </div>
      )}
    </div>
  );
}

export default function MesMissions() {
  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [filtre, setFiltre] = useState("actives");

  const charger = async () => {
    setChargement(true);
    try {
      const res = await interventionAPI.missions();
      setInterventions(res.data || []);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const filtrees = interventions.filter((inv) => {
    if (filtre === "actives")
      return ["planifiee", "en_cours"].includes(inv.statut_intervention);
    if (filtre === "terminees") return inv.statut_intervention === "terminee";
    return true;
  });

  const counts = {
    actives: interventions.filter((i) =>
      ["planifiee", "en_cours"].includes(i.statut_intervention),
    ).length,
    terminees: interventions.filter((i) => i.statut_intervention === "terminee")
      .length,
    tout: interventions.length,
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes missions</h1>
          <p className="text-gray-500 text-sm">
            {counts.actives} mission{counts.actives > 1 ? "s" : ""} active
            {counts.actives > 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={charger} className="btn-secondary">
          <RefreshCw size={15} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { key: "actives", label: `Actives (${counts.actives})` },
          { key: "terminees", label: `Terminées (${counts.terminees})` },
          { key: "tout", label: `Toutes (${counts.tout})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFiltre(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filtre === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {chargement ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtrees.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <Briefcase size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">
            Aucune mission {filtre === "actives" ? "active" : ""}
          </p>
          <p className="text-sm mt-1">
            En attente d'assignation par un service municipal
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtrees.map((inv) => (
            <CarteIntervention
              key={inv._id}
              intervention={inv}
              onMiseAJour={charger}
            />
          ))}
        </div>
      )}
    </div>
  );
}
