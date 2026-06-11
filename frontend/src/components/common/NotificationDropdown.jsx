import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  X,
  Info,
  CheckCircle,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

const TYPE_ICONS = {
  info: Info,
  succes: CheckCircle,
  alerte: AlertTriangle,
  incident: MapPin,
  intervention: Bell,
};

const TYPE_COLORS = {
  info: "text-blue-500 bg-blue-50",
  succes: "text-green-500 bg-green-50",
  alerte: "text-amber-500 bg-amber-50",
  incident: "text-purple-500 bg-purple-50",
  intervention: "text-primary-500 bg-primary-50",
};

export default function NotificationDropdown() {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef(null);
  const { notifications, nonLues, lire, lireTout, supprimer } =
    useNotifications();

  // Fermer en cliquant dehors
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOuvert(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const recentes = notifications.slice(0, 8);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOuvert(!ouvert)}
        className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
      >
        <Bell size={20} />
        {nonLues > 0 && (
          <span
            className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs
            rounded-full flex items-center justify-center font-medium"
          >
            {nonLues > 9 ? "9+" : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 animate-slide-up overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">
                Notifications
              </h3>
              {nonLues > 0 && (
                <p className="text-xs text-gray-400">
                  {nonLues} non lue{nonLues > 1 ? "s" : ""}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1">
              {nonLues > 0 && (
                <button
                  onClick={lireTout}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                  title="Tout marquer lu"
                >
                  <CheckCheck size={15} />
                </button>
              )}
              <button
                onClick={() => setOuvert(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Liste */}
          <div className="max-h-80 overflow-y-auto">
            {recentes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <Bell size={28} className="mb-2 opacity-40" />
                <p className="text-sm">Aucune notification</p>
              </div>
            ) : (
              recentes.map((notif) => {
                const Icon = TYPE_ICONS[notif.type] || Info;
                const colorCls =
                  TYPE_COLORS[notif.type] || "text-blue-500 bg-blue-50";
                return (
                  <div
                    key={notif._id}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors
                      ${!notif.lu ? "bg-blue-50/40" : ""}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${colorCls}`}
                    >
                      <Icon size={14} />
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => {
                        if (!notif.lu) lire(notif._id);
                        if (notif.lien) {
                          setOuvert(false);
                        }
                      }}
                    >
                      <p
                        className={`text-xs ${!notif.lu ? "font-semibold text-gray-900" : "font-medium text-gray-700"} leading-snug`}
                      >
                        {notif.titre}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                        {notif.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDistanceToNow(new Date(notif.date_envoi), {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </p>
                    </div>
                    {!notif.lu && (
                      <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-2" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-100 text-center">
            <Link
              to="/notifications"
              onClick={() => setOuvert(false)}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Voir toutes les notifications →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
