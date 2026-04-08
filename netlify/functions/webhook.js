const nodemailer = require("nodemailer");

exports.handler = async function (event) {
  // Seulement les POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: "Invalid JSON" };
  }

  // Vérifier que c'est un paiement approuvé
  const transaction = payload?.data?.object;
  if (!transaction || transaction.status !== "approved") {
    return { statusCode: 200, body: "Non-approved event ignored" };
  }

  const customerEmail = transaction?.customer?.email;
  const customerName  = transaction?.customer?.firstname || "Client";

  if (!customerEmail) {
    return { statusCode: 400, body: "No customer email" };
  }

  // URL du PDF hébergé sur GitHub Pages
  // ⚠️ Remplace par ton vrai URL GitHub Pages
  const PDF_URL = process.env.PDF_URL || "https://TON_USERNAME.github.io/sophia-sales/assets/sophia.pdf";

  // Configurer Gmail SMTP
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `"Brice Digitz" <${process.env.GMAIL_USER}>`,
    to: customerEmail,
    subject: "🎯 Ton guide SOPHIA est prêt !",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #f3f0ff; padding: 0; border-radius: 12px; overflow: hidden;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #5B21B6, #8B5CF6); padding: 2.5rem 2rem; text-align: center;">
          <h1 style="color: white; font-size: 2.5rem; margin: 0; letter-spacing: -0.02em;">SOPHIA</h1>
          <p style="color: #C4B5FD; margin: 0.5rem 0 0; font-size: 0.95rem;">La sagesse des gens qui construisent</p>
        </div>

        <!-- Body -->
        <div style="padding: 2rem; background: white;">
          <p style="color: #1E1E2E; font-size: 1rem; margin-bottom: 1rem;">
            Bonjour ${customerName},
          </p>
          <p style="color: #4A4A6A; line-height: 1.7; margin-bottom: 1.5rem;">
            Ton paiement a bien été reçu. Merci pour ta confiance. 🙏
          </p>
          <p style="color: #4A4A6A; line-height: 1.7; margin-bottom: 2rem;">
            Clique sur le bouton ci-dessous pour télécharger ton guide <strong>SOPHIA</strong> — 7 sagesses pour construire ta vie.
          </p>

          <!-- CTA Button -->
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${PDF_URL}" 
               style="background: #8B5CF6; color: white; text-decoration: none; padding: 0.9rem 2rem; border-radius: 100px; font-weight: 700; font-size: 1rem; display: inline-block;">
              📥 Télécharger SOPHIA
            </a>
          </div>

          <p style="color: #9CA3AF; font-size: 0.82rem; text-align: center; margin-top: 2rem; line-height: 1.6;">
            Si le bouton ne fonctionne pas, copie ce lien dans ton navigateur :<br/>
            <span style="color: #8B5CF6; word-break: break-all;">${PDF_URL}</span>
          </p>
        </div>

        <!-- Footer -->
        <div style="background: #1E1E2E; padding: 1.2rem 2rem; text-align: center;">
          <p style="color: #6B7280; font-size: 0.78rem; margin: 0;">
            © 2025 Brice Digitz · Tous droits réservés
          </p>
        </div>

      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email envoyé à :", customerEmail);
    return { statusCode: 200, body: "Email sent" };
  } catch (err) {
    console.error("Erreur envoi email :", err);
    return { statusCode: 500, body: "Email failed" };
  }
};
