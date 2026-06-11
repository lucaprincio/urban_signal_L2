const nodemailer = require("nodemailer");

const envoyerEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SMTP_EMAIL) {
    console.log("📧 Email (dev mode - pas envoyé):", subject);
    return;
  }

  const transporteur = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporteur.sendMail({
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
    text,
  });
};

module.exports = { envoyerEmail };
