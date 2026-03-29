const express = require('express');
const app = express();

const AIRTABLE_TOKEN = 'patbGvDynayYuBDSD';
const RESEND_API_KEY = 're_cpmsUSeg_BezHVPHXfqA9VLABRf2gXkGK';
const FROM_EMAIL = 'contact@dltformation.com';

const BASE_ID = 'appowOXdJPid4u5U3';
const TABLE_PARTICIPANTS = 'tblXTHVzJR06JWyS8';
const TABLE_SESSIONS = 'tblhU7e1VqsE6rgDT';
const TABLE_WAITLIST = 'tblesIMUUHhlqbl6G';

const airtableHeaders = {
  'Authorization': `Bearer ${patbGvDynayYuBDSD}`,
  'Content-Type': 'application/json'
};

async function airtableGet(table, formula) {
  const url = `https://api.airtable.com/v0/${BASE_ID}/${table}?filterByFormula=${encodeURIComponent(formula)}`;
  const res = await fetch(url, { headers: airtableHeaders });
  const data = await res.json();
  return data.records || [];
}

async function airtablePatch(table, recordId, fields) {
  const url = `https://api.airtable.com/v0/${BASE_ID}/${table}/${recordId}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: airtableHeaders,
    body: JSON.stringify({ fields })
  });
  return res.json();
}

async function airtableCreate(table, fields) {
  const url = `https://api.airtable.com/v0/${BASE_ID}/${table}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: airtableHeaders,
    body: JSON.stringify({ fields })
  });
  return res.json();
}

async function sendEmail(to, subject, html) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ from: `DLT Formation <${FROM_EMAIL}>`, to, subject, html })
  });
  const data = await res.json();
  if (!res.ok) console.error('Resend error:', data);
  return data;
}

function emailConfirmation({ nom, session, adresse, montant }) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a"><div style="background:#1a1a1a;padding:20px;border-radius:8px 8px 0 0;text-align:center"><h1 style="color:#fff;margin:0;font-size:24px">DLT Formation</h1></div><div style="background:#f9f9f9;padding:30px;border-radius:0 0 8px 8px"><h2 style="color:#1a1a1a">Votre inscription est confirmée ✅</h2><p>Bonjour ${nom},</p><p>Votre paiement de <strong>${montant}€</strong> a bien été reçu.</p><div style="background:#fff;border:1px solid #e0e0e0;border-radius:8px;padding:20px;margin:20px 0"><h3 style="margin-top:0">📋 Détails</h3><p><strong>Formation :</strong> ${session}</p><p><strong>Adresse :</strong> ${adresse}</p></div><div style="background:#fff3cd;border:1px solid #ffc107;border-radius:8px;padding:20px;margin:20px 0"><h3 style="margin-top:0;color:#856404">🎒 Ce qu'il faut apporter</h3><ul style="margin:0;padding-left:20px"><li>Pièce d'identité valide</li><li>Un stylo</li><li>De quoi prendre des notes</li></ul></div><p>Questions : <a href="mailto:${FROM_EMAIL}" style="color:#1a1a1a">${FROM_EMAIL}</a></p><p style="margin-bottom:0">À très bientôt !<br><strong>L'équipe DLT Formation</strong></p></div></div>`;
}

function emailWaitlistConfirmation({ nom }) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a"><div style="background:#1a1a1a;padding:20px;border-radius:8px 8px 0 0;text-align:center"><h1 style="color:#fff;margin:0;font-size:24px">DLT Formation</h1></div><div style="background:#f9f9f9;padding:30px;border-radius:0 0 8px 8px"><h2>Vous êtes sur la liste d'attente 📋</h2><p>Bonjour ${nom},</p><p>Vous êtes inscrit(e) sur la liste d'attente pour la formation <strong>Entrepreneuriat</strong>. Nous vous contacterons dès qu'une session ouvre.</p><p>Questions : <a href="mailto:${FROM_EMAIL}" style="color:#1a1a1a">${FROM_EMAIL}</a></p><p style="margin-bottom:0">À très bientôt !<br><strong>L'équipe DLT Formation</strong></p></div></div>`;
}

