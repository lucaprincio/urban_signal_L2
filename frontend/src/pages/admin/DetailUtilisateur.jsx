import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { userAPI, incidentAPI, interventionAPI } from "../../services/api";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  Briefcase,
  UserCheck,
  UserX,
  Trash2,
  Edit3,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

const ROLE_CONFIG = {
  citoyen: {
    label: "Citoyen",
    bg: "#eff6ff",
    color: "#1e40af",
    border: "#93c5fd",
  },
  agent: {
    label: "Agent Terrain",
    bg: "#fff7ed",
    color: "#9a3412",
    border: "#fdba74",
  },
  service: {
    label: "Service Municipal",
    bg: "#faf5ff",
    color: "#6b21a8",
    border: "#c084fc",
  },
  admin: {
    label: "Administrateur",
    bg: "#fef2f2",
    color: "#7f1d1d",
    border: "#fca5a5",
  },
};

function InfoLigne({ icone: Icone, label, valeur }) {
  if (!valeur) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: "10px 0",
        borderBottom: "1px solid #f1f5f9",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: "#f7fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icone size={15} style={{ color: "#3182ce" }} />
      </div>
      <div>
        <p
          style={{
            fontSize: 11,
            color: "#718096",
            margin: "0 0 2px",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            fontWeight: 600,
          }}
        >
          {label}
        </p>
        <p
          style={{ fontSize: 14, color: "#1f2937", margin: 0, fontWeight: 500 }}
        >
          {valeur}
        </p>
      </div>
    </div>
  );
}

function StatMini({ titre, valeur, icone: Icone, couleur, bg }) {
  return (
    <div
      style={{
        background: bg,
        borderRadius: 12,
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: "50%",
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        }}
      >
        <Icone size={18} style={{ color: couleur }} />
      </div>
      <div>
        <p
          style={{ fontSize: 22, fontWeight: 700, color: "#1a365d", margin: 0 }}
        >
          {valeur ?? "—"}
        </p>
        <p style={{ fontSize: 12, color: "#718096", margin: 0 }}>{titre}</p>
      </div>
    </div>
  );
}

