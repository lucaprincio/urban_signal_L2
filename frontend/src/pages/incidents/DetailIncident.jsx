import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { incidentAPI, interventionAPI, userAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import {
  ArrowLeft,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  User,
  Calendar,
  Tag,
  AlertTriangle,
  Image,
  MessageSquare,
  UserCheck,
  Edit3,
  Trash2,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import MapViewer from "../../components/map/MapViewer";
import ModalAssignerAgent from "../../components/common/ModalAssignerAgent";

function BadgeStatut({ statut }) {
  const map = {
    en_attente: "badge-waiting",
    en_cours: "badge-progress",
    resolu: "badge-resolved",
    rejete: "badge-rejected",
  };
  const labels = {
    en_attente: "En attente",
    en_cours: "En cours",
    resolu: "Résolu",
    rejete: "Rejeté",
  };
  return (
    <span className={map[statut] || "badge bg-gray-100 text-gray-600"}>
      {labels[statut] || statut}
    </span>
  );
}

export default function DetailIncident() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { utilisateur, estRole } = useAuth();
  const [incident, setIncident] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [photoActive, setPhotoActive] = useState(0);

  const charger = async () => {
    setChargement(true);
    try {
      const res = await incidentAPI.detail(id);
      setIncident(res.data);
    } catch {
      toast.error("Incident non trouvé");
      navigate("/incidents");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, [id]);

  const changerStatut = async (statut) => {
    try {
      await incidentAPI.modifier(id, { statut });
      toast.success("Statut mis à jour");
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  const supprimer = async () => {
    if (!window.confirm("Supprimer cet incident ?")) return;
    try {
      await incidentAPI.supprimer(id);
      toast.success("Incident supprimé");
      navigate("/incidents");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  if (chargement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!incident) return null;

  const coords = incident.localisation?.coordinates;
  const estProprietaire = incident.citoyen?._id === utilisateur?._id;

  return (
    <div className="space-y-5 animate-fade-in max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="btn-ghost btn-sm">
          <ArrowLeft size={16} /> Retour
        </button>
        <span className="text-gray-400">/</span>
        <Link
          to="/incidents"
          className="text-sm text-gray-500 hover:text-primary-600"
        >
          Incidents
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-sm text-gray-800 font-medium truncate max-w-xs">
          {incident.titre}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-5">
          {/* Card principale */}
          <div className="card">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <BadgeStatut statut={incident.statut} />
                  {incident.priorite && (
                    <span
                      className={`badge text-xs ${
                        incident.priorite === "urgente"
                          ? "bg-red-100 text-red-700"
                          : incident.priorite === "haute"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {incident.priorite}
                    </span>
                  )}
                  {incident.categorie && (
                    <span className="badge bg-purple-50 text-purple-700">
                      <Tag size={10} /> {incident.categorie.nom}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-gray-900">
                  {incident.titre}
                </h1>
              </div>

              {/* Actions admin/service */}
              {estRole("admin", "service") && (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => setShowModal(true)}
                    className="btn-secondary btn-sm"
                  >
                    <UserCheck size={14} /> Assigner
                  </button>
                  <Link
                    to={`/incidents/${incident._id}/modifier`}
                    className="btn-secondary btn-sm"
                  >
                    <Edit3 size={14} /> Modifier
                  </Link>
                  <button onClick={supprimer} className="btn-danger btn-sm">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed">
              {incident.description}
            </p>

            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2 text-gray-500">
                <User size={14} className="text-gray-400" />
                <span>{incident.citoyen?.nom || "Inconnu"}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Calendar size={14} className="text-gray-400" />
                <span>
                  {new Date(incident.date_creation).toLocaleDateString(
                    "fr-FR",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </span>
              </div>
              {incident.localisation?.adresse && (
                <div className="flex items-center gap-2 text-gray-500">
                  <MapPin size={14} className="text-gray-400" />
                  <span className="truncate">
                    {incident.localisation.adresse}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Photos */}
          {incident.photos?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Image size={16} /> Photos ({incident.photos.length})
              </h3>
              <div className="relative">
                <img
                  src={incident.photos[photoActive]?.url}
                  alt={`Photo ${photoActive + 1}`}
                  className="w-full h-64 object-cover rounded-xl"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/800x400?text=Photo+indisponible";
                  }}
                />
              </div>
              {incident.photos.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {incident.photos.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setPhotoActive(i)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all
                        ${i === photoActive ? "border-primary-500" : "border-transparent"}`}
                    >
                      <img
                        src={p.url}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/64";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Carte */}
          {coords && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <MapPin size={16} /> Localisation
              </h3>
              <MapViewer
                lat={coords[1]}
                lng={coords[0]}
                titre={incident.titre}
                statut={incident.statut}
              />
              {incident.localisation?.adresse && (
                <p className="text-sm text-gray-500 mt-2">
                  {incident.localisation.adresse}
                </p>
              )}
            </div>
          )}

          {/* Historique des interventions */}
          {incident.interventions?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare size={16} /> Interventions (
                {incident.interventions.length})
              </h3>
              <div className="space-y-3">
                {incident.interventions.map((inv) => (
                  <div
                    key={inv._id}
                    className="p-4 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <User size={14} className="text-primary-700" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {inv.agent?.nom || "Agent"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {inv.agent?.matricule}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`badge text-xs ${
                          inv.statut_intervention === "terminee"
                            ? "bg-green-100 text-green-700"
                            : inv.statut_intervention === "en_cours"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {inv.statut_intervention}
                      </span>
                    </div>
                    {inv.commentaire && (
                      <p className="text-sm text-gray-600">{inv.commentaire}</p>
                    )}
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
                      <span>
                        Début :{" "}
                        {new Date(inv.date_debut).toLocaleDateString("fr-FR")}
                      </span>
                      {inv.duree_minutes && (
                        <span>Durée : {inv.duree_minutes} min</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Colonne latérale */}
        <div className="space-y-5">
          {/* Changer statut (admin/service) */}
          {estRole("admin", "service") && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3">
                Changer le statut
              </h3>
              <div className="space-y-2">
                {["en_attente", "en_cours", "resolu", "rejete"].map((s) => (
                  <button
                    key={s}
                    onClick={() => changerStatut(s)}
                    disabled={incident.statut === s}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all
                      ${
                        incident.statut === s
                          ? "bg-primary-100 text-primary-700 cursor-default"
                          : "hover:bg-gray-50 text-gray-600 border border-gray-200"
                      }`}
                  >
                    {incident.statut === s && "✓ "}
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Historique des statuts */}
          {incident.historique_statut?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3">Historique</h3>
              <div className="space-y-3">
                {incident.historique_statut
                  .slice()
                  .reverse()
                  .map((h, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                        {i < incident.historique_statut.length - 1 && (
                          <div className="w-0.5 flex-1 bg-gray-200 mt-1" />
                        )}
                      </div>
                      <div className="pb-3">
                        <p className="text-xs font-medium text-gray-700">
                          {h.statut?.replace("_", " ")}
                        </p>
                        {h.commentaire && (
                          <p className="text-xs text-gray-500">
                            {h.commentaire}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(h.date).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Info citoyen (admin) */}
          {estRole("admin", "service") && incident.citoyen && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3">Citoyen</h3>
              <div className="space-y-2 text-sm">
                <p className="text-gray-700 font-medium">
                  {incident.citoyen.nom}
                </p>
                <p className="text-gray-500">{incident.citoyen.email}</p>
                {incident.citoyen.telephone && (
                  <p className="text-gray-500">{incident.citoyen.telephone}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <ModalAssignerAgent
          incident={incident}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            charger();
          }}
        />
      )}
    </div>
  );
}