function emailWaitlistNotification({ nom, sessionName }) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a"><div style="background:#1a1a1a;padding:20px;border-radius:8px 8px 0 0;text-align:center"><h1 style="color:#fff;margin:0;font-size:24px">DLT Formation</h1></div><div style="background:#f9f9f9;padding:30px;border-radius:0 0 8px 8px"><h2>Une nouvelle session est disponible ! 🎉</h2><p>Bonjour ${nom},</p><p>Une session <strong>${sessionName}</strong> vient d'ouvrir. Places limitées !</p><div style="text-align:center;margin:30px 0"><a href="https://dltformation.com/inscription" style="background:#1a1a1a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px">Je m'inscris maintenant →</a></div><p style="margin-bottom:0">À très bientôt !<br><strong>L'équipe DLT Formation</strong></p></div></div>`;
}

function emailRappelJ1({ nom, session, adresse, dateDebut }) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a"><div style="background:#1a1a1a;padding:20px;border-radius:8px 8px 0 0;text-align:center"><h1 style="color:#fff;margin:0;font-size:24px">DLT Formation</h1></div><div style="background:#f9f9f9;padding:30px;border-radius:0 0 8px 8px"><h2>Votre formation commence demain ⏰</h2><p>Bonjour ${nom},</p><div style="background:#fff;border:1px solid #e0e0e0;border-radius:8px;padding:20px;margin:20px 0"><h3 style="margin-top:0">📍 Informations</h3><p><strong>Formation :</strong> ${session}</p><p><strong>Date :</strong> ${dateDebut}</p><p><strong>Adresse :</strong> ${adresse}</p></div><div style="background:#d4edda;border:1px solid #28a745;border-radius:8px;padding:20px;margin:20px 0"><h3 style="margin-top:0;color:#155724">🎒 N'oubliez pas</h3><ul style="margin:0;padding-left:20px;color:#155724"><li>Pièce d'identité valide</li><li>Un stylo</li><li>De quoi prendre des notes</li></ul></div><p>Questions : <a href="mailto:${FROM_EMAIL}" style="color:#1a1a1a">${FROM_EMAIL}</a></p><p style="margin-bottom:0">À demain !<br><strong>L'équipe DLT Formation</strong></p></div></div>`;
}

app.use(express.json());

// ROUTE 1 — Webhook Stripe
app.post('/webhook/stripe', async (req, res) => {
  try {
    const event = req.body;
    if (event.type !== 'checkout.session.completed') return res.json({ received: true });

    const session = event.data.object;
    const checkoutSessionId = session.id;
    const amountPaid = session.amount_total / 100;
    const customerEmail = session.customer_details?.email;
    const customerName = session.customer_details?.name || 'Client';
    const paidAt = new Date(session.created * 1000).toISOString();

    const records = await airtableGet(TABLE_PARTICIPANTS, `{stripe_checkout_session_id_key} = "${checkoutSessionId}"`);
    if (!records.length) {
      console.error('Participant non trouvé:', checkoutSessionId);
      return res.status(404).json({ error: 'Participant not found' });
    }

    const record = records[0];
    const sessionName = Array.isArray(record.fields['Session']) ? record.fields['Session'][0] : record.fields['Session'] || '';

    let adresse = 'À confirmer';
    if (sessionName) {
      const sessions = await airtableGet(TABLE_SESSIONS, `{Nom de la session} = "${sessionName}"`);
      if (sessions.length) adresse = sessions[0].fields['Adresse (privé)'] || 'À confirmer';
    }

    await airtablePatch(TABLE_PARTICIPANTS, record.id, {
      'Statut': 'Confirmé',
      'Statut Paiement': 'Paid',
      'Stripe payment intent id': session.payment_intent,
      'Paid at': paidAt,
      'Montant payé': amountPaid,
      'Email confirmation envoyé': true
    });

    await sendEmail(customerEmail, 'Confirmation de votre inscription — DLT Formation', emailConfirmation({ nom: customerName, session: sessionName, adresse, montant: amountPaid }));

    console.log(`✅ Confirmé: ${customerName}`);
    res.json({ success: true });
  } catch (err) {
    console.error('Erreur webhook:', err);
    res.status(500).json({ error: err.message });
  }
});

