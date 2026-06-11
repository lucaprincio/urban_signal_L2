// ─── MapSelector.jsx ─────────────────────────────────────────────────────────
// Composant carte interactive pour sélectionner une position (signalement)
import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import { Navigation } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix icône Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Composant interne pour gérer les clics sur la carte
function GestionnaireClics({ onSelect }) {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng;
      // Géocodage inverse via Nominatim (gratuit)
      let adresse = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=fr`,
        );
        const data = await res.json();
        if (data.display_name) adresse = data.display_name;
      } catch {}
      onSelect(lat, lng, adresse);
    },
  });
  return null;
}

// Composant pour centrer la carte sur une position
function CentreVue({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.lat, position.lng], 16);
  }, [position, map]);
  return null;
}

export default function MapSelector({ onSelect, position }) {
  const [chargementGPS, setChargementGPS] = useState(false);
  // Centre par défaut : Antananarivo
  const centre = position ? [position.lat, position.lng] : [-18.9137, 47.5361];

  const utiliserMaPosition = () => {
    setChargementGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        let adresse = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=fr`,
          );
          const data = await res.json();
          if (data.display_name) adresse = data.display_name;
        } catch {}
        onSelect(lat, lng, adresse);
        setChargementGPS(false);
      },
      () => {
        setChargementGPS(false);
        alert("Impossible d'obtenir votre position. Vérifiez les permissions.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={utiliserMaPosition}
          disabled={chargementGPS}
          className="btn-secondary btn-sm"
        >
          {chargementGPS ? (
            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Navigation size={14} />
          )}
          Ma position GPS
        </button>
      </div>
      <MapContainer
        center={centre}
        zoom={13}
        style={{ height: "350px", width: "100%" }}
        className="rounded-xl border border-gray-200 z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <GestionnaireClics onSelect={onSelect} />
        {position && (
          <>
            <Marker position={[position.lat, position.lng]} />
            <CentreVue position={position} />
          </>
        )}
      </MapContainer>
      <p className="text-xs text-gray-400 text-center">
        Cliquez sur la carte pour placer le marqueur
      </p>
    </div>
  );
}
