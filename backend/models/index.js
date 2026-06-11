const mongoose = require("mongoose");

// ─── INTERVENTION ───────────────────────────────────────────────────────────
const InterventionSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assigne_par: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    statut_intervention: {
      type: String,
      enum: ["planifiee", "en_cours", "terminee", "annulee"],
      default: "planifiee",
    },
    date_debut: {
      type: Date,
      required: true,
    },
    date_fin_prevue: Date,
    date_fin_reelle: Date,
    commentaire: {
      type: String,
      maxlength: [1000, "Le commentaire ne peut pas dépasser 1000 caractères"],
    },
    photos_terrain: [
      {
        url: String,
        public_id: String,
        date_upload: { type: Date, default: Date.now },
        legende: String,
      },
    ],
    rapport_intervention: String,
    duree_minutes: Number, // calculée automatiquement
  },
  {
    timestamps: { createdAt: "date_creation", updatedAt: "date_modification" },
  },
);

// Calculer durée automatiquement
InterventionSchema.pre("save", function (next) {
  if (this.date_fin_reelle && this.date_debut) {
    this.duree_minutes = Math.round(
      (this.date_fin_reelle - this.date_debut) / (1000 * 60),
    );
  }
  next();
});

// ─── NOTIFICATION ────────────────────────────────────────────────────────────
const NotificationSchema = new mongoose.Schema(
  {
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    titre: {
      type: String,
      required: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    type: {
      type: String,
      enum: ["info", "succes", "alerte", "erreur", "incident", "intervention"],
      default: "info",
    },
    lu: {
      type: Boolean,
      default: false,
    },
    date_lecture: Date,
    // Lien associé (vers l'incident, etc.)
    lien: String,
    incident_ref: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
    },
    canal: {
      type: String,
      enum: ["app", "email", "sms", "push"],
      default: "app",
    },
  },
  {
    timestamps: { createdAt: "date_envoi", updatedAt: "date_modification" },
  },
);

NotificationSchema.index({ utilisateur: 1, lu: 1, date_envoi: -1 });

// ─── CATEGORIE INCIDENT ──────────────────────────────────────────────────────
const CategorieIncidentSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom est requis"],
      unique: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      maxlength: 300,
    },
    icone: {
      type: String,
      default: "AlertCircle", // Nom d'icône Lucide React
    },
    couleur: {
      type: String,
      default: "#3182ce",
    },
    est_actif: {
      type: Boolean,
      default: true,
    },
    nb_incidents: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: "date_creation", updatedAt: "date_modification" },
  },
);

const Intervention = mongoose.model("Intervention", InterventionSchema);
const Notification = mongoose.model("Notification", NotificationSchema);
const CategorieIncident = mongoose.model(
  "CategorieIncident",
  CategorieIncidentSchema,
);

module.exports = { Intervention, Notification, CategorieIncident };
