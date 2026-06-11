import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

// Intercepteur: ajouter le token JWT
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Intercepteur: gérer les erreurs globalement
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/connexion";
    }
    return Promise.reject(
      error.response?.data || { message: "Erreur serveur" },
    );
  },
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  inscription: (data) => API.post("/auth/register", data),
  connexion: (data) => API.post("/auth/login", data),
  moi: () => API.get("/auth/me"),
  mettreAJourProfil: (data) => API.put("/auth/updateprofile", data),
  changerMotDePasse: (data) => API.put("/auth/updatepassword", data),
  deconnexion: () => API.post("/auth/logout"),
};

// ─── Incidents ───────────────────────────────────────────────────────────────
export const incidentAPI = {
  liste: (params) => API.get("/incidents", { params }),
  carte: (params) => API.get("/incidents/carte", { params }),
  detail: (id) => API.get(`/incidents/${id}`),
  creer: (data) => API.post("/incidents", data),
  modifier: (id, data) => API.put(`/incidents/${id}`, data),
  supprimer: (id) => API.delete(`/incidents/${id}`),
  ajouterPhoto: (id, data) => API.post(`/incidents/${id}/photos`, data),
};

// ─── Catégories ──────────────────────────────────────────────────────────────
export const categorieAPI = {
  liste: () => API.get("/categories"),
  detail: (id) => API.get(`/categories/${id}`),
  creer: (data) => API.post("/categories", data),
  modifier: (id, data) => API.put(`/categories/${id}`, data),
  supprimer: (id) => API.delete(`/categories/${id}`),
};

// ─── Interventions ───────────────────────────────────────────────────────────
export const interventionAPI = {
  liste: () => API.get("/interventions"),
  missions: () => API.get("/interventions/mes-missions"),
  creer: (data) => API.post("/interventions", data),
  modifier: (id, data) => API.put(`/interventions/${id}`, data),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notifAPI = {
  liste: () => API.get("/notifications"),
  lire: (id) => API.put(`/notifications/${id}/lire`),
  lireTout: () => API.put("/notifications/lire-tout"),
  supprimer: (id) => API.delete(`/notifications/${id}`),
};

// ─── Statistiques ────────────────────────────────────────────────────────────
export const statsAPI = {
  dashboard: () => API.get("/stats/dashboard"),
  citoyen: () => API.get("/stats/citoyen"),
};

// ─── Utilisateurs (admin) ────────────────────────────────────────────────────
export const userAPI = {
  liste: (params) => API.get("/users", { params }),
  agents: () => API.get("/users/agents"),
  changerStatut: (id, data) => API.put(`/users/${id}/statut`, data),
  changerRole: (id, data) => API.put(`/users/${id}/role`, data),
  supprimer: (id) => API.delete(`/users/${id}`),
};

// ─── Rapports ────────────────────────────────────────────────────────────────
export const rapportAPI = {
  incidents: (params) => API.get("/reports/incidents", { params }),
};

export default API;
