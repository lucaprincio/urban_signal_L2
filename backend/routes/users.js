const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { proteger, autoriser } = require("../middleware/auth");

// GET tous les utilisateurs (admin)
router.get("/", proteger, autoriser("admin"), async (req, res) => {
  const { role, page = 1, limite = 20, recherche } = req.query;
  const filtre = {};
  if (role) filtre.role = role;
  if (recherche) {
    filtre.$or = [
      { nom: { $regex: recherche, $options: "i" } },
      { email: { $regex: recherche, $options: "i" } },
    ];
  }
  const skip = (parseInt(page) - 1) * parseInt(limite);
  const [utilisateurs, total] = await Promise.all([
    User.find(filtre).sort("-date_creation").skip(skip).limit(parseInt(limite)),
    User.countDocuments(filtre),
  ]);
  res.json({ succes: true, total, data: utilisateurs });
});

// GET liste des agents (pour assigner interventions)
router.get(
  "/agents",
  proteger,
  autoriser("admin", "service"),
  async (req, res) => {
    const agents = await User.find({ role: "agent", est_actif: true }).select(
      "nom matricule zone_intervention email telephone",
    );
    res.json({ succes: true, data: agents });
  },
);

// PUT activer/désactiver un utilisateur (admin)
router.put("/:id/statut", proteger, autoriser("admin"), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { est_actif: req.body.est_actif },
    { new: true },
  );
  if (!user)
    return res
      .status(404)
      .json({ succes: false, message: "Utilisateur non trouvé" });
  res.json({ succes: true, data: user });
});

// PUT changer le rôle d'un utilisateur (admin)
router.put("/:id/role", proteger, autoriser("admin"), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true },
  );
  if (!user)
    return res
      .status(404)
      .json({ succes: false, message: "Utilisateur non trouvé" });
  res.json({ succes: true, data: user });
});

// DELETE supprimer un utilisateur (admin)
router.delete("/:id", proteger, autoriser("admin"), async (req, res) => {
  if (req.params.id === req.utilisateur.id) {
    return res
      .status(400)
      .json({
        succes: false,
        message: "Vous ne pouvez pas supprimer votre propre compte",
      });
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ succes: true, message: "Utilisateur supprimé" });
});

module.exports = router;
