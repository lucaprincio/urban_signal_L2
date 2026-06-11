import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { incidentAPI, categorieAPI } from "../../services/api";
import {
  MapPin,
  Filter,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";

// Fix icônes Leaflet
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
const createIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="
    width: 28px; height: 28px; background: ${color}; border: 3px solid white;
    border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });

const ICONES_STATUT = {
  en_attente: createIcon("#F6AD55"),
  en_cours: createIcon("#4299E1"),
  resolu: createIcon("#48BB78"),
  rejete: createIcon("#FC8181"),
};

const LEGENDE = [
  { statut: "en_attente", label: "En attente", color: "#F6AD55", icon: Clock },
  { statut: "en_cours", label: "En cours", color: "#4299E1", icon: TrendingUp },
  { statut: "resolu", label: "Résolu", color: "#48BB78", icon: CheckCircle },
  { statut: "rejete", label: "Rejeté", color: "#FC8181", icon: AlertTriangle },
];

function CentreVue({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 13);
  }, [center, map]);
  return null;
}

export default function CarteIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [filtres, setFiltres] = useState({ statut: "", categorie: "" });
  const [showFiltres, setShowFiltres] = useState(false);
  const [incidentSelectionne, setIncidentSelectionne] = useState(null);
  // Centre : Antananarivo par défaut
  const centre = [-18.9137, 47.5361];

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const params = { lat: centre[0], lng: centre[1], rayon: 50 };
      if (filtres.statut) params.statut = filtres.statut;
      const res = await incidentAPI.carte(params);
      // Filtrer côté client si besoin
      let data = res.data || [];
      if (filtres.statut)
        data = data.filter((i) => i.statut === filtres.statut);
      if (filtres.categorie)
        data = data.filter((i) => i.categorie?._id === filtres.categorie);
      setIncidents(data);
    } catch {
      toast.error("Erreur de chargement de la carte");
    } finally {
      setChargement(false);
    }
  }, [filtres]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    categorieAPI
      .liste()
      .then((r) => setCategories(r.data || []))
      .catch(() => {});
  }, []);

  const setFiltre = (k, v) => setFiltres((f) => ({ ...f, [k]: v }));

  const compterParStatut = (statut) =>
    incidents.filter((i) => i.statut === statut).length;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Carte des incidents
          </h1>
          <p className="text-gray-500 text-sm">
            {incidents.length} incident{incidents.length > 1 ? "s" : ""} affiché
            {incidents.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFiltres(!showFiltres)}
            className="btn-secondary"
          >
            <Filter size={15} /> Filtres
          </button>
          <button
            onClick={charger}
            disabled={chargement}
            className="btn-secondary"
          >
            <RefreshCw size={15} className={chargement ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Filtres */}
      {showFiltres && (
        <div className="card p-4 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Statut</label>
              <select
                className="input"
                value={filtres.statut}
                onChange={(e) => setFiltre("statut", e.target.value)}
              >
                <option value="">Tous les statuts</option>
                <option value="en_attente">En attente</option>
                <option value="en_cours">En cours</option>
                <option value="resolu">Résolu</option>
                <option value="rejete">Rejeté</option>
              </select>
            </div>
            <div>
              <label className="label">Catégorie</label>
              <select
                className="input"
                value={filtres.categorie}
                onChange={(e) => setFiltre("categorie", e.target.value)}
              >
                <option value="">Toutes les catégories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Compteurs rapides */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {LEGENDE.map(({ statut, label, color, icon: Icon }) => (
          <button
            key={statut}
            onClick={() =>
              setFiltre("statut", filtres.statut === statut ? "" : statut)
            }
            className={`card p-3 flex items-center gap-3 transition-all cursor-pointer
              ${filtres.statut === statut ? "ring-2 ring-offset-1" : ""}`}
            style={filtres.statut === statut ? { ringColor: color } : {}}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: color + "20" }}
            >
              <Icon size={16} style={{ color }} />
            </div>
            <div className="text-left">
              <p className="text-lg font-bold text-gray-900">
                {compterParStatut(statut)}
              </p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Carte principale */}
        <div
          className="lg:col-span-2 card p-0 overflow-hidden"
          style={{ height: "520px" }}
        >
          {chargement ? (
            <div className="flex items-center justify-center h-full bg-gray-50">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-500 text-sm">
                  Chargement de la carte...
                </p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={centre}
              zoom={12}
              style={{ height: "100%", width: "100%" }}
              className="z-0"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {incidents.map((inc) => {
                const coords = inc.localisation?.coordinates;
                if (!coords?.length) return null;
                const [lng, lat] = coords;
                return (
                  <Marker
                    key={inc._id}
                    position={[lat, lng]}
                    icon={ICONES_STATUT[inc.statut] || ICONES_STATUT.en_attente}
                    eventHandlers={{ click: () => setIncidentSelectionne(inc) }}
                  >
                    <Popup>
                      <div className="min-w-40">
                        <p className="font-semibold text-gray-800 text-sm">
                          {inc.titre}
                        </p>
                        {inc.categorie?.nom && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {inc.categorie.nom}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              inc.statut === "resolu"
                                ? "bg-green-100 text-green-700"
                                : inc.statut === "en_cours"
                                  ? "bg-blue-100 text-blue-700"
                                  : inc.statut === "rejete"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {inc.statut?.replace("_", " ")}
                          </span>
                          <Link
                            to={`/incidents/${inc._id}`}
                            className="text-xs text-primary-600 hover:underline"
                          >
                            Voir détail →
                          </Link>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          )}
        </div>

        {/* Liste latérale */}
        <div
          className="card p-0 overflow-hidden flex flex-col"
          style={{ height: "520px" }}
        >
          <div className="px-4 py-3 border-b border-gray-100 flex-shrink-0">
            <h3 className="font-semibold text-gray-800">Liste des incidents</h3>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {incidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6">
                <MapPin size={32} className="mb-2 opacity-30" />
                <p className="text-sm text-center">
                  Aucun incident dans cette zone
                </p>
              </div>
            ) : (
              incidents.map((inc) => (
                <Link
                  key={inc._id}
                  to={`/incidents/${inc._id}`}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div
                    className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                    style={{
                      backgroundColor:
                        LEGENDE.find((l) => l.statut === inc.statut)?.color ||
                        "#718096",
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {inc.titre}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {inc.categorie?.nom || "—"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(inc.date_creation).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Légende */}
      <div className="card p-3 flex items-center gap-6 flex-wrap">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Légende :
        </span>
        {LEGENDE.map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-gray-600">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
