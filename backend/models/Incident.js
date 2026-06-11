const mongoose = require("mongoose");

const IncidentSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre est requis"],
      trim: true,
      maxlength: [150, "Le titre ne peut pas dépasser 150 caractères"],
    },
    description: {
      type: String,
      required: [true, "La description est requise"],
      maxlength: [2000, "La description ne peut pas dépasser 2000 caractères"],
    },
    categorie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CategorieIncident",
      required: [true, "La catégorie est requise"],
    },
    statut: {
      type: String,
      enum: ["en_attente", "en_cours", "resolu", "rejete"],
      default: "en_attente",
    },
    priorite: {
      type: String,
      enum: ["faible", "normale", "haute", "urgente"],
      default: "normale",
    },
    localisation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, "La localisation est requise"],
      },
      adresse: String,
      quartier: String,
      ville: String,
    },
    photos: [
      {
        url: String,
        public_id: String,
        date_upload: { type: Date, default: Date.now },
      },
    ],
    citoyen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service_assigne: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Historique des changements de statut
    historique_statut: [
      {
        statut: String,
        date: { type: Date, default: Date.now },
        modifie_par: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        commentaire: String,
      },
    ],
    // Votes / signalements similaires
    nb_signalements: {
      type: Number,
      default: 1,
    },
    citoyens_qui_ont_signale: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    est_public: {
      type: Boolean,
      default: true,
    },
    date_resolution: Date,
    tags: [String],
  },
  {
    timestamps: { createdAt: "date_creation", updatedAt: "date_modification" },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Index géospatial
IncidentSchema.index({ localisation: "2dsphere" });
IncidentSchema.index({ statut: 1, date_creation: -1 });
IncidentSchema.index({ citoyen: 1 });
IncidentSchema.index({ categorie: 1 });

// Virtual: interventions liées
IncidentSchema.virtual("interventions", {
  ref: "Intervention",
  localField: "_id",
  foreignField: "incident",
});

// Middleware: ajouter dans historique lors d'un changement de statut
IncidentSchema.pre("save", function (next) {
  if (this.isModified("statut") && !this.isNew) {
    this.historique_statut.push({ statut: this.statut });
    if (this.statut === "resolu") {
      this.date_resolution = new Date();
    }
  }
  next();
});

module.exports = mongoose.model("Incident", IncidentSchema);
