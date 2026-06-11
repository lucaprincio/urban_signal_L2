import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { notifAPI } from "../services/api";
import {
  Bell,
  CheckCheck,
  Trash2,
  Info,
  CheckCircle,
  AlertTriangle,
  XCircle,
  MapPin,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import toast from "react-hot-toast";

const TYPE_CONFIG = {
  info: { icon: Info, color: "text-blue-500", bg: "bg-blue-50" },
  succes: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50" },
  alerte: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
  erreur: { icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
  incident: { icon: MapPin, color: "text-purple-500", bg: "bg-purple-50" },
  intervention: { icon: Bell, color: "text-primary-500", bg: "bg-primary-50" },
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [nonLues, setNonLues] = useState(0);
  const [chargement, setChargement] = useState(true);

  const charger = async () => {
    try {
      const res = await notifAPI.liste();
      setNotifications(res.data || []);
      setNonLues(res.non_lues || 0);
    } catch {
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const lireTout = async () => {
    await notifAPI.lireTout();
    charger();
    toast.success("Toutes les notifications marquées comme lues");
  };

  const lire = async (id) => {
    await notifAPI.lire(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, lu: true } : n)),
    );
    setNonLues((prev) => Math.max(0, prev - 1));
  };

  const supprimer = async (id) => {
    await notifAPI.supprimer(id);
    charger();
  };

  const handleClick = async (notif) => {
    if (!notif.lu) await lire(notif._id);
    if (notif.lien) navigate(notif.lien);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm">
            {nonLues} non lue{nonLues > 1 ? "s" : ""}
          </p>
        </div>
        {nonLues > 0 && (
          <button onClick={lireTout} className="btn-secondary btn-sm">
            <CheckCheck size={15} /> Tout marquer lu
          </button>
        )}
      </div>

      <div className="card p-0 overflow-hidden">
        {chargement ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Bell size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">Aucune notification</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notif) => {
              const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info;
              const Icon = config.icon;
              return (
                <div
                  key={notif._id}
                  onClick={() => handleClick(notif)}
                  className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-gray-50 transition-colors
                    ${!notif.lu ? "bg-blue-50/30" : ""}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}
                  >
                    <Icon size={18} className={config.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm ${!notif.lu ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}
                      >
                        {notif.titre}
                      </p>
                      {!notif.lu && (
                        <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {notif.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notif.date_envoi), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      supprimer(notif._id);
                    }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
