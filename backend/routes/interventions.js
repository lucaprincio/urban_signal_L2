const express = require("express");
const router = express.Router();
const { Intervention, Notification } = require("../models/index");
const Incident = require("../models/Incident");
const { proteger, autoriser } = require("../middleware/auth");
const { envoyerNotification } = require("../utils/notifications");

// GET toutes les interventions
router.get(
  "/",
  proteger,
  autoriser("admin", "service", "agent"),
  async (req, res) => {
    const filtre = {};
    if (req.utilisateur.role === "agent") filtre.agent = req.utilisateur.id;

    const interventions = await Intervention.find(filtre)
      .populate("incident", "titre statut localisation categorie")
      .populate("agent", "nom matricule zone_intervention")
      .populate("assigne_par", "nom role")
      .sort("-date_creation");

    res.json({ succes: true, data: interventions });
  },
);

// GET interventions d'un agent (ses missions)
router.get("/mes-missions", proteger, autoriser("agent"), async (req, res) => {
  const interventions = await Intervention.find({ agent: req.utilisateur.id })
    .populate(
      "incident",
      "titre description statut localisation categorie photos",
    )
    .populate({
      path: "incident",
      populate: { path: "categorie", select: "nom icone couleur" },
    })
    .sort("-date_debut");

  res.json({ succes: true, data: interventions });
});

// POST créer une intervention (assigner un agent)
router.post("/", proteger, autoriser("admin", "service"), async (req, res) => {
  req.body.assigne_par = req.utilisateur.id;

  const intervention = await Intervention.create(req.body);

  // Mettre à jour le statut de l'incident
  await Incident.findByIdAndUpdate(req.body.incident, { statut: "en_cours" });

  // Notifier l'agent
  await envoyerNotification(
    req.body.agent,
    "Nouvelle mission assignée",
    `Vous avez été assigné à une nouvelle intervention. Consultez votre tableau de bord.`,
    "intervention",
    req.body.incident,
    req.io,
  );

  const interventionPopulee = await Intervention.findById(intervention._id)
    .populate("incident", "titre statut")
    .populate("agent", "nom matricule");

  res.status(201).json({ succes: true, data: interventionPopulee });
});

// PUT mettre à jour une intervention
router.put("/:id", proteger, async (req, res) => {
  let intervention = await Intervention.findById(req.params.id);
  if (!intervention)
    return res
      .status(404)
      .json({ succes: false, message: "Intervention non trouvée" });

  // Un agent peut uniquement mettre à jour SES interventions
  if (
    req.utilisateur.role === "agent" &&
    intervention.agent.toString() !== req.utilisateur.id
  ) {
    return res
      .status(403)
      .json({ succes: false, message: "Accès non autorisé" });
  }

  // Si terminée, mettre à jour l'incident
  if (req.body.statut_intervention === "terminee") {
    req.body.date_fin_reelle = new Date();
    await Incident.findByIdAndUpdate(intervention.incident, {
      statut: "resolu",
    });

    // Notifier le citoyen
    const incident = await Incident.findById(intervention.incident);
    if (incident) {
      await envoyerNotification(
        incident.citoyen,
        "Votre signalement a été résolu !",
        `Bonne nouvelle ! Votre signalement "${incident.titre}" a été traité et résolu.`,
        "succes",
        incident._id,
        req.io,
      );
    }
  }

  intervention = await Intervention.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate("incident", "titre statut")
    .populate("agent", "nom matricule");

  req.io?.emit("intervention_mise_a_jour", { intervention });

  res.json({ succes: true, data: intervention });
});

module.exports = router;
