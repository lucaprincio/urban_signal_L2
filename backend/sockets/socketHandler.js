const jwt = require("jsonwebtoken");
const User = require("../models/User");

const utilisateursConnectes = new Map();

const initSocket = (io) => {
  // Middleware d'authentification Socket.io
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Authentification requise"));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const utilisateur = await User.findById(decoded.id).select(
        "nom role est_actif",
      );
      if (!utilisateur || !utilisateur.est_actif)
        return next(new Error("Utilisateur invalide"));
      socket.utilisateur = utilisateur;
      next();
    } catch (err) {
      next(new Error("Token invalide"));
    }
  });

  io.on("connection", (socket) => {
    console.log(
      `🔌 ${socket.utilisateur.nom} connecté (${socket.utilisateur.role})`,
    );

    // Enregistrer la connexion
    utilisateursConnectes.set(socket.utilisateur._id.toString(), socket.id);

    // Rejoindre une room selon le rôle
    socket.join(`role:${socket.utilisateur.role}`);
    socket.join(`user:${socket.utilisateur._id}`);

    // Rejoindre les rooms admins/services
    if (["admin", "service"].includes(socket.utilisateur.role)) {
      socket.join("gestionnaires");
    }

    // Écouter les mises à jour d'intervention (agents)
    socket.on("agent:localisation", (data) => {
      // Diffuser la position de l'agent aux gestionnaires
      socket.to("gestionnaires").emit("agent:position", {
        agent_id: socket.utilisateur._id,
        agent_nom: socket.utilisateur.nom,
        ...data,
      });
    });

    // Ping de keepalive
    socket.on("ping", () => socket.emit("pong"));

    socket.on("disconnect", () => {
      utilisateursConnectes.delete(socket.utilisateur._id.toString());
      console.log(`❌ ${socket.utilisateur.nom} déconnecté`);
    });
  });
};

// Envoyer une notification à un utilisateur spécifique via socket
const notifierUtilisateur = (io, userId, event, data) => {
  io?.to(`user:${userId}`).emit(event, data);
};

module.exports = { initSocket, notifierUtilisateur };
