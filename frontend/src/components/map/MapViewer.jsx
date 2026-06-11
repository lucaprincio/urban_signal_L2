import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

export default function MapViewer({
  lat,
  lng,
  titre,
  statut,
  hauteur = "280px",
}) {
  if (!lat || !lng)
    return (
      <div className="h-40 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 text-sm">
        Localisation non disponible
      </div>
    );

  const couleurStatut =
    {
      en_attente: "#F6AD55",
      en_cours: "#4299E1",
      resolu: "#48BB78",
      rejete: "#FC8181",
    }[statut] || "#718096";

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      style={{ height: hauteur, width: "100%" }}
      className="rounded-xl border border-gray-200 z-0"
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <Marker position={[lat, lng]}>
        {titre && (
          <Popup>
            <div className="text-sm font-medium">{titre}</div>
            {statut && (
              <div className="text-xs text-gray-500 mt-1 capitalize">
                {statut.replace("_", " ")}
              </div>
            )}
          </Popup>
        )}
      </Marker>
    </MapContainer>
  );
}
