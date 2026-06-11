import { formatDistanceToNow, format } from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Formate une date en "il y a X minutes" ou "il y a X jours"
 */
export const formatRelative = (date) => {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });
  } catch {
    return "—";
  }
};

/**
 * Formate une date en "12 janvier 2024"
 */
export const formatDate = (date, fmt = "dd MMMM yyyy") => {
  try {
    return format(new Date(date), fmt, { locale: fr });
  } catch {
    return "—";
  }
};

/**
 * Formate une durée en minutes → "2h 30min"
 */
export const formatDuree = (minutes) => {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
};

/**
 * Truncate texte
 */
export const truncate = (str, n = 80) =>
  str && str.length > n ? str.substring(0, n) + "..." : str;

/**
 * Statut incident → libellé FR
 */
export const statutLabel = (statut) =>
  ({
    en_attente: "En attente",
    en_cours: "En cours",
    resolu: "Résolu",
    rejete: "Rejeté",
  })[statut] || statut;

/**
 * Rôle → libellé FR
 */
export const roleLabel = (role) =>
  ({
    citoyen: "Citoyen",
    agent: "Agent Terrain",
    service: "Service Municipal",
    admin: "Administrateur",
  })[role] || role;
