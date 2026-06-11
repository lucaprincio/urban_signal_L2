const { Notification } = require("../models/index");

/**
 * Créer et envoyer une notification en base + via socket
 */
const envoyerNotification = async (
  userId,
  titre,
  message,
  type = "info",
  incidentId = null,
  io = null,
) => {
  try {
    const notif = await Notification.create({
      utilisateur: userId,
      titre,
      message,
      type,
      incident_ref: incidentId || undefined,
      lien: incidentId ? `/incidents/${incidentId}` : undefined,
    });

    // Envoyer via Socket.io si disponible
    if (io) {
      io.to(`user:${userId}`).emit("nouvelle_notification", {
        ...notif.toObject(),
      });
    }

    return notif;
  } catch (err) {
    console.error("Erreur envoi notification:", err.message);
  }
};

module.exports = { envoyerNotification };
