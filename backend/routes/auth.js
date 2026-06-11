// ─── routes/auth.js ──────────────────────────────────────────────────────────
const express = require("express");
const router = express.Router();
const {
  inscription,
  connexion,
  moi,
  mettreAJourProfil,
  changerMotDePasse,
  deconnexion,
} = require("../controllers/authController");
const { proteger } = require("../middleware/auth");

router.post("/register", inscription);
router.post("/login", connexion);
router.get("/me", proteger, moi);
router.put("/updateprofile", proteger, mettreAJourProfil);
router.put("/updatepassword", proteger, changerMotDePasse);
router.post("/logout", proteger, deconnexion);

module.exports = router;