export default function DetailUtilisateur() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [utilisateur, setUtilisateur] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [editRole, setEditRole] = useState(false);
  const [nouveauRole, setNouveauRole] = useState("");

  const charger = async () => {
    setChargement(true);
    try {
      // Charger l'utilisateur via la liste avec recherche par ID
      const res = await userAPI.liste({ limite: 1, recherche: id });
      // Chercher dans tous les utilisateurs
      const all = await userAPI.liste({ limite: 200 });
      const u = (all.data || []).find((u) => u._id === id);
      if (!u) {
        toast.error("Utilisateur non trouvé");
        navigate("/utilisateurs");
        return;
      }
      setUtilisateur(u);
      setNouveauRole(u.role);

      // Charger ses incidents si citoyen
      if (u.role === "citoyen") {
        const inc = await incidentAPI.liste({ citoyen: id, limite: 10 });
        setIncidents(inc.data || []);
      }
    } catch {
      toast.error("Erreur de chargement");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, [id]);

  const toggleStatut = async () => {
    try {
      await userAPI.changerStatut(id, { est_actif: !utilisateur.est_actif });
      toast.success(
        `Compte ${!utilisateur.est_actif ? "activé" : "désactivé"}`,
      );
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  const sauvegarderRole = async () => {
    try {
      await userAPI.changerRole(id, { role: nouveauRole });
      toast.success("Rôle mis à jour");
      setEditRole(false);
      charger();
    } catch {
      toast.error("Erreur");
    }
  };

  const supprimer = async () => {
    if (!window.confirm("Supprimer définitivement cet utilisateur ?")) return;
    try {
      await userAPI.supprimer(id);
      toast.success("Utilisateur supprimé");
      navigate("/utilisateurs");
    } catch {
      toast.error("Erreur");
    }
  };

  if (chargement)
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "4rem 0" }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            border: "4px solid #3182ce",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );

  if (!utilisateur) return null;

  const roleConf = ROLE_CONFIG[utilisateur.role] || ROLE_CONFIG.citoyen;

  return (
    <div
      style={{
        maxWidth: 900,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            padding: "6px 12px",
            color: "#718096",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={15} /> Retour
        </button>
        <span style={{ color: "#cbd5e0" }}>/</span>
        <Link
          to="/utilisateurs"
          style={{ fontSize: 13, color: "#718096", textDecoration: "none" }}
        >
          Utilisateurs
        </Link>
        <span style={{ color: "#cbd5e0" }}>/</span>
        <span style={{ fontSize: 13, color: "#1a365d", fontWeight: 500 }}>
          {utilisateur.nom}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "320px 1fr",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Colonne gauche : profil */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Card profil */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              overflow: "hidden",
            }}
          >
            {/* Bandeau couleur */}
            <div
              style={{
                background: `linear-gradient(135deg, #1a365d, #2b6cb0)`,
                padding: "24px 0 40px",
                textAlign: "center",
              }}
            />
            <div
              style={{
                padding: "0 20px 20px",
                marginTop: -32,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "#3182ce",
                  border: "3px solid #fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 12px",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#fff",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                }}
              >
                {utilisateur.nom?.charAt(0)?.toUpperCase()}
              </div>
              <h2
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#1a365d",
                  margin: "0 0 6px",
                }}
              >
                {utilisateur.nom}
              </h2>
              <p style={{ fontSize: 13, color: "#718096", margin: "0 0 10px" }}>
                {utilisateur.email}
              </p>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 14px",
                  borderRadius: 20,
                  background: roleConf.bg,
                  color: roleConf.color,
                  border: `1px solid ${roleConf.border}`,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {roleConf.label}
              </span>
              {/* Statut actif/inactif */}
              <div style={{ marginTop: 10 }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "3px 10px",
                    borderRadius: 20,
                    background: utilisateur.est_actif ? "#f0fdf4" : "#fef2f2",
                    color: utilisateur.est_actif ? "#14532d" : "#7f1d1d",
                    border: `1px solid ${utilisateur.est_actif ? "#86efac" : "#fca5a5"}`,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {utilisateur.est_actif
                    ? "● Compte actif"
                    : "● Compte désactivé"}
                </span>
              </div>
            </div>

            {/* Informations */}
            <div style={{ padding: "4px 20px 20px" }}>
              <InfoLigne
                icone={Mail}
                label="Email"
                valeur={utilisateur.email}
              />
              <InfoLigne
                icone={Phone}
                label="Téléphone"
                valeur={utilisateur.telephone}
              />
              <InfoLigne
                icone={MapPin}
                label="Adresse"
                valeur={utilisateur.adresse}
              />
              {utilisateur.matricule && (
                <InfoLigne
                  icone={Shield}
                  label="Matricule"
                  valeur={utilisateur.matricule}
                />
              )}
              {utilisateur.zone_intervention && (
                <InfoLigne
                  icone={MapPin}
                  label="Zone d'intervention"
                  valeur={utilisateur.zone_intervention}
                />
              )}
              <InfoLigne
                icone={Calendar}
                label="Inscrit le"
                valeur={new Date(utilisateur.date_creation).toLocaleDateString(
                  "fr-FR",
                  { day: "numeric", month: "long", year: "numeric" },
                )}
              />
              {utilisateur.derniere_connexion && (
                <InfoLigne
                  icone={Clock}
                  label="Dernière connexion"
                  valeur={new Date(
                    utilisateur.derniere_connexion,
                  ).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                />
              )}
            </div>
          </div>

          {/* Actions */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <p
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#1a365d",
                margin: "0 0 4px",
              }}
            >
              Actions
            </p>

            {/* Changer le rôle */}
            {!editRole ? (
              <button
                onClick={() => setEditRole(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "9px 14px",
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                  background: "#f7fafc",
                  color: "#374151",
                  fontSize: 13,
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#ebf4ff")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "#f7fafc")
                }
              >
                <Edit3 size={15} style={{ color: "#3182ce" }} /> Changer le rôle
              </button>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <select
                  value={nouveauRole}
                  onChange={(e) => setNouveauRole(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    borderRadius: 9,
                    border: "1px solid #e2e8f0",
                    fontSize: 13,
                    color: "#1f2937",
                  }}
                >
                  {["citoyen", "agent", "service", "admin"].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  onClick={sauvegarderRole}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 9,
                    background: "#3182ce",
                    border: "none",
                    color: "#fff",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  OK
                </button>
                <button
                  onClick={() => setEditRole(false)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 9,
                    background: "#f7fafc",
                    border: "1px solid #e2e8f0",
                    color: "#718096",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* Activer / Désactiver */}
            <button
              onClick={toggleStatut}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 10,
                border: `1px solid ${utilisateur.est_actif ? "#fed7aa" : "#bbf7d0"}`,
                background: utilisateur.est_actif ? "#fff7ed" : "#f0fdf4",
                color: utilisateur.est_actif ? "#9a3412" : "#14532d",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {utilisateur.est_actif ? (
                <>
                  <UserX size={15} /> Désactiver le compte
                </>
              ) : (
                <>
                  <UserCheck size={15} /> Activer le compte
                </>
              )}
            </button>

            {/* Supprimer */}
            <button
              onClick={supprimer}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 10,
                border: "1px solid #fca5a5",
                background: "#fef2f2",
                color: "#7f1d1d",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <Trash2 size={15} /> Supprimer définitivement
            </button>
          </div>
        </div>

        {/* Colonne droite : activité */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Stats */}
          {utilisateur.role === "citoyen" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 12,
              }}
            >
              <StatMini
                titre="Signalements"
                valeur={incidents.length}
                icone={AlertTriangle}
                couleur="#3182ce"
                bg="#ebf4ff"
              />
              <StatMini
                titre="Résolus"
                valeur={incidents.filter((i) => i.statut === "resolu").length}
                icone={CheckCircle}
                couleur="#38a169"
                bg="#f0fdf4"
              />
              <StatMini
                titre="En cours"
                valeur={incidents.filter((i) => i.statut === "en_cours").length}
                icone={TrendingUp}
                couleur="#2b6cb0"
                bg="#eff6ff"
              />
              <StatMini
                titre="En attente"
                valeur={
                  incidents.filter((i) => i.statut === "en_attente").length
                }
                icone={Clock}
                couleur="#f59e0b"
                bg="#fffbeb"
              />
            </div>
          )}

          {/* Incidents récents (citoyen) */}
          {utilisateur.role === "citoyen" && (
            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#1a365d",
                    margin: 0,
                  }}
                >
                  Signalements de l'utilisateur
                </p>
              </div>
              {incidents.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "#94a3b8",
                  }}
                >
                  <AlertTriangle
                    size={28}
                    style={{ marginBottom: 8, opacity: 0.4 }}
                  />
                  <p style={{ fontSize: 13, margin: 0 }}>Aucun signalement</p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f7fafc" }}>
                        {["Titre", "Statut", "Date"].map((h) => (
                          <th
                            key={h}
                            style={{
                              padding: "9px 14px",
                              textAlign: "left",
                              fontSize: 10,
                              fontWeight: 700,
                              color: "#64748b",
                              textTransform: "uppercase",
                              letterSpacing: ".05em",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            {h}
                          </th>
                        ))}
                        <th
                          style={{
                            padding: "9px 14px",
                            borderBottom: "1px solid #e2e8f0",
                            width: 50,
                          }}
                        />
                      </tr>
                    </thead>
                    <tbody>
                      {incidents.map((inc, idx) => (
                        <tr
                          key={inc._id}
                          style={{
                            background: idx % 2 === 0 ? "#fff" : "#f7fafc",
                          }}
                        >
                          <td
                            style={{
                              padding: "10px 14px",
                              borderBottom: "1px solid #f1f5f9",
                              fontSize: 13,
                              fontWeight: 500,
                              color: "#1f2937",
                            }}
                          >
                            <span
                              style={{
                                display: "block",
                                maxWidth: 240,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {inc.titre}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: "10px 14px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            {(() => {
                              const MAP = {
                                en_attente: ["#fffbeb", "#92400e", "#fcd34d"],
                                en_cours: ["#eff6ff", "#1e40af", "#93c5fd"],
                                resolu: ["#f0fdf4", "#14532d", "#86efac"],
                                rejete: ["#fef2f2", "#7f1d1d", "#fca5a5"],
                              };
                              const [bg, col, bdr] = MAP[inc.statut] || [
                                "#f3f4f6",
                                "#374151",
                                "#d1d5db",
                              ];
                              return (
                                <span
                                  style={{
                                    padding: "2px 9px",
                                    borderRadius: 7,
                                    background: bg,
                                    color: col,
                                    border: `1px solid ${bdr}`,
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  {inc.statut?.replace("_", " ")}
                                </span>
                              );
                            })()}
                          </td>
                          <td
                            style={{
                              padding: "10px 14px",
                              borderBottom: "1px solid #f1f5f9",
                              fontSize: 12,
                              color: "#718096",
                            }}
                          >
                            {new Date(inc.date_creation).toLocaleDateString(
                              "fr-FR",
                            )}
                          </td>
                          <td
                            style={{
                              padding: "10px 14px",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <Link
                              to={`/incidents/${inc._id}`}
                              style={{
                                fontSize: 11,
                                color: "#3182ce",
                                textDecoration: "none",
                                padding: "3px 8px",
                                border: "1px solid #bee3f8",
                                borderRadius: 6,
                                background: "#ebf8ff",
                              }}
                            >
                              Voir
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Info agent */}
          {utilisateur.role === "agent" && (
            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                padding: "18px 20px",
              }}
            >
              <p
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#1a365d",
                  margin: "0 0 16px",
                }}
              >
                Informations agent
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <StatMini
                  titre="Matricule"
                  valeur={utilisateur.matricule || "—"}
                  icone={Shield}
                  couleur="#9f7aea"
                  bg="#faf5ff"
                />
                <StatMini
                  titre="Zone d'intervention"
                  valeur={utilisateur.zone_intervention || "—"}
                  icone={MapPin}
                  couleur="#3182ce"
                  bg="#ebf4ff"
                />
              </div>
            </div>
          )}

          {/* Préférences notifications */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "18px 20px",
            }}
          >
            <p
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#1a365d",
                margin: "0 0 14px",
              }}
            >
              Préférences de notification
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[
                { key: "email", label: "Email" },
                { key: "sms", label: "SMS" },
                { key: "push", label: "Push" },
              ].map(({ key, label }) => {
                const actif = utilisateur.preferences_notification?.[key];
                return (
                  <span
                    key={key}
                    style={{
                      padding: "4px 12px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      background: actif ? "#f0fdf4" : "#f7fafc",
                      color: actif ? "#14532d" : "#94a3b8",
                      border: `1px solid ${actif ? "#86efac" : "#e2e8f0"}`,
                    }}
                  >
                    {actif ? "✓ " : "✗ "}
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
