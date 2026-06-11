import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  AlertCircle,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const ROLES = [
  {
    val: "citoyen",
    label: "Citoyen",
    desc: "Signaler et suivre des incidents",
  },
  {
    val: "agent",
    label: "Agent Terrain",
    desc: "Intervenir sur les incidents",
  },
  {
    val: "service",
    label: "Service Municipal",
    desc: "Gérer les interventions",
  },
];

export default function Inscription() {
  const { inscription } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: "",
    email: "",
    mot_de_passe: "",
    role: "citoyen",
    telephone: "",
    adresse: "",
    matricule: "",
    zone_intervention: "",
  });
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await inscription(form);
      toast.success("Compte créé avec succès !");
      navigate("/dashboard");
    } catch (err) {
      setErreur(err.message || "Erreur lors de l'inscription");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <AlertCircle size={24} className="text-primary-700" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">UrbanSignal</h1>
              <p className="text-primary-300 text-sm">Créer un compte</p>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Créer votre compte
          </h2>

          {erreur && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} />
              {erreur}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Choix du rôle */}
            <div>
              <label className="label">Type de compte</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(({ val, label, desc }) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => set("role", val)}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      form.role === val
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {form.role === val && (
                        <CheckCircle size={12} className="text-primary-600" />
                      )}
                      <span className="text-xs font-semibold text-gray-800">
                        {label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Infos de base */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Nom complet</label>
                <div className="relative">
                  <User
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    className="input pl-9"
                    placeholder="Votre nom"
                    value={form.nom}
                    onChange={(e) => set("nom", e.target.value)}
                    required
                  />
                </div>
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
                    value={form.telephone}
                    onChange={(e) => set("telephone", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  className="input pl-9"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  className="input pl-9"
                  placeholder="Minimum 6 caractères"
                  value={form.mot_de_passe}
                  onChange={(e) => set("mot_de_passe", e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </div>

            {form.role === "citoyen" && (
              <div>
                <label className="label">Adresse (optionnel)</label>
                <div className="relative">
                  <MapPin
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    className="input pl-9"
                    placeholder="Votre adresse"
                    value={form.adresse}
                    onChange={(e) => set("adresse", e.target.value)}
                  />
                </div>
              </div>
            )}

            {form.role === "agent" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Matricule</label>
                  <input
                    className="input"
                    placeholder="AGT-XXX"
                    value={form.matricule}
                    onChange={(e) => set("matricule", e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Zone d'intervention</label>
                  <input
                    className="input"
                    placeholder="Ex: Analakely"
                    value={form.zone_intervention}
                    onChange={(e) => set("zone_intervention", e.target.value)}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={chargement}
              className="btn-primary w-full justify-center py-3 mt-2"
            >
              {chargement ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Créer mon compte</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Déjà un compte ?{" "}
            <Link
              to="/connexion"
              className="text-primary-600 font-medium hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
