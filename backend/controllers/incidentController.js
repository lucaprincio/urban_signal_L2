const Incident = require("../models/Incident");
const { Notification, CategorieIncident } = require("../models/index");
const User = require("../models/User");
const { envoyerNotification } = require("../utils/notifications");

// @desc    Obtenir tous les incidents (avec filtres)
// @route   GET /api/incidents
// @access  Public (limité) / Privé (complet)
exports.obtenirIncidents = async (req, res) => {
  const {
    statut,
    categorie,
    priorite,
    citoyen,
    lat,
    lng,
    rayon, // recherche géographique
    page = 1,
    limite = 20,
    tri = "-date_creation",
    recherche,
  } = req.query;

  const filtre = {};

  // Filtres de base
  if (statut) filtre.statut = statut;
  if (categorie) filtre.categorie = categorie;
  if (priorite) filtre.priorite = priorite;

  // Restriction par rôle
  if (req.utilisateur?.role === "citoyen") {
    filtre.$or = [{ est_public: true }, { citoyen: req.utilisateur.id }];
  } else if (req.utilisateur?.role === "agent") {
    // L'agent voit les incidents qui lui sont assignés via ses interventions
    filtre.statut = { $in: ["en_attente", "en_cours"] };
  }

  if (citoyen && ["service", "admin"].includes(req.utilisateur?.role)) {
    filtre.citoyen = citoyen;
  }

  // Recherche textuelle
  if (recherche) {
    filtre.$or = [
      { titre: { $regex: recherche, $options: "i" } },
      { description: { $regex: recherche, $options: "i" } },
      { "localisation.adresse": { $regex: recherche, $options: "i" } },
    ];
  }

  // Recherche géographique
  if (lat && lng && rayon) {
    filtre.localisation = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
        $maxDistance: parseInt(rayon) * 1000, // km en mètres
      },
    };
  }

  const skip = (parseInt(page) - 1) * parseInt(limite);

  const [incidents, total] = await Promise.all([
    Incident.find(filtre)
      .populate("categorie", "nom icone couleur")
      .populate("citoyen", "nom email")
      .sort(tri)
      .skip(skip)
      .limit(parseInt(limite)),
    Incident.countDocuments(filtre),
  ]);

  res.json({
    succes: true,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limite)),
    data: incidents,
  });
};

// @desc    Obtenir un incident
// @route   GET /api/incidents/:id
// @access  Privé
exports.obtenirIncident = async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate("categorie", "nom icone couleur description")
    .populate("citoyen", "nom email telephone")
    .populate("service_assigne", "nom email")
    .populate("historique_statut.modifie_par", "nom role")
    .populate({
      path: "interventions",
      populate: { path: "agent", select: "nom matricule" },
    });

  if (!incident) {
    return res
      .status(404)
      .json({ succes: false, message: "Incident non trouvé" });
  }

  res.json({ succes: true, data: incident });
};

// @desc    Créer un incident
// @route   POST /api/incidents
// @access  Privé (citoyen, service)
exports.creerIncident = async (req, res) => {
  req.body.citoyen = req.utilisateur.id;

  // Mettre à jour le compteur de la catégorie
  await CategorieIncident.findByIdAndUpdate(req.body.categorie, {
    $inc: { nb_incidents: 1 },
  });

  const incident = await Incident.create(req.body);

  // Notifier les admins et services
  const adminsServices = await User.find({
    role: { $in: ["admin", "service"] },
    est_actif: true,
  });
  const notifications = adminsServices.map((u) => ({
    utilisateur: u._id,
    titre: "Nouvel incident signalé",
    message: `Un nouveau signalement "${incident.titre}" a été créé par ${req.utilisateur.nom}.`,
    type: "incident",
    incident_ref: incident._id,
    lien: `/incidents/${incident._id}`,
  }));
  await Notification.insertMany(notifications);

  // Notifier via socket.io
  req.io?.emit("nouvel_incident", { incident });

  const incidentPopule = await Incident.findById(incident._id)
    .populate("categorie", "nom icone couleur")
    .populate("citoyen", "nom email");

  res.status(201).json({ succes: true, data: incidentPopule });
};

// @desc    Mettre à jour un incident
// @route   PUT /api/incidents/:id
// @access  Privé
exports.mettreAJourIncident = async (req, res) => {
  let incident = await Incident.findById(req.params.id);

  if (!incident) {
    return res
      .status(404)
      .json({ succes: false, message: "Incident non trouvé" });
  }

  // Restriction: un citoyen ne peut modifier que ses propres incidents
  if (
    req.utilisateur.role === "citoyen" &&
    incident.citoyen.toString() !== req.utilisateur.id
  ) {
    return res
      .status(403)
      .json({ succes: false, message: "Accès non autorisé" });
  }

  const ancienStatut = incident.statut;

  // Enregistrer dans historique si statut change
  if (req.body.statut && req.body.statut !== ancienStatut) {
    req.body.$push = {
      historique_statut: {
        statut: req.body.statut,
        modifie_par: req.utilisateur.id,
        commentaire: req.body.commentaire_statut || "",
      },
    };
    delete req.body.commentaire_statut;

    // Notifier le citoyen
    await envoyerNotification(
      incident.citoyen,
      "Statut de votre signalement mis à jour",
      `Votre signalement "${incident.titre}" est maintenant : ${req.body.statut.replace("_", " ")}.`,
      "incident",
      incident._id,
      req.io,
    );
  }

  incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate("categorie", "nom icone couleur")
    .populate("citoyen", "nom email");

  req.io?.emit("incident_mis_a_jour", { incident });

  res.json({ succes: true, data: incident });
};

// @desc    Supprimer un incident
// @route   DELETE /api/incidents/:id
// @access  Privé (admin, service)
exports.supprimerIncident = async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return res
      .status(404)
      .json({ succes: false, message: "Incident non trouvé" });
  }

  await CategorieIncident.findByIdAndUpdate(incident.categorie, {
    $inc: { nb_incidents: -1 },
  });
  await incident.deleteOne();

  res.json({ succes: true, message: "Incident supprimé" });
};

// @desc    Ajouter une photo à un incident
// @route   POST /api/incidents/:id/photos
// @access  Privé
exports.ajouterPhoto = async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return res
      .status(404)
      .json({ succes: false, message: "Incident non trouvé" });
  }

  if (!req.body.url) {
    return res
      .status(400)
      .json({ succes: false, message: "URL de la photo requise" });
  }

  incident.photos.push({ url: req.body.url, public_id: req.body.public_id });
  await incident.save();

  res.json({ succes: true, data: incident });
};

// @desc    Incidents à proximité (carte)
// @route   GET /api/incidents/carte
// @access  Public
exports.incidentsCarte = async (req, res) => {
  const { lat, lng, rayon = 10 } = req.query;

  if (!lat || !lng) {
    return res
      .status(400)
      .json({ succes: false, message: "Coordonnées requises" });
  }

  const incidents = await Incident.find({
    localisation: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
        $maxDistance: parseInt(rayon) * 1000,
      },
    },
    est_public: true,
  })
    .populate("categorie", "nom icone couleur")
    .select("titre statut priorite localisation categorie date_creation photos")
    .limit(500);

  res.json({ succes: true, total: incidents.length, data: incidents });
};
