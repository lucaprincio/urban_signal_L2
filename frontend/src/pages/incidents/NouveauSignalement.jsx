import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { incidentAPI, categorieAPI } from "../../services/api";
import {
  MapPin,
  Camera,
  Tag,
  FileText,
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Upload,
  Trash2,
  ClipboardCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import MapSelector from "../../components/map/MapSelector";

const ETAPES = [
  { n: 1, label: "Description", icon: FileText },
  { n: 2, label: "Localisation", icon: MapPin },
  { n: 3, label: "Photos", icon: Camera },
  { n: 4, label: "Confirmation", icon: CheckCircle },
];

const PRIORITES = [
  {
    val: "faible",
    label: "Faible",
    desc: "Problème mineur",
    color:
      "bg-gray-100 border-gray-200 text-gray-700 ring-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600",
  },
  {
    val: "normale",
    label: "Normale",
    desc: "Problème courant",
    color:
      "bg-blue-50 border-blue-200 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30",
  },
  {
    val: "haute",
    label: "Haute",
    desc: "Problème important",
    color:
      "bg-orange-50 border-orange-200 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30",
  },
  {
    val: "urgente",
    label: "Urgente",
    desc: "Danger immédiat",
    color:
      "bg-red-50 border-red-200 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30",
  },
];

function MessageErreur({ children }) {
  if (!children) return null;

  return (
    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-300">
      <AlertTriangle size={13} />
      {children}
    </p>
  );
}

function SectionTitle({ icon: Icon, title, children, success = false }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${
          success
            ? "bg-gradient-to-br from-[#10b981] to-[#047857] shadow-emerald-900/15"
            : "bg-gradient-to-br from-[#3182ce] to-[#1a365d] shadow-primary-900/20"
        }`}
      >
        <Icon size={21} />
      </div>
      <div>
        <h2 className="text-lg font-extrabold text-[#1a365d] dark:text-white">
          {title}
        </h2>
        {children && (
          <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
            {children}
          </p>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-gray-100 dark:bg-gray-900 dark:ring-gray-700">
      <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold text-[#1f2937] dark:text-gray-100">
        {value || "—"}
      </p>
    </div>
  );
}

export default function NouveauSignalement() {
  const navigate = useNavigate();
  const inputPhotosRef = useRef(null);
  const [etape, setEtape] = useState(1);
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [erreurs, setErreurs] = useState({});

  const [form, setForm] = useState({
    titre: "",
    description: "",
    categorie: "",
    priorite: "normale",
    localisation: {
      coordinates: [],
      adresse: "",
      quartier: "",
      ville: "Antananarivo",
    },
    photos: [], // Aperçus locaux pour la démo; le payload API reste inchangé.
  });

  useEffect(() => {
    categorieAPI
      .liste()
      .then((r) => setCategories(r.data || []))
      .catch(() => {});
  }, []);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErreurs((e) => ({ ...e, [k]: "" }));
  };

  const validerEtape = () => {
    const e = {};
    if (etape === 1) {
      if (!form.titre.trim()) e.titre = "Le titre est requis";
      if (!form.description.trim())
        e.description = "La description est requise";
      if (!form.categorie) e.categorie = "La catégorie est requise";
    }
    if (etape === 2) {
      if (!form.localisation.coordinates?.length)
        e.localisation = "Veuillez sélectionner une localisation sur la carte";
    }
    setErreurs(e);
    return Object.keys(e).length === 0;
  };

  const suivant = () => {
    if (validerEtape()) setEtape((e) => Math.min(e + 1, 4));
  };

  const precedent = () => setEtape((e) => Math.max(e - 1, 1));

  const handleSelectPosition = (lat, lng, adresse) => {
    set("localisation", {
      ...form.localisation,
      coordinates: [lng, lat],
      adresse,
    });
  };

  const ajouterPhotos = (files) => {
    const images = Array.from(files || []).filter((file) =>
      file.type.startsWith("image/"),
    );

    if (!images.length) return;

    images.slice(0, Math.max(0, 6 - form.photos.length)).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setForm((f) => ({
          ...f,
          photos: [
            ...f.photos,
            {
              id: `${file.name}-${file.lastModified}-${Math.random()}`,
              name: file.name,
              src: reader.result,
            },
          ],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const supprimerPhoto = (id) => {
    setForm((f) => ({
      ...f,
      photos: f.photos.filter((photo) => photo.id !== id),
    }));
  };

  const soumettre = async () => {
    setChargement(true);
    try {
      const payload = {
        titre: form.titre,
        description: form.description,
        categorie: form.categorie,
        priorite: form.priorite,
        localisation: {
          type: "Point",
          coordinates: form.localisation.coordinates,
          adresse: form.localisation.adresse,
          quartier: form.localisation.quartier,
          ville: form.localisation.ville,
        },
      };
      const res = await incidentAPI.creer(payload);
      toast.success("Signalement créé avec succès !");
      navigate(`/incidents/${res.data._id}`);
    } catch (err) {
      toast.error(err.message || "Erreur lors de la création");
    } finally {
      setChargement(false);
    }
  };

  const categorieSelectionnee = categories.find(
    (c) => c._id === form.categorie,
  );
  const prioriteSelectionnee = PRIORITES.find((p) => p.val === form.priorite);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-4 animate-fade-in">
      {/* Amélioration en-tête : titre avec icône, palette projet et carte élégante. */}
      <header className="rounded-2xl border border-primary-100 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(26,54,93,0.6)] dark:border-gray-700 dark:bg-gray-800 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3182ce] to-[#1a365d] text-white shadow-lg shadow-primary-900/20">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-normal text-[#1a365d] dark:text-white sm:text-3xl">
              Nouveau signalement
            </h1>
            <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
              Signalez un problème urbain en quelques étapes simples.
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Amélioration stepper : vertical sur mobile/tablette, connecté et lisible. */}
        <aside className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_14px_40px_-28px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800 lg:sticky lg:top-6 lg:self-start">
          <div className="space-y-2">
            {ETAPES.map(({ n, label, icon: Icon }, i) => {
              const active = n === etape;
              const complete = n < etape;

              return (
                <div key={n} className="relative">
                  {i < ETAPES.length - 1 && (
                    <span
                      className={`absolute left-5 top-12 h-8 w-0.5 rounded-full transition-colors duration-300 ${
                        complete ? "bg-[#3182ce]" : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => n < etape && setEtape(n)}
                    className={`relative flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-300 ${
                      active
                        ? "bg-[#3182ce] text-white shadow-lg shadow-primary-900/20"
                        : complete
                          ? "bg-primary-50 text-[#1a365d] dark:bg-primary-500/10 dark:text-primary-200"
                          : "bg-[#f7fafc] text-gray-500 dark:bg-gray-900 dark:text-gray-400"
                    } ${n < etape ? "hover:-translate-y-0.5" : ""}`}
                  >
                    <span
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-extrabold transition-colors ${
                        active
                          ? "bg-white/20 text-white"
                          : complete
                            ? "bg-[#3182ce] text-white"
                            : "bg-white text-gray-400 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700"
                      }`}
                    >
                      {complete ? <CheckCircle size={18} /> : <Icon size={18} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide opacity-80">
                        Étape {n}
                      </p>
                      <p className="truncate text-sm font-extrabold">{label}</p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_14px_40px_-26px_rgba(26,54,93,0.55)] dark:border-gray-700 dark:bg-gray-800">
          <div className="p-5 sm:p-6">
            {/* Étape 1 : Description */}
            {etape === 1 && (
              <div className="space-y-6 animate-slide-up">
                <SectionTitle icon={FileText} title="Décrivez le problème">
                  Donnez assez de contexte pour faciliter l'intervention.
                </SectionTitle>

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                    Titre du signalement *
                  </label>
                  <input
                    className={`h-12 w-full rounded-xl border bg-[#f7fafc] px-4 text-sm font-medium text-[#1f2937] outline-none transition-all placeholder:text-gray-400 focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20 ${
                      erreurs.titre
                        ? "border-red-300 ring-4 ring-red-50 dark:ring-red-500/10"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                    placeholder="Ex: Nid de poule dangereux rue de l'Indépendance"
                    value={form.titre}
                    onChange={(e) => set("titre", e.target.value)}
                    maxLength={150}
                  />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <MessageErreur>{erreurs.titre}</MessageErreur>
                    <p className="ml-auto text-xs font-semibold text-gray-400">
                      {form.titre.length}/150 caractères
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                    Description détaillée *
                  </label>
                  <textarea
                    className={`min-h-36 w-full resize-none rounded-xl border bg-[#f7fafc] px-4 py-3 text-sm font-medium text-[#1f2937] outline-none transition-all placeholder:text-gray-400 focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20 ${
                      erreurs.description
                        ? "border-red-300 ring-4 ring-red-50 dark:ring-red-500/10"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                    placeholder="Décrivez le problème en détail : taille, danger, impact sur les habitants..."
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    maxLength={2000}
                  />
                  <MessageErreur>{erreurs.description}</MessageErreur>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                    Catégorie *
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {categories.map((cat) => {
                      const selected = form.categorie === cat._id;

                      return (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => set("categorie", cat._id)}
                          className={`group rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                            selected
                              ? "border-[#3182ce] bg-primary-50 ring-4 ring-primary-100 dark:bg-primary-500/10 dark:ring-primary-500/20"
                              : "border-gray-200 bg-white hover:border-primary-200 dark:border-gray-700 dark:bg-gray-900"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${
                                selected
                                  ? "bg-[#3182ce] text-white"
                                  : "bg-[#f7fafc] text-[#3182ce] group-hover:bg-primary-50 dark:bg-gray-800"
                              }`}
                            >
                              <Tag size={16} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-extrabold text-[#1f2937] dark:text-gray-100">
                                {cat.nom}
                              </p>
                              {cat.description && (
                                <p className="mt-1 line-clamp-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <MessageErreur>{erreurs.categorie}</MessageErreur>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                    Priorité
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {PRIORITES.map(({ val, label, desc, color }) => {
                      const selected = form.priorite === val;

                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => set("priorite", val)}
                          className={`rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                            selected
                              ? `${color} shadow-sm ring-4`
                              : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                          }`}
                        >
                          <p className="text-sm font-extrabold">{label}</p>
                          <p className="mt-1 text-xs font-medium opacity-75">
                            {desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Étape 2 : Localisation */}
            {etape === 2 && (
              <div className="space-y-5 animate-slide-up">
                <SectionTitle icon={MapPin} title="Localisez le problème">
                  Cliquez sur la carte pour marquer l'emplacement précis.
                </SectionTitle>

                <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm dark:border-gray-700">
                  <MapSelector
                    onSelect={handleSelectPosition}
                    position={
                      form.localisation.coordinates.length
                        ? {
                            lat: form.localisation.coordinates[1],
                            lng: form.localisation.coordinates[0],
                          }
                        : null
                    }
                  />
                </div>

                <MessageErreur>{erreurs.localisation}</MessageErreur>

                {form.localisation.coordinates.length > 0 && (
                  <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-extrabold">Position sélectionnée</p>
                      <p className="mt-1 text-xs font-semibold">
                        {form.localisation.adresse ||
                          `${form.localisation.coordinates[1].toFixed(5)}, ${form.localisation.coordinates[0].toFixed(5)}`}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                      Quartier
                    </label>
                    <input
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#f7fafc] px-4 text-sm font-medium text-[#1f2937] outline-none transition-all placeholder:text-gray-400 focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20"
                      placeholder="Ex: Analakely"
                      value={form.localisation.quartier}
                      onChange={(e) =>
                        set("localisation", {
                          ...form.localisation,
                          quartier: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#1f2937] dark:text-gray-200">
                      Ville
                    </label>
                    <input
                      className="h-12 w-full rounded-xl border border-gray-200 bg-[#f7fafc] px-4 text-sm font-medium text-[#1f2937] outline-none transition-all placeholder:text-gray-400 focus:border-[#3182ce] focus:bg-white focus:ring-4 focus:ring-primary-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-primary-500/20"
                      placeholder="Ex: Antananarivo"
                      value={form.localisation.ville}
                      onChange={(e) =>
                        set("localisation", {
                          ...form.localisation,
                          ville: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Étape 3 : Photos */}
            {etape === 3 && (
              <div className="space-y-5 animate-slide-up">
                <SectionTitle icon={Camera} title="Ajouter des photos">
                  Les photos aident les agents à évaluer rapidement le problème.
                </SectionTitle>

                <input
                  ref={inputPhotosRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => ajouterPhotos(e.target.files)}
                />

                {/* Amélioration upload : zone drag & drop avec aperçu local et suppression. */}
                <button
                  type="button"
                  onClick={() => inputPhotosRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    ajouterPhotos(e.dataTransfer.files);
                  }}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-[#f7fafc] p-10 text-center transition-all duration-200 hover:border-[#3182ce] hover:bg-primary-50/60 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-primary-400 dark:hover:bg-primary-500/10"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#3182ce] shadow-sm dark:bg-gray-800">
                    <Upload size={28} />
                  </span>
                  <p className="mt-4 text-sm font-extrabold text-[#1f2937] dark:text-gray-100">
                    Glissez vos photos ici
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                    ou cliquez pour choisir des fichiers
                  </p>
                  <p className="mt-3 text-xs font-semibold text-gray-400">
                    PNG, JPG, WEBP - jusqu'à 6 aperçus
                  </p>
                </button>

                {form.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {form.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900"
                      >
                        <img
                          src={photo.src}
                          alt={photo.name}
                          className="h-32 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => supprimerPhoto(photo.id)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow-md transition-all hover:scale-105 hover:bg-red-50"
                          aria-label="Supprimer la photo"
                        >
                          <Trash2 size={15} />
                        </button>
                        <p className="truncate px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-300">
                          {photo.name}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <p className="rounded-xl bg-blue-50 p-3 text-center text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                  Note: l'upload définitif des photos nécessite la configuration
                  de Cloudinary dans le backend.
                </p>
              </div>
            )}

            {/* Étape 4 : Confirmation */}
            {etape === 4 && (
              <div className="space-y-5 animate-slide-up">
                <SectionTitle
                  icon={CheckCircle}
                  title="Confirmation"
                  success
                >
                  Vérifiez les informations avant d'envoyer le signalement.
                </SectionTitle>

                <div className="rounded-2xl bg-[#f7fafc] p-4 dark:bg-gray-900">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SummaryRow label="Titre" value={form.titre} />
                    <SummaryRow
                      label="Catégorie"
                      value={categorieSelectionnee?.nom}
                    />
                    <SummaryRow
                      label="Priorité"
                      value={prioriteSelectionnee?.label || form.priorite}
                    />
                    <SummaryRow
                      label="Localisation"
                      value={
                        form.localisation.adresse ||
                        "Position sélectionnée sur carte"
                      }
                    />
                    <div className="sm:col-span-2">
                      <SummaryRow label="Description" value={form.description} />
                    </div>
                    <SummaryRow
                      label="Photos"
                      value={`${form.photos.length} aperçu${
                        form.photos.length > 1 ? "s" : ""
                      } local${form.photos.length > 1 ? "aux" : ""}`}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                  <div className="flex items-start gap-3">
                    <ClipboardCheck size={20} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-extrabold">Ce qui se passe ensuite</p>
                      <ol className="mt-2 space-y-1 text-xs font-semibold">
                        <li>1. Votre signalement est enregistré.</li>
                        <li>
                          2. Les services compétents sont notifiés et qualifient
                          la demande.
                        </li>
                        <li>
                          3. Vous recevez des notifications à chaque étape du
                          traitement.
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Amélioration navigation : actions fixes en bas de carte, arrondies et animées. */}
          <div className="flex flex-col gap-3 border-t border-gray-100 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <button
              onClick={precedent}
              disabled={etape === 1}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-[#1f2937] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <ChevronLeft size={16} />
              Précédent
            </button>

            {etape < 4 ? (
              <button
                onClick={suivant}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3182ce] to-[#1a365d] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                Suivant
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={soumettre}
                disabled={chargement}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10b981] to-[#047857] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
              >
                {chargement ? (
                  <div className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                ) : (
                  <>
                    <CheckCircle size={16} />
                    Soumettre le signalement
                  </>
                )}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
