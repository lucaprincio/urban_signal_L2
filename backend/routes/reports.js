// ─── routes/reports.js ───────────────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const Incident = require("../models/Incident");
const { Intervention } = require("../models/index");
const { proteger, autoriser } = require("../middleware/auth");

router.get(
  "/incidents",
  proteger,
  autoriser("admin", "service"),
  async (req, res) => {
    const { debut, fin, statut, categorie } = req.query;
    const filtre = {};
    if (debut && fin)
      filtre.date_creation = { $gte: new Date(debut), $lte: new Date(fin) };
    if (statut) filtre.statut = statut;
    if (categorie) filtre.categorie = categorie;

    const incidents = await Incident.find(filtre)
      .populate("categorie", "nom")
      .populate("citoyen", "nom email telephone")
      .populate("service_assigne", "nom")
      .sort("-date_creation")
      .limit(1000);

    res.json({ succes: true, total: incidents.length, data: incidents });
  },
);

module.exports = router;
