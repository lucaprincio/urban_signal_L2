import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { incidentAPI } from "../../services/api";
import { MapPin, RefreshCw } from "lucide-react";

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Icônes colorées selon statut
const creerIcone = (couleur) =>
  L.divIcon({
    className: "",
    html: `<div style="
    width:22px;height:22px;background:${couleur};
    border:2.5px solid white;border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    box-shadow:0 2px 6px rgba(0,0,0,0.25);
  "></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -24],
  });

const ICONES_STATUT = {
  en_attente: creerIcone("#f59e0b"),
  en_cours: creerIcone("#3182ce"),
  resolu: creerIcone("#38a169"),
  rejete: creerIcone("#e53e3e"),
};

const LEGENDE = [
  { statut: "en_attente", label: "En attente", couleur: "#f59e0b" },
  { statut: "en_cours", label: "En cours", couleur: "#3182ce" },
  { statut: "resolu", label: "Résolu", couleur: "#38a169" },
  { statut: "rejete", label: "Rejeté", couleur: "#e53e3e" },
];

function FitBounds({ incidents }) {
  const map = useMap();
  useEffect(() => {
    const pts = incidents
      .filter((i) => i.localisation?.coordinates?.length === 2)
      .map((i) => [
        i.localisation.coordinates[1],
        i.localisation.coordinates[0],
      ]);
    if (pts.length > 0) {
      try {
        map.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
      } catch {}
    }
  }, [incidents, map]);
  return null;
}

export default function CarteGlobale({ hauteur = "320px", filtreStatut = "" }) {
  const [incidents, setIncidents] = useState([]);
  const [chargement, setChargement] = useState(true);
  // Centre par défaut : Antananarivo
  const centre = [-18.9137, 47.5361];

  const charger = async () => {
    setChargement(true);
    try {
      const params = { lat: centre[0], lng: centre[1], rayon: 50 };
      if (filtreStatut) params.statut = filtreStatut;
      const res = await incidentAPI.carte(params);
      setIncidents(res.data || []);
    } catch {
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, [filtreStatut]);

  const incidentsFiltres = filtreStatut
    ? incidents.filter((i) => i.statut === filtreStatut)
    : incidents;

  return (
    <div style={{ position: "relative" }}>
      {chargement && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255,255,255,0.8)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 12,
          }}
        >
          <RefreshCw
            size={22}
            style={{ color: "#3182ce", animation: "spin 1s linear infinite" }}
          />
          <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
        </div>
      )}

      <MapContainer
        center={centre}
        zoom={12}
        style={{ height: hauteur, width: "100%", borderRadius: 12, zIndex: 0 }}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {incidentsFiltres.map((inc) => {
          const coords = inc.localisation?.coordinates;
          if (!coords?.length) return null;
          return (
            <Marker
              key={inc._id}
              position={[coords[1], coords[0]]}
              icon={ICONES_STATUT[inc.statut] || ICONES_STATUT.en_attente}
            >
              <Popup maxWidth={220}>
                <div>
                  <p
                    style={{
                      fontWeight: 600,
                      fontSize: 13,
                      margin: "0 0 4px",
                      color: "#1a365d",
                    }}
                  >
                    {inc.titre}
                  </p>
                  {inc.categorie?.nom && (
                    <p
                      style={{
                        fontSize: 11,
                        color: "#718096",
                        margin: "0 0 6px",
                      }}
                    >
                      {inc.categorie.nom}
                    </p>
                  )}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        padding: "2px 8px",
                        borderRadius: 6,
                        fontWeight: 600,
                        background:
                          LEGENDE.find((l) => l.statut === inc.statut)
                            ?.couleur + "20",
                        color: LEGENDE.find((l) => l.statut === inc.statut)
                          ?.couleur,
                      }}
                    >
                      {inc.statut?.replace("_", " ")}
                    </span>
                    <Link
                      to={`/incidents/${inc._id}`}
                      style={{
                        fontSize: 11,
                        color: "#3182ce",
                        textDecoration: "none",
                        fontWeight: 500,
                      }}
                    >
                      Voir →
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {incidentsFiltres.length > 0 && (
          <FitBounds incidents={incidentsFiltres} />
        )}
      </MapContainer>

      {/* Légende flottante */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 12,
          zIndex: 999,
          background: "rgba(255,255,255,0.95)",
          borderRadius: 10,
          padding: "8px 12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          backdropFilter: "blur(4px)",
        }}
      >
        <p
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: "#64748b",
            margin: "0 0 6px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Légende
        </p>
        {LEGENDE.map(({ statut, label, couleur }) => (
          <div
            key={statut}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 3,
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: couleur,
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: 11, color: "#374151" }}>{label}</span>
            <span
              style={{
                fontSize: 11,
                color: "#94a3b8",
                marginLeft: "auto",
                paddingLeft: 8,
              }}
            >
              {incidentsFiltres.filter((i) => i.statut === statut).length}
            </span>
          </div>
        ))}
        <div
          style={{
            borderTop: "1px solid #f1f5f9",
            marginTop: 4,
            paddingTop: 4,
          }}
        >
          <span style={{ fontSize: 10, color: "#94a3b8" }}>
            Total : {incidentsFiltres.length} incident
            {incidentsFiltres.length > 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
