# EverCrop (prototype)

Public website + farm/shopper portals for EverCrop, a SoLeaf product: an AI WhatsApp chatbot that lets Singapore farms sell direct to customers, plus a tree-growing rewards game for shoppers.

Plain HTML, CSS and JS. No build step. Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Pages

| File | What |
|---|---|
| `index.html` | Home: USP, WhatsApp demo, how it works, tree game, farm map |
| `farms.html` | For farms: chatbot features, plans (3-month starter) |
| `shoppers.html` | For shoppers: why it's cheaper, tree game, farm map |
| `contact.html` | Contact form (front-end only, nothing is sent yet) |
| `terms.html`, `privacy.html` | Draft Terms and PDPA Privacy Policy (need legal review) |
| `login.html`, `register.html`, `forgot-password.html` | Auth (farm or shopper) |
| `portal-farm.html`, `portal-shopper.html` | Dashboards with demo data |

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Farm | farm@demo.sg | evercrop123 |
| Shopper | shopper@demo.sg | evercrop123 |

New accounts can be created on `register.html`.

## Website AI assistant

The floating chat on the public site calls the Vercel function at `/api/chat`.
Set `GROQ_API_KEY` in the Vercel environment for the deployment and deploy
the updated code. Use `vercel dev` with a local `GROQ_API_KEY` to try live
replies locally. A static file server can still serve the pages.

The public assistant answers in English. The shopper and farm portal assistants
follow the language selected in Settings. Chats send the message and recent
turns to Groq. Portal chats also send a limited dashboard summary generated from
the current browser session. Shopper summaries include order status, totals
and rewards progress. Farm summaries include aggregate sales, order counts
and stock counts. Summaries exclude passwords, addresses, account identifiers
and customer details.

The farm portal's Promotions tab stores percentage codes per farm in the
browser. Groq uses the selected goal and audience category to suggest a code,
discount and expiry, or to draft a WhatsApp message with optional promo terms.
The farmer can edit suggestions before saving and edit and copy the draft.
Codes are managed locally and can be applied manually when taking orders.

## Prototype limits

- Accounts, sessions and tree progress are stored in the browser's localStorage. This is not secure and is for demo only.
- The forgot-password page shows a confirmation but sends no email.
- Farms, prices, orders and the Singapore map are illustrative.
