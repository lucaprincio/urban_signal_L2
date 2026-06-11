const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom est requis"],
      trim: true,
      maxlength: [100, "Le nom ne peut pas dépasser 100 caractères"],
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Email invalide"],
    },
    mot_de_passe: {
      type: String,
      required: [true, "Le mot de passe est requis"],
      minlength: [6, "Le mot de passe doit contenir au moins 6 caractères"],
      select: false,
    },
    role: {
      type: String,
      enum: ["citoyen", "agent", "service", "admin"],
      default: "citoyen",
    },
    telephone: {
      type: String,
      match: [/^(\+261|0)[0-9]{9}$/, "Numéro de téléphone invalide"],
    },
    adresse: {
      type: String,
      maxlength: [200, "L'adresse ne peut pas dépasser 200 caractères"],
    },
    // Champs spécifiques aux agents
    matricule: {
      type: String,
      sparse: true,
    },
    zone_intervention: String,
    service_municipal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Photo de profil
    photo: {
      url: { type: String, default: "" },
      public_id: String,
    },
    // Statut
    est_actif: {
      type: Boolean,
      default: true,
    },
    derniere_connexion: Date,
    reset_password_token: String,
    reset_password_expire: Date,
    // Préférences de notification
    preferences_notification: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
    },
  },
  {
    timestamps: { createdAt: "date_creation", updatedAt: "date_modification" },
  },
);

// Hash du mot de passe avant sauvegarde
UserSchema.pre("save", async function (next) {
  if (!this.isModified("mot_de_passe")) return next();
  const salt = await bcrypt.genSalt(12);
  this.mot_de_passe = await bcrypt.hash(this.mot_de_passe, salt);
  next();
});

// Générer JWT
UserSchema.methods.genererToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

// Vérifier mot de passe
UserSchema.methods.verifierMotDePasse = async function (motDePasseSaisi) {
  return await bcrypt.compare(motDePasseSaisi, this.mot_de_passe);
};

module.exports = mongoose.model("User", UserSchema);