// ROUTE 2 — Nouveau inscrit waitlist
app.post('/waitlist', async (req, res) => {
  try {
    const { nom, email, telephone } = req.body;
    if (!nom || !email) return res.status(400).json({ error: 'nom et email requis' });

    await airtableCreate(TABLE_WAITLIST, {
      'Nom complet': nom,
      'Email': email,
      'Téléphone': telephone || '',
      'Statut': 'En attente',
      'Date inscription': new Date().toISOString()
    });

    await sendEmail(email, "Vous êtes sur la liste d'attente — DLT Formation", emailWaitlistConfirmation({ nom }));
    console.log(`✅ Waitlist: ${nom}`);
    res.json({ success: true });
  } catch (err) {
    console.error('Erreur waitlist:', err);
    res.status(500).json({ error: err.message });
  }
});

// ROUTE 3 — Notifier waitlist (nouvelle session ouverte)
app.post('/waitlist/notify', async (req, res) => {
  try {
    const { sessionName } = req.body;
    if (!sessionName) return res.status(400).json({ error: 'sessionName requis' });

    const url = `https://api.airtable.com/v0/${BASE_ID}/${TABLE_WAITLIST}?filterByFormula=${encodeURIComponent(`{Statut} = "En attente"`)}&sort[0][field]=Date inscription&sort[0][direction]=asc&maxRecords=20`;
    const r = await fetch(url, { headers: airtableHeaders });
    const data = await r.json();
    const records = data.records || [];

    let notified = 0;
    for (const record of records) {
      const { 'Nom complet': nom, 'Email': email } = record.fields;
      if (!email) continue;
      await sendEmail(email, 'Une nouvelle session est disponible ! — DLT Formation', emailWaitlistNotification({ nom: nom || 'Client', sessionName }));
      await airtablePatch(TABLE_WAITLIST, record.id, { 'Statut': 'Notifié' });
      notified++;
    }

    console.log(`✅ Waitlist notifiée: ${notified} personnes`);
    res.json({ success: true, notified });
  } catch (err) {
    console.error('Erreur waitlist notify:', err);
    res.status(500).json({ error: err.message });
  }
});

// ROUTE 4 — Rappel J-1
app.post('/rappel', async (req, res) => {
  try {
    const now = new Date();
    const in24h = new Date(now.getTime() + 20 * 60 * 60 * 1000);
    const in48h = new Date(now.getTime() + 28 * 60 * 60 * 1000);

    const sessionsUrl = `https://api.airtable.com/v0/${BASE_ID}/${TABLE_SESSIONS}`;
    const sRes = await fetch(sessionsUrl, { headers: airtableHeaders });
    const sData = await sRes.json();
    const sessions = sData.records || [];

    let rappelsSent = 0;
    for (const session of sessions) {
      const dateDebut = session.fields['Date de début'];
      if (!dateDebut) continue;
      const sessionDate = new Date(dateDebut);
      if (sessionDate < in24h || sessionDate > in48h) continue;

      const sessionName = session.fields['Nom de la session'];
      const adresse = session.fields['Adresse (privé)'] || 'À confirmer';

      const participants = await airtableGet(TABLE_PARTICIPANTS, `AND({Statut} = "Confirmé", {Session} = "${sessionName}")`);

      for (const p of participants) {
        const { 'Nom complet': nom, 'Email': email } = p.fields;
        if (!email) continue;
        await sendEmail(email, `Rappel — Votre formation commence demain : ${sessionName}`, emailRappelJ1({
          nom: nom || 'Client',
          session: sessionName,
          adresse,
          dateDebut: sessionDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        }));
        rappelsSent++;
      }
    }

    console.log(`✅ Rappels envoyés: ${rappelsSent}`);
    res.json({ success: true, rappelsSent });
  } catch (err) {
    console.error('Erreur rappel:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'DLT Formation server running ✅' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
