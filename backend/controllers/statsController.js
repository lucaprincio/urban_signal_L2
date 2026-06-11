const Incident = require("../models/Incident");
const { Intervention } = require("../models/index");
const User = require("../models/User");

// @desc    Statistiques globales du tableau de bord
// @route   GET /api/stats/dashboard
// @access  Privé (admin, service)
exports.dashboard = async (req, res) => {
  const maintenant = new Date();
  const debut_mois = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    1,
  );
  const debut_semaine = new Date(maintenant - 7 * 24 * 60 * 60 * 1000);

  const [
    total_incidents,
    en_attente,
    en_cours,
    resolus,
    rejetes,
    incidents_ce_mois,
    incidents_cette_semaine,
    total_utilisateurs,
    total_agents,
    interventions_terminees,
  ] = await Promise.all([
    Incident.countDocuments(),
    Incident.countDocuments({ statut: "en_attente" }),
    Incident.countDocuments({ statut: "en_cours" }),
    Incident.countDocuments({ statut: "resolu" }),
    Incident.countDocuments({ statut: "rejete" }),
    Incident.countDocuments({ date_creation: { $gte: debut_mois } }),
    Incident.countDocuments({ date_creation: { $gte: debut_semaine } }),
    User.countDocuments({ est_actif: true }),
    User.countDocuments({ role: "agent", est_actif: true }),
    Intervention.countDocuments({ statut_intervention: "terminee" }),
  ]);

  // Temps moyen d'intervention
  const tempsMoyen = await Intervention.aggregate([
    {
      $match: {
        statut_intervention: "terminee",
        duree_minutes: { $exists: true },
      },
    },
    { $group: { _id: null, moyenne: { $avg: "$duree_minutes" } } },
  ]);

  // Incidents par catégorie
  const par_categorie = await Incident.aggregate([
    { $group: { _id: "$categorie", count: { $sum: 1 } } },
    {
      $lookup: {
        from: "categorieincidents",
        localField: "_id",
        foreignField: "_id",
        as: "categorie",
      },
    },
    { $unwind: "$categorie" },
    {
      $project: {
        nom: "$categorie.nom",
        icone: "$categorie.icone",
        couleur: "$categorie.couleur",
        count: 1,
      },
    },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);

  // Incidents par mois (12 derniers mois)
  const par_mois = await Incident.aggregate([
    {
      $match: {
        date_creation: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 11)),
        },
      },
    },
    {
      $group: {
        _id: {
          mois: { $month: "$date_creation" },
          annee: { $year: "$date_creation" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.annee": 1, "_id.mois": 1 } },
  ]);

  // Zones les plus touchées (par quartier)
  const zones_touchees = await Incident.aggregate([
    { $match: { "localisation.quartier": { $exists: true, $ne: "" } } },
    { $group: { _id: "$localisation.quartier", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  // Incidents par statut (pour graphique donut)
  const par_statut = [
    { statut: "En attente", count: en_attente, couleur: "#F6AD55" },
    { statut: "En cours", count: en_cours, couleur: "#4299E1" },
    { statut: "Résolu", count: resolus, couleur: "#48BB78" },
    { statut: "Rejeté", count: rejetes, couleur: "#FC8181" },
  ];

  res.json({
    succes: true,
    data: {
      chiffres_cles: {
        total_incidents,
        en_attente,
        en_cours,
        resolus,
        rejetes,
        incidents_ce_mois,
        incidents_cette_semaine,
        total_utilisateurs,
        total_agents,
        interventions_terminees,
        taux_resolution:
          total_incidents > 0
            ? Math.round((resolus / total_incidents) * 100)
            : 0,
        temps_moyen_intervention_minutes: tempsMoyen[0]?.moyenne
          ? Math.round(tempsMoyen[0].moyenne)
          : null,
      },
      par_categorie,
      par_mois,
      par_statut,
      zones_touchees,
    },
  });
};

// @desc    Statistiques pour un citoyen
// @route   GET /api/stats/citoyen
// @access  Privé (citoyen)
exports.statistiquesCitoyen = async (req, res) => {
  const userId = req.utilisateur.id;

  const [total, en_attente, en_cours, resolus, rejetes] = await Promise.all([
    Incident.countDocuments({ citoyen: userId }),
    Incident.countDocuments({ citoyen: userId, statut: "en_attente" }),
    Incident.countDocuments({ citoyen: userId, statut: "en_cours" }),
    Incident.countDocuments({ citoyen: userId, statut: "resolu" }),
    Incident.countDocuments({ citoyen: userId, statut: "rejete" }),
  ]);

  res.json({
    succes: true,
    data: { total, en_attente, en_cours, resolus, rejetes },
  });
};
