const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
require("express-async-errors");

const errorHandler = require("./middleware/errorHandler");
const { initSocket } = require("./sockets/socketHandler");

// Routes
const authRoutes = require("./routes/auth");
const incidentRoutes = require("./routes/incidents");
const categoryRoutes = require("./routes/categories");
const interventionRoutes = require("./routes/interventions");
const notificationRoutes = require("./routes/notifications");
const statsRoutes = require("./routes/stats");
const userRoutes = require("./routes/users");
const reportRoutes = require("./routes/reports");

const app = express();
const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});
initSocket(io);

// Middleware de sécurité
app.use(helmet());
app.use(mongoSanitize());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message:
    "Trop de requêtes depuis cette adresse IP, réessayez dans 15 minutes.",
});
app.use("/api/", limiter);

// Auth rate limit plus strict
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Trop de tentatives de connexion, réessayez dans 15 minutes.",
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Attacher io à chaque requête
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reports", reportRoutes);

// Route santé
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "UrbanSignal API is running",
    timestamp: new Date().toISOString(),
  });
});

// Gestion des erreurs
app.use(errorHandler);

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connecté");
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(
        `🚀 Serveur démarré sur le port ${PORT} en mode ${process.env.NODE_ENV}`,
      );
    });
  })
  .catch((err) => {
    console.error("❌ Erreur MongoDB:", err.message);
    process.exit(1);
  });

module.exports = { app, io };
