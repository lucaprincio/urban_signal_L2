// ─── routes/notifications.js ──────────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const { Notification } = require("../models/index");
const { proteger } = require("../middleware/auth");

router.get("/", proteger, async (req, res) => {
  const notifs = await Notification.find({ utilisateur: req.utilisateur.id })
    .sort("-date_envoi")
    .limit(50);
  const non_lues = await Notification.countDocuments({
    utilisateur: req.utilisateur.id,
    lu: false,
  });
  res.json({ succes: true, non_lues, data: notifs });
});

router.put("/:id/lire", proteger, async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, utilisateur: req.utilisateur.id },
    { lu: true, date_lecture: new Date() },
  );
  res.json({ succes: true, message: "Notification marquée comme lue" });
});

router.put("/lire-tout", proteger, async (req, res) => {
  await Notification.updateMany(
    { utilisateur: req.utilisateur.id, lu: false },
    { lu: true, date_lecture: new Date() },
  );
  res.json({
    succes: true,
    message: "Toutes les notifications marquées comme lues",
  });
});

router.delete("/:id", proteger, async (req, res) => {
  await Notification.findOneAndDelete({
    _id: req.params.id,
    utilisateur: req.utilisateur.id,
  });
  res.json({ succes: true, message: "Notification supprimée" });
});

module.exports = router;
