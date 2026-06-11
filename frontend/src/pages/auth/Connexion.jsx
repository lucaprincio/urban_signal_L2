// ─── Connexion.jsx ──────────────────────────────────────────────────────────
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { AlertCircle, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function Connexion() {
  const { connexion } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", mot_de_passe: "" });
  const [showPass, setShowPass] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      await connexion(form.email, form.mot_de_passe);
      toast.success("Connexion réussie !");
      navigate("/dashboard");
    } catch (err) {
      setErreur(err.message || "Identifiants incorrects");
    } finally {
      setChargement(false);
    }
  };

  // Remplir avec un compte de test
  const remplirTest = (role) => {
    const comptes = {
      admin: { email: "admin@urbansignal.mg", mot_de_passe: "Admin@2024" },
      agent: { email: "agent@urbansignal.mg", mot_de_passe: "Agent@2024" },
      service: {
        email: "voirie@antananarivo.mg",
        mot_de_passe: "Service@2024",
      },
      citoyen: {
        email: "citoyen@urbansignal.mg",
        mot_de_passe: "Citoyen@2024",
      },
    };
    setForm(comptes[role]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <AlertCircle size={24} className="text-primary-700" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">UrbanSignal</h1>
              <p className="text-primary-300 text-sm">Madagascar</p>
            </div>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Connexion</h2>
            <p className="text-gray-500 text-sm mt-1">
              Bienvenue ! Entrez vos identifiants pour continuer.
            </p>
          </div>

          {erreur && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} />
              {erreur}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Adresse email</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  className="input pl-9"
                  placeholder="vous@exemple.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type={showPass ? "text" : "password"}
                  className="input pl-9 pr-10"
                  placeholder="••••••••"
                  value={form.mot_de_passe}
                  onChange={(e) =>
                    setForm({ ...form, mot_de_passe: e.target.value })
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={chargement}
              className="btn-primary w-full justify-center py-3"
            >
              {chargement ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Comptes de test */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-2 font-medium">
              Comptes de démonstration :
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {["admin", "service", "agent", "citoyen"].map((role) => (
                <button
                  key={role}
                  onClick={() => remplirTest(role)}
                  className="text-xs py-1.5 px-2 bg-white border border-gray-200 rounded-lg hover:bg-primary-50 hover:border-primary-200 transition-colors capitalize font-medium text-gray-600"
                >
                  {role === "service"
                    ? "Service"
                    : role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Pas encore de compte ?{" "}
            <Link
              to="/inscription"
              className="text-primary-600 font-medium hover:underline"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
