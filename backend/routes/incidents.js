// ─── routes/incidents.js ─────────────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const {
  obtenirIncidents,
  obtenirIncident,
  creerIncident,
  mettreAJourIncident,
  supprimerIncident,
  ajouterPhoto,
  incidentsCarte,
} = require("../controllers/incidentController");
const { proteger, autoriser } = require("../middleware/auth");

router.get("/carte", incidentsCarte);
router
  .route("/")
  .get(proteger, obtenirIncidents)
  .post(proteger, autoriser("citoyen", "service", "admin"), creerIncident);
router
  .route("/:id")
  .get(proteger, obtenirIncident)
  .put(proteger, mettreAJourIncident)
  .delete(proteger, autoriser("admin", "service"), supprimerIncident);
router.post("/:id/photos", proteger, ajouterPhoto);

module.exports = router;
