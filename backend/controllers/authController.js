const User = require("../models/User");
const { Notification } = require("../models/index");
const { envoyerEmail } = require("../utils/email");

// @desc    Inscription
// @route   POST /api/auth/register
// @access  Public
exports.inscription = async (req, res) => {
  const {
    nom,
    email,
    mot_de_passe,
    role,
    telephone,
    adresse,
    matricule,
    zone_intervention,
  } = req.body;

  // Vérifier si email existe
  const existant = await User.findOne({ email });
  if (existant) {
    return res
      .status(400)
      .json({ succes: false, message: "Cet email est déjà utilisé" });
  }

  // Les rôles "admin" ne peuvent pas s'inscrire via API publique
  const roleFinal = ["citoyen", "agent", "service"].includes(role)
    ? role
    : "citoyen";

  const utilisateur = await User.create({
    nom,
    email,
    mot_de_passe,
    role: roleFinal,
    telephone,
    adresse,
    matricule,
    zone_intervention,
  });

  // Notification de bienvenue
  await Notification.create({
    utilisateur: utilisateur._id,
    titre: "Bienvenue sur UrbanSignal !",
    message: `Bonjour ${nom}, votre compte a été créé avec succès. Vous pouvez maintenant signaler des problèmes urbains.`,
    type: "succes",
  });

  envoyerTokenReponse(utilisateur, 201, res);
};

// @desc    Connexion
// @route   POST /api/auth/login
// @access  Public
exports.connexion = async (req, res) => {
  const { email, mot_de_passe } = req.body;

  if (!email || !mot_de_passe) {
    return res
      .status(400)
      .json({ succes: false, message: "Email et mot de passe requis" });
  }

  const utilisateur = await User.findOne({ email }).select("+mot_de_passe");

  if (!utilisateur || !(await utilisateur.verifierMotDePasse(mot_de_passe))) {
    return res
      .status(401)
      .json({ succes: false, message: "Identifiants incorrects" });
  }

  if (!utilisateur.est_actif) {
    return res
      .status(401)
      .json({ succes: false, message: "Votre compte a été désactivé" });
  }

  utilisateur.derniere_connexion = new Date();
  await utilisateur.save({ validateBeforeSave: false });

  envoyerTokenReponse(utilisateur, 200, res);
};

// @desc    Profil courant
// @route   GET /api/auth/me
// @access  Privé
exports.moi = async (req, res) => {
  const utilisateur = await User.findById(req.utilisateur.id);
  res.json({ succes: true, data: utilisateur });
};

// @desc    Mettre à jour profil
// @route   PUT /api/auth/updateprofile
// @access  Privé
exports.mettreAJourProfil = async (req, res) => {
  const champsAutorisés = [
    "nom",
    "telephone",
    "adresse",
    "preferences_notification",
  ];
  const miseAJour = {};
  champsAutorisés.forEach((champ) => {
    if (req.body[champ] !== undefined) miseAJour[champ] = req.body[champ];
  });

  const utilisateur = await User.findByIdAndUpdate(
    req.utilisateur.id,
    miseAJour,
    { new: true, runValidators: true },
  );

  res.json({ succes: true, data: utilisateur });
};

// @desc    Changer mot de passe
// @route   PUT /api/auth/updatepassword
// @access  Privé
exports.changerMotDePasse = async (req, res) => {
  const utilisateur = await User.findById(req.utilisateur.id).select(
    "+mot_de_passe",
  );
  const { mot_de_passe_actuel, nouveau_mot_de_passe } = req.body;

  if (!(await utilisateur.verifierMotDePasse(mot_de_passe_actuel))) {
    return res
      .status(400)
      .json({ succes: false, message: "Mot de passe actuel incorrect" });
  }

  utilisateur.mot_de_passe = nouveau_mot_de_passe;
  await utilisateur.save();

  envoyerTokenReponse(utilisateur, 200, res);
};

// @desc    Déconnexion
// @route   POST /api/auth/logout
// @access  Privé
exports.deconnexion = (req, res) => {
  res.json({ succes: true, message: "Déconnexion réussie" });
};

// Helper: envoyer token JWT dans la réponse
const envoyerTokenReponse = (utilisateur, statusCode, res) => {
  const token = utilisateur.genererToken();

  const userObj = utilisateur.toObject();
  delete userObj.mot_de_passe;

  res.status(statusCode).json({
    succes: true,
    token,
    data: userObj,
  });
};
