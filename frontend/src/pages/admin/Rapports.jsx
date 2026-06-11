// ─── Rapports.jsx ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { rapportAPI, categorieAPI } from "../../services/api";
import { FileText, Download, Search, Filter } from "lucide-react";
import toast from "react-hot-toast";

export default function Rapports() {
  const [incidents, setIncidents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [filtres, setFiltres] = useState({
    debut: new Date(new Date().setDate(1)).toISOString().slice(0, 10),
    fin: new Date().toISOString().slice(0, 10),
    statut: "",
    categorie: "",
  });

  useEffect(() => {
    categorieAPI
      .liste()
      .then((r) => setCategories(r.data || []))
      .catch(() => {});
  }, []);

  const generer = async () => {
    setChargement(true);
    try {
      const params = {};
      if (filtres.debut) params.debut = filtres.debut;
      if (filtres.fin) params.fin = filtres.fin;
      if (filtres.statut) params.statut = filtres.statut;
      if (filtres.categorie) params.categorie = filtres.categorie;
      const res = await rapportAPI.incidents(params);
      setIncidents(res.data || []);
      toast.success(`${res.total} incidents chargés`);
    } catch {
      toast.error("Erreur");
    } finally {
      setChargement(false);
    }
  };

  const exporterCSV = () => {
    if (!incidents.length) return;
    const entetes = [
      "ID",
      "Titre",
      "Catégorie",
      "Statut",
      "Priorité",
      "Adresse",
      "Citoyen",
      "Date création",
    ];
    const lignes = incidents.map((i) => [
      i._id,
      i.titre,
      i.categorie?.nom || "",
      i.statut,
      i.priorite,
      i.localisation?.adresse || "",
      i.citoyen?.nom || "",
      new Date(i.date_creation).toLocaleDateString("fr-FR"),
    ]);
    const csv = [entetes, ...lignes]
      .map((r) => r.map((v) => `"${v}"`).join(","))
      .join("\n");
    const blob = new Blob(["\ufeff" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport_incidents_${filtres.debut}_${filtres.fin}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Rapport CSV exporté !");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rapports</h1>
          <p className="text-gray-500 text-sm">
            Générez et exportez des rapports d'incidents
          </p>
        </div>
        {incidents.length > 0 && (
          <button onClick={exporterCSV} className="btn-success">
            <Download size={15} /> Exporter CSV
          </button>
        )}
      </div>

      {/* Filtres */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Filter size={16} /> Filtres
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="label">Date de début</label>
            <input
              type="date"
              className="input"
              value={filtres.debut}
              onChange={(e) =>
                setFiltres({ ...filtres, debut: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Date de fin</label>
            <input
              type="date"
              className="input"
              value={filtres.fin}
              onChange={(e) => setFiltres({ ...filtres, fin: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Statut</label>
            <select
              className="input"
              value={filtres.statut}
              onChange={(e) =>
                setFiltres({ ...filtres, statut: e.target.value })
              }
            >
              <option value="">Tous</option>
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
              onChange={(e) =>
                setFiltres({ ...filtres, categorie: e.target.value })
              }
            >
              <option value="">Toutes</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button onClick={generer} disabled={chargement} className="btn-primary">
          {chargement ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Search size={15} /> Générer le rapport
            </>
          )}
        </button>
      </div>

      {/* Résultats */}
      {incidents.length > 0 && (
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              {incidents.length} incidents
            </span>
            <span className="text-xs text-gray-500">
              {filtres.debut} → {filtres.fin}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th className="hidden md:table-cell">Priorité</th>
                  <th className="hidden lg:table-cell">Citoyen</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc._id}>
                    <td className="max-w-xs">
                      <p className="truncate font-medium text-gray-800">
                        {inc.titre}
                      </p>
                    </td>
                    <td className="text-gray-600">
                      {inc.categorie?.nom || "—"}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          inc.statut === "resolu"
                            ? "badge-resolved"
                            : inc.statut === "en_cours"
                              ? "badge-progress"
                              : inc.statut === "rejete"
                                ? "badge-rejected"
                                : "badge-waiting"
                        }`}
                      >
                        {inc.statut?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="hidden md:table-cell text-gray-600 capitalize">
                      {inc.priorite}
                    </td>
                    <td className="hidden lg:table-cell text-gray-600">
                      {inc.citoyen?.nom || "—"}
                    </td>
                    <td className="text-gray-500 text-xs">
                      {new Date(inc.date_creation).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
