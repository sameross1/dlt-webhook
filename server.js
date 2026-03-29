const express = require('express');
const app = express();

const AIRTABLE_TOKEN = 'patbGvDynayYuBDSD';
const AIRTABLE_BASE_ID = 'appowOXdJPid4u5U3';
const RESEND_API_KEY = 're_cpmsUSeg_BezHVPHXfqA9VLABRf2gXkGK';
const FROM_EMAIL = 'contact@dltformation.com';

app.use(express.raw({ type: 'application/json' }));

app.post('/webhook/stripe', async (req, res) => {
  try {
    const event = JSON.parse(req.body.toString());
    
    if (event.type !== 'checkout.session.completed') {
      return res.json({ received: true });
    }

    const session = event.data.object;
    const checkoutSessionId = session.id;
    const paymentIntentId = session.payment_intent;
    const amountPaid = session.amount_total / 100;
    const customerEmail = session.customer_details?.email;
    const customerName = session.customer_details?.name;
    const paidAt = new Date(session.created * 1000).toISOString();

    // 1. Chercher le participant dans Airtable
    const searchUrl = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/Participants?filterByFormula=${encodeURIComponent(`{Stripe checkout session id} = "${checkoutSessionId}"`)}`;
    
    const searchRes = await fetch(searchUrl, {
      headers: { 'Authorization': `Bearer ${patbGvDynayYuBDSD}` }
    });
    const searchData = await searchRes.json();

    if (!searchData.records || searchData.records.length === 0) {
      console.error('Participant non trouvé pour session:', checkoutSessionId);
      return res.status(404).json({ error: 'Participant not found' });
    }

    const record = searchData.records[0];
    const recordId = record.id;
    const sessionName = record.fields['Session'] || '';

    // Récupérer l'adresse depuis la table Sessions
    let adresse = 'À confirmer';
    if (sessionName) {
      const sessionSearch = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/Sessions?filterByFormula=${encodeURIComponent(`{Nom de la session} = "${sessionName}"`)}`;
      const sessionRes = await fetch(sessionSearch, {
        headers: { 'Authorization': `Bearer ${patbGvDynayYuBDSD}` }
      });
      const sessionData = await sessionRes.json();
      if (sessionData.records?.length > 0) {
        adresse = sessionData.records[0].fields['Adresse (privée)'] || 'À confirmer';
      }
    }

    // 2. Mettre à jour le participant dans Airtable
    const updateRes = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/Participants/${recordId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${patbGvDynayYuBDSD}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fields: {
          'Statut': 'Confirmé',
          'Statut Paiement': 'Paid',
          'Stripe payment intent id': paymentIntentId,
          'Paid at': paidAt,
          'Montant payé': amountPaid,
          'Email confirmation envoyé': true
        }
      })
    });

    if (!updateRes.ok) {
      const err = await updateRes.json();
      console.error('Erreur Airtable update:', err);
      return res.status(500).json({ error: 'Airtable update failed' });
    }

    // 3. Envoyer email de confirmation via Resend
    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${re_cpmsUSeg_BezHVPHXfqA9VLABRf2gXkGK}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: `DLT Formation <${FROM_EMAIL}>`,
        to: customerEmail,
        subject: 'Confirmation de votre inscription — DLT Formation',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #1a1a1a;">Votre inscription est confirmée !</h1>
            <p>Bonjour ${customerName},</p>
            <p>Votre paiement de <strong>${amountPaid}€</strong> a bien été reçu. Voici toutes les informations pour votre formation :</p>
            
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h2 style="margin-top: 0;">Détails de votre formation</h2>
              <p><strong>Formation :</strong> ${sessionName}</p>
              <p><strong>Adresse :</strong> ${adresse}</p>
            </div>

            <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Ce qu'il faut apporter</h3>
              <ul>
                <li>Une pièce d'identité valide</li>
                <li>Un stylo</li>
                <li>De quoi prendre des notes</li>
              </ul>
            </div>

            <p>Pour toute question, contactez-nous à <a href="mailto:${FROM_EMAIL}">${FROM_EMAIL}</a></p>
            <p>À très bientôt !</p>
            <p><strong>L'équipe DLT Formation</strong></p>
          </div>
        `
      })
    });

    if (!emailRes.ok) {
      const err = await emailRes.json();
      console.error('Erreur Resend:', err);
    }

    console.log(`✅ Participant ${customerName} confirmé et email envoyé`);
    res.json({ success: true });

  } catch (err) {
    console.error('Erreur webhook:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'DLT Formation webhook running' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
