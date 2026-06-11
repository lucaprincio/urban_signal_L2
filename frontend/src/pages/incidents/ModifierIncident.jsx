import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { incidentAPI, categorieAPI } from "../../services/api";
import { ArrowLeft, Save, AlertTriangle, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import MapSelector from "../../components/map/MapSelector";

const PRIORITES = [
  { val: "faible", label: "Faible", color: "#6b7280" },
  { val: "normale", label: "Normale", color: "#3182ce" },
  { val: "haute", label: "Haute", color: "#f59e0b" },
  { val: "urgente", label: "Urgente", color: "#e53e3e" },
];

export default function ModifierIncident() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [sauvegarde, setSauvegarde] = useState(false);
  const [erreurs, setErreurs] = useState({});

  const [form, setForm] = useState({
    titre: "",
    description: "",
    categorie: "",
    priorite: "normale",
    statut: "en_attente",
    localisation: { coordinates: [], adresse: "", quartier: "", ville: "" },
  });

  useEffect(() => {
    const init = async () => {
      try {
        const [incRes, catRes] = await Promise.all([
          incidentAPI.detail(id),
          categorieAPI.liste(),
        ]);
        const inc = incRes.data;
        setForm({
          titre: inc.titre || "",
          description: inc.description || "",
          categorie: inc.categorie?._id || inc.categorie || "",
          priorite: inc.priorite || "normale",
          statut: inc.statut || "en_attente",
          localisation: {
            coordinates: inc.localisation?.coordinates || [],
            adresse: inc.localisation?.adresse || "",
            quartier: inc.localisation?.quartier || "",
            ville: inc.localisation?.ville || "",
          },
        });
        setCategories(catRes.data || []);
      } catch {
        toast.error("Incident non trouvé");
        navigate("/incidents");
      } finally {
        setChargement(false);
      }
    };
    init();
  }, [id]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErreurs((e) => ({ ...e, [k]: "" }));
  };

  const valider = () => {
    const e = {};
    if (!form.titre.trim()) e.titre = "Le titre est requis";
    if (!form.description.trim()) e.description = "La description est requise";
    if (!form.categorie) e.categorie = "La catégorie est requise";
    setErreurs(e);
    return Object.keys(e).length === 0;
  };

  const soumettre = async (e) => {
    e.preventDefault();
    if (!valider()) return;
    setSauvegarde(true);
    try {
      const payload = {
        titre: form.titre,
        description: form.description,
        categorie: form.categorie,
        priorite: form.priorite,
        statut: form.statut,
      };
      if (form.localisation.coordinates?.length === 2) {
        payload.localisation = {
          type: "Point",
          coordinates: form.localisation.coordinates,
          adresse: form.localisation.adresse,
          quartier: form.localisation.quartier,
          ville: form.localisation.ville,
        };
      }
      await incidentAPI.modifier(id, payload);
      toast.success("Incident mis à jour avec succès !");
      navigate(`/incidents/${id}`);
    } catch (err) {
      toast.error(err.message || "Erreur lors de la mise à jour");
    } finally {
      setSauvegarde(false);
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

  const positionCarte =
    form.localisation.coordinates?.length === 2
      ? {
          lat: form.localisation.coordinates[1],
          lng: form.localisation.coordinates[0],
        }
      : null;

  return (
    <div
      style={{
        maxWidth: 720,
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
        <span style={{ fontSize: 13, color: "#718096" }}>Incidents</span>
        <span style={{ color: "#cbd5e0" }}>/</span>
        <span style={{ fontSize: 13, color: "#1a365d", fontWeight: 500 }}>
          Modifier
        </span>
      </div>

      <div>
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#1a365d",
            margin: "0 0 4px",
          }}
        >
          Modifier l'incident
        </h1>
        <p style={{ fontSize: 13, color: "#718096", margin: 0 }}>
          Mettez à jour les informations de ce signalement
        </p>
      </div>

      <form
        onSubmit={soumettre}
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        {/* Titre */}
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: "20px 24px",
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#1a365d",
              margin: "0 0 16px",
            }}
          >
            Informations générales
          </h3>

          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "#374151",
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Titre *
            </label>
            <input
              className={`input ${erreurs.titre ? "input-error" : ""}`}
              placeholder="Titre du signalement"
              value={form.titre}
              onChange={(e) => set("titre", e.target.value)}
              maxLength={150}
            />
            {erreurs.titre && (
              <p style={{ color: "#e53e3e", fontSize: 11, marginTop: 4 }}>
                {erreurs.titre}
              </p>
            )}
            <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>
              {form.titre.length}/150
            </p>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "#374151",
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Description *
            </label>
            <textarea
              className={`input resize-none ${erreurs.description ? "input-error" : ""}`}
              style={{ minHeight: 100 }}
              placeholder="Décrivez le problème en détail..."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={2000}
            />
            {erreurs.description && (
              <p style={{ color: "#e53e3e", fontSize: 11, marginTop: 4 }}>
                {erreurs.description}
              </p>
            )}
          </div>

          {/* Catégorie */}
          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "#374151",
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Catégorie *
            </label>
            <select
              className={`input ${erreurs.categorie ? "input-error" : ""}`}
              value={form.categorie}
              onChange={(e) => set("categorie", e.target.value)}
            >
              <option value="">Sélectionnez une catégorie</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nom}
                </option>
              ))}
            </select>
            {erreurs.categorie && (
              <p style={{ color: "#e53e3e", fontSize: 11, marginTop: 4 }}>
                {erreurs.categorie}
              </p>
            )}
          </div>

          {/* Priorité + Statut */}
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Priorité
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 6,
                }}
              >
                {PRIORITES.map(({ val, label, color }) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => set("priorite", val)}
                    style={{
                      padding: "7px 10px",
                      borderRadius: 9,
                      fontSize: 12,
                      fontWeight: 600,
                      border: `2px solid ${form.priorite === val ? color : "#e2e8f0"}`,
                      background:
                        form.priorite === val ? color + "15" : "#f7fafc",
                      color: form.priorite === val ? color : "#718096",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Statut
              </label>
              <select
                className="input"
                value={form.statut}
                onChange={(e) => set("statut", e.target.value)}
              >
                <option value="en_attente">En attente</option>
                <option value="en_cours">En cours</option>
                <option value="resolu">Résolu</option>
                <option value="rejete">Rejeté</option>
              </select>
            </div>
          </div>
        </div>

        {/* Localisation */}
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            padding: "20px 24px",
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#1a365d",
              margin: "0 0 12px",
            }}
          >
            Localisation
          </h3>
          <MapSelector
            onSelect={(lat, lng, adresse) =>
              set("localisation", {
                ...form.localisation,
                coordinates: [lng, lat],
                adresse,
              })
            }
            position={positionCarte}
          />

          {form.localisation.coordinates?.length === 2 && (
            <div
              style={{
                marginTop: 12,
                padding: "10px 14px",
                background: "#f0fdf4",
                border: "1px solid #86efac",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <CheckCircle size={15} style={{ color: "#38a169" }} />
              <p style={{ fontSize: 12, color: "#14532d", margin: 0 }}>
                {form.localisation.adresse ||
                  `${form.localisation.coordinates[1].toFixed(5)}, ${form.localisation.coordinates[0].toFixed(5)}`}
              </p>
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginTop: 12,
            }}
          >
            <div>
              <label className="label">Quartier</label>
              <input
                className="input"
                placeholder="Ex: Analakely"
                value={form.localisation.quartier}
                onChange={(e) =>
                  set("localisation", {
                    ...form.localisation,
                    quartier: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <label className="label">Ville</label>
              <input
                className="input"
                placeholder="Ex: Antananarivo"
                value={form.localisation.ville}
                onChange={(e) =>
                  set("localisation", {
                    ...form.localisation,
                    ville: e.target.value,
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* Boutons */}
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 20px",
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              background: "#f7fafc",
              color: "#718096",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={sauvegarde}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 24px",
              borderRadius: 10,
              background: "#3182ce",
              border: "none",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              opacity: sauvegarde ? 0.7 : 1,
            }}
          >
            {sauvegarde ? (
              <div
                style={{
                  width: 16,
                  height: 16,
                  border: "2px solid #fff",
                  borderTopColor: "transparent",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
            ) : (
              <Save size={16} />
            )}
            {sauvegarde ? "Sauvegarde..." : "Enregistrer les modifications"}
          </button>
        </div>
      </form>
    </div>
  );
}
