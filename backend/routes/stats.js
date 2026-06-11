const express = require("express");
const router = express.Router();
const {
  dashboard,
  statistiquesCitoyen,
} = require("../controllers/statsController");
const { proteger, autoriser } = require("../middleware/auth");

router.get("/dashboard", proteger, autoriser("admin", "service"), dashboard);
router.get("/citoyen", proteger, autoriser("citoyen"), statistiquesCitoyen);

module.exports = router;
