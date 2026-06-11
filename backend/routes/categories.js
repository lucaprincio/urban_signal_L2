const express = require("express");
const router = express.Router();
const { CategorieIncident } = require("../models/index");
const { proteger, autoriser } = require("../middleware/auth");

// GET toutes les catégories
router.get("/", async (req, res) => {
  const categories = await CategorieIncident.find({ est_actif: true }).sort(
    "nom",
  );
  res.json({ succes: true, data: categories });
});

// GET une catégorie
router.get("/:id", async (req, res) => {
  const categorie = await CategorieIncident.findById(req.params.id);
  if (!categorie)
    return res
      .status(404)
      .json({ succes: false, message: "Catégorie non trouvée" });
  res.json({ succes: true, data: categorie });
});

// POST créer une catégorie (admin seulement)
router.post("/", proteger, autoriser("admin"), async (req, res) => {
  const categorie = await CategorieIncident.create(req.body);
  res.status(201).json({ succes: true, data: categorie });
});

// PUT modifier une catégorie (admin seulement)
router.put("/:id", proteger, autoriser("admin"), async (req, res) => {
  const categorie = await CategorieIncident.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );
  if (!categorie)
    return res
      .status(404)
      .json({ succes: false, message: "Catégorie non trouvée" });
  res.json({ succes: true, data: categorie });
});

// DELETE supprimer une catégorie (admin seulement)
router.delete("/:id", proteger, autoriser("admin"), async (req, res) => {
  const categorie = await CategorieIncident.findByIdAndDelete(req.params.id);
  if (!categorie)
    return res
      .status(404)
      .json({ succes: false, message: "Catégorie non trouvée" });
  res.json({ succes: true, message: "Catégorie supprimée" });
});

module.exports = router;
