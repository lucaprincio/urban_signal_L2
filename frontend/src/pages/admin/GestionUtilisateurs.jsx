// ─── GestionUtilisateurs.jsx ──────────────────────────────────────────────────
import { useState, useEffect, useCallback } from "react";
import { userAPI } from "../../services/api";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const ROLES = ["citoyen", "agent", "service", "admin"];
const ROLE_COLORS = {
  citoyen: "bg-blue-100 text-blue-700",
  agent: "bg-orange-100 text-orange-700",
  service: "bg-purple-100 text-purple-700",
  admin: "bg-red-100 text-red-700",
};

export default function GestionUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [total, setTotal] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [filtres, setFiltres] = useState({
    recherche: "",
    role: "",
    page: 1,
    limite: 20,
  });

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const params = {};
      if (filtres.recherche) params.recherche = filtres.recherche;
      if (filtres.role) params.role = filtres.role;
      params.page = filtres.page;
      params.limite = filtres.limite;
      const res = await userAPI.liste(params);
      setUtilisateurs(res.data || []);
      setTotal(res.total || 0);
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setChargement(false);
    }
  }, [filtres]);

  useEffect(() => {
    charger();
  }, [charger]);

  const setFiltre = (k, v) => setFiltres((f) => ({ ...f, [k]: v, page: 1 }));

  const toggleStatut = async (id, estActif) => {
    try {
      await userAPI.changerStatut(id, { est_actif: !estActif });
      toast.success(`Utilisateur ${!estActif ? "activé" : "désactivé"}`);
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  const changerRole = async (id, role) => {
    try {
      await userAPI.changerRole(id, { role });
      toast.success("Rôle mis à jour");
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await userAPI.supprimer(id);
      toast.success("Utilisateur supprimé");
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
          <p className="text-gray-500 text-sm">
            {total} utilisateur{total > 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={charger} className="btn-secondary">
          <RefreshCw size={15} className={chargement ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Filtres */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              className="input pl-9"
              placeholder="Rechercher par nom ou email..."
              value={filtres.recherche}
              onChange={(e) => setFiltre("recherche", e.target.value)}
            />
          </div>
          <select
            className="input sm:w-44"
            value={filtres.role}
            onChange={(e) => setFiltre("role", e.target.value)}
          >
            <option value="">Tous les rôles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tableau */}
      <div className="card p-0 overflow-hidden">
        {chargement ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th className="hidden md:table-cell">Téléphone</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th className="hidden lg:table-cell">Inscription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {utilisateurs.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-sm font-semibold flex-shrink-0">
                          {u.nom?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{u.nom}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell text-gray-500">
                      {u.telephone || "—"}
                    </td>
                    <td>
                      <select
                        className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${ROLE_COLORS[u.role]}`}
                        value={u.role}
                        onChange={(e) => changerRole(u._id, e.target.value)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span
                        className={`badge ${u.est_actif ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {u.est_actif ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell text-xs text-gray-500">
                      {new Date(u.date_creation).toLocaleDateString("fr-FR")}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Link
                          to={`/utilisateurs/${u._id}`}
                          className="btn-ghost btn-sm p-2 text-primary-600"
                          title="Voir détail"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => toggleStatut(u._id, u.est_actif)}
                          className={`btn-ghost btn-sm p-2 ${u.est_actif ? "text-amber-600" : "text-green-600"}`}
                          title={u.est_actif ? "Désactiver" : "Activer"}
                        >
                          {u.est_actif ? (
                            <UserX size={14} />
                          ) : (
                            <UserCheck size={14} />
                          )}
                        </button>
                        <button
                          onClick={() => supprimer(u._id)}
                          className="btn-ghost btn-sm p-2 text-red-500"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
