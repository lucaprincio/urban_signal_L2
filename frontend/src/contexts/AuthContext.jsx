import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  // Charger l'utilisateur depuis localStorage au démarrage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      try {
        setUtilisateur(JSON.parse(userData));
      } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    setChargement(false);
  }, []);

  const connexion = useCallback(async (email, motDePasse) => {
    const res = await authAPI.connexion({ email, mot_de_passe: motDePasse });
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.data));
    setUtilisateur(res.data);
    return res.data;
  }, []);

  const inscription = useCallback(async (donnees) => {
    const res = await authAPI.inscription(donnees);
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.data));
    setUtilisateur(res.data);
    return res.data;
  }, []);

  const deconnexion = useCallback(async () => {
    try {
      await authAPI.deconnexion();
    } catch {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUtilisateur(null);
    toast.success("Déconnexion réussie");
  }, []);

  const mettreAJourUtilisateur = useCallback(
    (donnees) => {
      const maj = { ...utilisateur, ...donnees };
      setUtilisateur(maj);
      localStorage.setItem("user", JSON.stringify(maj));
    },
    [utilisateur],
  );

  const estRole = useCallback(
    (...roles) => {
      return utilisateur && roles.includes(utilisateur.role);
    },
    [utilisateur],
  );

  return (
    <AuthContext.Provider
      value={{
        utilisateur,
        chargement,
        connexion,
        inscription,
        deconnexion,
        mettreAJourUtilisateur,
        estRole,
        estConnecte: !!utilisateur,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return context;
};
