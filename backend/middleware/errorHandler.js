const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error("❌ Erreur:", err.message);

  // Erreur Mongoose - ID invalide
  if (err.name === "CastError") {
    error.message = "Ressource non trouvée";
    return res.status(404).json({ succes: false, message: error.message });
  }

  // Erreur Mongoose - Validation
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    error.message = messages.join(". ");
    return res.status(400).json({ succes: false, message: error.message });
  }

  // Erreur Mongoose - Duplication de clé unique
  if (err.code === 11000) {
    const champ = Object.keys(err.keyValue)[0];
    error.message = `Cette valeur pour "${champ}" est déjà utilisée`;
    return res.status(400).json({ succes: false, message: error.message });
  }

  // JWT invalide
  if (err.name === "JsonWebTokenError") {
    error.message = "Token invalide";
    return res.status(401).json({ succes: false, message: error.message });
  }

  // JWT expiré
  if (err.name === "TokenExpiredError") {
    error.message = "Session expirée, veuillez vous reconnecter";
    return res.status(401).json({ succes: false, message: error.message });
  }

  res.status(err.statusCode || 500).json({
    succes: false,
    message: error.message || "Erreur serveur interne",
  });
};

module.exports = errorHandler;
