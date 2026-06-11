const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Vérifier le token JWT
exports.proteger = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(401)
      .json({ succes: false, message: "Accès non autorisé, token manquant" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = await User.findById(decoded.id);

    if (!req.utilisateur) {
      return res
        .status(401)
        .json({ succes: false, message: "Utilisateur non trouvé" });
    }

    if (!req.utilisateur.est_actif) {
      return res
        .status(401)
        .json({ succes: false, message: "Compte désactivé" });
    }

    next();
  } catch (err) {
    return res
      .status(401)
      .json({ succes: false, message: "Token invalide ou expiré" });
  }
};

// Autorisation par rôle
exports.autoriser = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.utilisateur.role)) {
      return res.status(403).json({
        succes: false,
        message: `Le rôle "${req.utilisateur.role}" n'est pas autorisé à accéder à cette ressource`,
      });
    }
    next();
  };
};
