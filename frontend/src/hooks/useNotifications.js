import { useState, useEffect, useCallback } from "react";
import { notifAPI } from "../services/api";

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [nonLues, setNonLues] = useState(0);
  const [chargement, setChargement] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const res = await notifAPI.liste();
      setNotifications(res.data || []);
      setNonLues(res.non_lues || 0);
    } catch {
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
    const interval = setInterval(charger, 60000); // rafraîchir toutes les 60s
    return () => clearInterval(interval);
  }, [charger]);

  const lire = async (id) => {
    try {
      await notifAPI.lire(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, lu: true } : n)),
      );
      setNonLues((prev) => Math.max(0, prev - 1));
    } catch {}
  };

  const lireTout = async () => {
    try {
      await notifAPI.lireTout();
      setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
      setNonLues(0);
    } catch {}
  };

  const supprimer = async (id) => {
    try {
      await notifAPI.supprimer(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      setNonLues((prev) => {
        const notif = notifications.find((n) => n._id === id);
        return notif && !notif.lu ? Math.max(0, prev - 1) : prev;
      });
    } catch {}
  };

  return {
    notifications,
    nonLues,
    chargement,
    charger,
    lire,
    lireTout,
    supprimer,
  };
}
