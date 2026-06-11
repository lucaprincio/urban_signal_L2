import { useState, useEffect, useCallback } from "react";
import { incidentAPI } from "../services/api";
import toast from "react-hot-toast";

export function useIncidents(filtresInitiaux = {}) {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [chargement, setChargement] = useState(false);
  const [filtres, setFiltres] = useState({
    page: 1,
    limite: 20,
    tri: "-date_creation",
    ...filtresInitiaux,
  });

  const charger = useCallback(async () => {
    setChargement(true);
    try {
      const params = {};
      Object.entries(filtres).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      const res = await incidentAPI.liste(params);
      setIncidents(res.data || []);
      setTotal(res.total || 0);
      setPages(res.pages || 1);
    } catch {
      toast.error("Erreur lors du chargement des incidents");
    } finally {
      setChargement(false);
    }
  }, [filtres]);

  useEffect(() => {
    charger();
  }, [charger]);

  const setFiltre = (k, v) => setFiltres((f) => ({ ...f, [k]: v, page: 1 }));
  const setPage = (page) => setFiltres((f) => ({ ...f, page }));
  const reset = () =>
    setFiltres({
      page: 1,
      limite: 20,
      tri: "-date_creation",
      ...filtresInitiaux,
    });

  return {
    incidents,
    total,
    pages,
    chargement,
    filtres,
    setFiltre,
    setPage,
    reset,
    recharger: charger,
  };
}

export function useIncident(id) {
  const [incident, setIncident] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(async () => {
    if (!id) return;
    setChargement(true);
    try {
      const res = await incidentAPI.detail(id);
      setIncident(res.data);
      setErreur(null);
    } catch (err) {
      setErreur(err.message || "Incident non trouvé");
    } finally {
      setChargement(false);
    }
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  return { incident, chargement, erreur, recharger: charger };
}
