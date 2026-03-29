# DLT Formation — Webhook Stripe

## Setup

1. Remplace les valeurs dans server.js :
   - REMPLACE_PAR_TON_TOKEN_AIRTABLE
   - REMPLACE_PAR_TA_CLE_RESEND

2. Déploie sur Railway :
   - Va sur railway.app
   - New Project → Deploy from GitHub
   - Ou glisse-dépose ce dossier

3. Une fois déployé, copie l'URL Railway (ex: https://dlt-webhook.up.railway.app)

4. Dans Stripe → Développeurs → Webhooks → modifie l'endpoint
   - Remplace l'URL Make par : https://TON-URL-RAILWAY.up.railway.app/webhook/stripe

## Test
curl -X GET https://TON-URL-RAILWAY.up.railway.app/
