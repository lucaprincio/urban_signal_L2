import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { authAPI } from "../services/api";
import { User, Mail, Phone, MapPin, Lock, Bell, Save } from "lucide-react";
import toast from "react-hot-toast";

const ROLES = {
  citoyen: "Citoyen",
  agent: "Agent Terrain",
  service: "Service Municipal",
  admin: "Administrateur",
};

export default function Profil() {
  const { utilisateur, mettreAJourUtilisateur } = useAuth();
  const [profil, setProfil] = useState({
    nom: utilisateur?.nom || "",
    telephone: utilisateur?.telephone || "",
    adresse: utilisateur?.adresse || "",
    preferences_notification: utilisateur?.preferences_notification || {
      email: true,
      sms: false,
      push: true,
    },
  });
  const [mdp, setMdp] = useState({ actuel: "", nouveau: "", confirmer: "" });
  const [chargementProfil, setChargementProfil] = useState(false);
  const [chargementMdp, setChargementMdp] = useState(false);

  const sauvegarderProfil = async (e) => {
    e.preventDefault();
    setChargementProfil(true);
    try {
      const res = await authAPI.mettreAJourProfil(profil);
      mettreAJourUtilisateur(res.data);
      toast.success("Profil mis à jour");
    } catch (err) {
      toast.error(err.message || "Erreur");
    } finally {
      setChargementProfil(false);
    }
  };

  const changerMdp = async (e) => {
    e.preventDefault();
    if (mdp.nouveau !== mdp.confirmer)
      return toast.error("Les mots de passe ne correspondent pas");
    if (mdp.nouveau.length < 6) return toast.error("Minimum 6 caractères");
    setChargementMdp(true);
    try {
      await authAPI.changerMotDePasse({
        mot_de_passe_actuel: mdp.actuel,
        nouveau_mot_de_passe: mdp.nouveau,
      });
      toast.success("Mot de passe mis à jour");
      setMdp({ actuel: "", nouveau: "", confirmer: "" });
    } catch (err) {
      toast.error(err.message || "Mot de passe actuel incorrect");
    } finally {
      setChargementMdp(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>

      {/* Avatar */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {utilisateur?.nom?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {utilisateur?.nom}
          </h2>
          <p className="text-gray-500 text-sm">{utilisateur?.email}</p>
          <span className="mt-1 inline-block badge bg-primary-100 text-primary-700 text-xs">
            {ROLES[utilisateur?.role] || utilisateur?.role}
          </span>
        </div>
      </div>

      {/* Informations personnelles */}
      <form onSubmit={sauvegarderProfil} className="card space-y-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <User size={16} /> Informations personnelles
        </h3>

        <div>
          <label className="label">Nom complet</label>
          <div className="relative">
            <User
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              className="input pl-9"
              value={profil.nom}
              onChange={(e) => setProfil({ ...profil, nom: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className="input pl-9 bg-gray-50 cursor-not-allowed"
                value={utilisateur?.email}
                disabled
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              L'email ne peut pas être modifié
            </p>
          </div>
          <div>
            <label className="label">Téléphone</label>
            <div className="relative">
              <Phone
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className="input pl-9"
                placeholder="+261 3X XXX XX"
                value={profil.telephone}
                onChange={(e) =>
                  setProfil({ ...profil, telephone: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        <div>
          <label className="label">Adresse</label>
          <div className="relative">
            <MapPin
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              className="input pl-9"
              placeholder="Votre adresse"
              value={profil.adresse}
              onChange={(e) =>
                setProfil({ ...profil, adresse: e.target.value })
              }
            />
          </div>
        </div>

        {/* Préférences notifications */}
        <div>
          <label className="label flex items-center gap-2">
            <Bell size={14} /> Notifications
          </label>
          <div className="space-y-2">
            {[
              { key: "email", label: "Notifications par email" },
              { key: "sms", label: "Notifications par SMS" },
              { key: "push", label: "Notifications push" },
            ].map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={profil.preferences_notification[key] || false}
                    onChange={(e) =>
                      setProfil({
                        ...profil,
                        preferences_notification: {
                          ...profil.preferences_notification,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="sr-only"
                  />
                  <div
                    className={`w-10 h-5 rounded-full transition-colors ${
                      profil.preferences_notification[key]
                        ? "bg-primary-500"
                        : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                        profil.preferences_notification[key]
                          ? "translate-x-5"
                          : ""
                      }`}
                    />
                  </div>
                </div>
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={chargementProfil}
          className="btn-primary"
        >
          {chargementProfil ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={15} /> Sauvegarder
            </>
          )}
        </button>
      </form>

      {/* Changer mot de passe */}
      <form onSubmit={changerMdp} className="card space-y-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Lock size={16} /> Changer le mot de passe
        </h3>
        {[
          {
            key: "actuel",
            label: "Mot de passe actuel",
            placeholder: "••••••••",
          },
          {
            key: "nouveau",
            label: "Nouveau mot de passe",
            placeholder: "Minimum 6 caractères",
          },
          {
            key: "confirmer",
            label: "Confirmer le nouveau mot de passe",
            placeholder: "••••••••",
          },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="label">{label}</label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="password"
                className="input pl-9"
                placeholder={placeholder}
                value={mdp[key]}
                onChange={(e) => setMdp({ ...mdp, [key]: e.target.value })}
              />
            </div>
          </div>
        ))}
        <button
          type="submit"
          disabled={chargementMdp}
          className="btn-secondary"
        >
          {chargementMdp ? (
            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Lock size={15} /> Changer le mot de passe
            </>
          )}
        </button>
      </form>
    </div>
  );
}
