const mongoose = require("mongoose");
const User = require("../models/User");
const { CategorieIncident } = require("../models/index");
require("dotenv").config();

const categories = [
  {
    nom: "Routes et voiries",
    description: "Nids de poule, routes dégradées, trottoirs endommagés",
    icone: "Road",
    couleur: "#E53E3E",
  },
  {
    nom: "Éclairage public",
    description: "Lampadaires défectueux, zones non éclairées",
    icone: "Lightbulb",
    couleur: "#F6AD55",
  },
  {
    nom: "Déchets et propreté",
    description: "Déchets non collectés, dépôts sauvages, poubelles pleines",
    icone: "Trash2",
    couleur: "#48BB78",
  },
  {
    nom: "Eau et assainissement",
    description: "Coupures d'eau, fuites, canalisations bouchées",
    icone: "Droplets",
    couleur: "#4299E1",
  },
  {
    nom: "Électricité",
    description: "Coupures d'électricité, câbles dangereux",
    icone: "Zap",
    couleur: "#ECC94B",
  },
  {
    nom: "Espaces verts",
    description: "Arbres dangereux, parcs dégradés",
    icone: "Trees",
    couleur: "#38A169",
  },
  {
    nom: "Sécurité publique",
    description: "Dégradations, vandalisme, zones dangereuses",
    icone: "Shield",
    couleur: "#9F7AEA",
  },
  {
    nom: "Transports",
    description: "Signalisation routière, passages piétons, arrêts de bus",
    icone: "Bus",
    couleur: "#319795",
  },
];

const seeder = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté");

    // Vider les collections
    await Promise.all([User.deleteMany(), CategorieIncident.deleteMany()]);
    console.log("🗑️  Collections vidées");

    // Créer les catégories
    await CategorieIncident.insertMany(categories);
    console.log("📁 Catégories créées");

    // Créer les utilisateurs de test
    const utilisateurs = [
      {
        nom: "Admin UrbanSignal",
        email: "admin@urbansignal.mg",
        mot_de_passe: "Admin@2024",
        role: "admin",
        telephone: "+261340000001",
      },
      {
        nom: "Service Voirie Antananarivo",
        email: "voirie@antananarivo.mg",
        mot_de_passe: "Service@2024",
        role: "service",
        telephone: "+261340000002",
      },
      {
        nom: "Rakoto Jean",
        email: "agent@urbansignal.mg",
        mot_de_passe: "Agent@2024",
        role: "agent",
        matricule: "AGT-001",
        zone_intervention: "Analakely",
        telephone: "+261340000003",
      },
      {
        nom: "Rasoa Marie",
        email: "citoyen@urbansignal.mg",
        mot_de_passe: "Citoyen@2024",
        role: "citoyen",
        adresse: "Lot II A, Antananarivo",
        telephone: "+261340000004",
      },
    ];

    await User.create(utilisateurs);
    console.log("👥 Utilisateurs créés");

    console.log("\n✅ Données de test créées avec succès !");
    console.log("\n📋 Comptes de test :");
    console.log("  Admin    : admin@urbansignal.mg / Admin@2024");
    console.log("  Service  : voirie@antananarivo.mg / Service@2024");
    console.log("  Agent    : agent@urbansignal.mg / Agent@2024");
    console.log("  Citoyen  : citoyen@urbansignal.mg / Citoyen@2024");

    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur seeder:", err.message);
    process.exit(1);
  }
};

seeder();
