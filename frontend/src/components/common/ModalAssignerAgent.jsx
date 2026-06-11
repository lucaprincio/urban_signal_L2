import { useState, useEffect } from "react";
import { userAPI, interventionAPI } from "../../services/api";
import { X, User, MapPin, Calendar, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function ModalAssignerAgent({ incident, onClose, onSuccess }) {
  const [agents, setAgents] = useState([]);
  const [agentSelectionne, setAgentSelectionne] = useState("");
  const [dateDebut, setDateDebut] = useState(
    new Date().toISOString().slice(0, 16),
  );
  const [commentaire, setCommentaire] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    userAPI
      .agents()
      .then((r) => setAgents(r.data || []))
      .catch(() => {});
  }, []);

  const soumettre = async () => {
    if (!agentSelectionne) return toast.error("Sélectionnez un agent");
    setChargement(true);
    try {
      await interventionAPI.creer({
        incident: incident._id,
        agent: agentSelectionne,
        date_debut: dateDebut,
        commentaire,
      });
      toast.success("Agent assigné avec succès !");
      onSuccess();
    } catch (err) {
      toast.error(err.message || "Erreur lors de l'assignation");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Assigner un agent
            </h3>
            <p className="text-sm text-gray-500 mt-0.5 truncate max-w-sm">
              {incident.titre}
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Sélection agent */}
          <div>
            <label className="label">Agent de terrain *</label>
            {agents.length === 0 ? (
              <p className="text-sm text-gray-400 p-3 bg-gray-50 rounded-lg">
                Aucun agent disponible
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {agents.map((agent) => (
                  <button
                    key={agent._id}
                    type="button"
                    onClick={() => setAgentSelectionne(agent._id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all
                      ${
                        agentSelectionne === agent._id
                          ? "border-primary-500 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User size={16} className="text-primary-700" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {agent.nom}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        {agent.matricule && <span>{agent.matricule}</span>}
                        {agent.zone_intervention && (
                          <span className="flex items-center gap-1">
                            <MapPin size={10} /> {agent.zone_intervention}
                          </span>
                        )}
                      </div>
                    </div>
                    {agentSelectionne === agent._id && (
                      <CheckCircle
                        size={16}
                        className="text-primary-600 ml-auto flex-shrink-0"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date de début */}
          <div>
            <label className="label">Date d'intervention prévue *</label>
            <div className="relative">
              <Calendar
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="datetime-local"
                className="input pl-9"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
          </div>

          {/* Commentaire */}
          <div>
            <label className="label">Instructions (optionnel)</label>
            <textarea
              className="input resize-none h-20"
              placeholder="Instructions pour l'agent..."
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="btn-secondary flex-1">
            Annuler
          </button>
          <button
            onClick={soumettre}
            disabled={chargement || !agentSelectionne}
            className="btn-primary flex-1 justify-center disabled:opacity-50"
          >
            {chargement ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle size={16} /> Assigner
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
