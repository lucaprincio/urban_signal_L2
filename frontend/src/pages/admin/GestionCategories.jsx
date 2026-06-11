import { useState, useEffect } from "react";
import { categorieAPI } from "../../services/api";
import { Plus, Edit3, Trash2, Tag, Save, X } from "lucide-react";
import toast from "react-hot-toast";

const ICONES = [
  "Road",
  "Lightbulb",
  "Trash2",
  "Droplets",
  "Zap",
  "Trees",
  "Shield",
  "Bus",
  "Home",
  "AlertCircle",
];
const COULEURS = [
  "#E53E3E",
  "#F6AD55",
  "#48BB78",
  "#4299E1",
  "#ECC94B",
  "#38A169",
  "#9F7AEA",
  "#319795",
  "#ED64A6",
  "#3182CE",
];

function FormulaireCategorie({ categorie, onSave, onCancel }) {
  const [form, setForm] = useState(
    categorie || {
      nom: "",
      description: "",
      icone: "AlertCircle",
      couleur: "#3182CE",
    },
  );
  const [chargement, setChargement] = useState(false);

  const soumettre = async (e) => {
    e.preventDefault();
    if (!form.nom) return toast.error("Le nom est requis");
    setChargement(true);
    try {
      if (categorie?._id) {
        await categorieAPI.modifier(categorie._id, form);
        toast.success("Catégorie mise à jour");
      } else {
        await categorieAPI.creer(form);
        toast.success("Catégorie créée");
      }
      onSave();
    } catch (err) {
      toast.error(err.message || "Erreur");
    } finally {
      setChargement(false);
    }
  };

  return (
    <form
      onSubmit={soumettre}
      className="card border-2 border-primary-200 space-y-4"
    >
      <h3 className="font-semibold text-gray-800">
        {categorie ? "Modifier" : "Nouvelle"} catégorie
      </h3>
      <div>
        <label className="label">Nom *</label>
        <input
          className="input"
          placeholder="Ex: Routes et voiries"
          value={form.nom}
          onChange={(e) => setForm({ ...form, nom: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea
          className="input resize-none h-20"
          placeholder="Description de la catégorie..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Icône</label>
          <select
            className="input"
            value={form.icone}
            onChange={(e) => setForm({ ...form, icone: e.target.value })}
          >
            {ICONES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Couleur</label>
          <div className="flex gap-2 flex-wrap">
            {COULEURS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, couleur: c })}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${form.couleur === c ? "border-gray-800 scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={chargement} className="btn-primary">
          {chargement ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={14} /> Sauvegarder
            </>
          )}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">
          <X size={14} /> Annuler
        </button>
      </div>
    </form>
  );
}

export default function GestionCategories() {
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [formulaire, setFormulaire] = useState(null); // null = caché, {} = nouveau, {id...} = modifier

  const charger = async () => {
    try {
      const res = await categorieAPI.liste();
      setCategories(res.data || []);
    } catch {
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const supprimer = async (id) => {
    if (!window.confirm("Supprimer cette catégorie ?")) return;
    try {
      await categorieAPI.supprimer(id);
      toast.success("Catégorie supprimée");
      charger();
    } catch (err) {
      toast.error(err.message || "Erreur");
    }
  };

  const apresEnregistrement = () => {
    setFormulaire(null);
    charger();
  };

  return (
    <div className="space-y-5 animate-fade-in max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
          <p className="text-gray-500 text-sm">
            {categories.length} catégorie{categories.length > 1 ? "s" : ""}
          </p>
        </div>
        {!formulaire && (
          <button onClick={() => setFormulaire({})} className="btn-primary">
            <Plus size={16} /> Nouvelle catégorie
          </button>
        )}
      </div>

      {formulaire !== null && (
        <FormulaireCategorie
          categorie={formulaire._id ? formulaire : null}
          onSave={apresEnregistrement}
          onCancel={() => setFormulaire(null)}
        />
      )}

      {chargement ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-3">
          {categories.map((cat) => (
            <div key={cat._id} className="card flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: cat.couleur + "20",
                  border: `2px solid ${cat.couleur}30`,
                }}
              >
                <Tag size={20} style={{ color: cat.couleur }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-800">{cat.nom}</h3>
                  <span className="text-xs text-gray-400">
                    ({cat.nb_incidents || 0} incidents)
                  </span>
                </div>
                {cat.description && (
                  <p className="text-sm text-gray-500 truncate">
                    {cat.description}
                  </p>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => setFormulaire(cat)}
                  className="btn-ghost btn-sm p-2 text-blue-600"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={() => supprimer(cat._id)}
                  className="btn-ghost btn-sm p-2 text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
