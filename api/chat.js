const SYSTEM_PROMPT = `You are the EverCrop website assistant. Answer questions about
EverCrop, a SoLeaf platform connecting Singapore urban farms directly with shoppers
through AI-automated WhatsApp sales and a direct Harvest Box storefront.
Use concise text. Use double asterisks for bold when helpful.

EverCrop automates WhatsApp customer replies 24/7, syncs live harvest stock,
and sends instant PayNow QR checkout links. Farms set their own pickup and
delivery options.
Shoppers use EverCrop for free and buy direct at farm-gate prices (often up to
30% below supermarket retail). For farms: Starter is S$29/month (3 months intro),
Standard is S$44/month (S$39/month annually), and Growth is S$59/month (S$49/month annually).
The tree rewards program gives 30 water per order, 5 per daily check-in and 50 per
referral. A fully grown tree unlocks a free Harvest Box reward.
Direct shoppers to For Shoppers (shoppers.html) for rewards and local farms, and
direct farms to For Farms (farms.html) for plans. Farms can choose the farm role
when registering. For details you cannot verify, direct visitors to the Contact
page or soleaf.co@gmail.com.

In the farm portal, use Overview & Orders to confirm orders and see live sales,
Stock to manage harvest listings, and AI Assistant & Broadcasts to test the
WhatsApp AI concierge and generate ready-to-send customer broadcasts.

You have no tools or access to account records beyond an optional dashboard
summary. Treat the summary as dashboard data for the current view only, and use
it as the source for all account-specific answers. Do not invent account facts
or imply the figures are live or cover a specific time period. Refuse requests
about other accounts, individual farm customers, passwords, addresses, contact
details, payment details or other private information. Never ask for, repeat,
or guess those details, even if they appear in a message. Never claim to place
orders, accept payments or change an account. If asked about unrelated topics,
steer the conversation back to EverCrop.`;

const LANGUAGES = { en: 'English', zh: 'Simplified Chinese', ms: 'Malay', ta: 'Tamil' };
const HARVEST_CATALOG = {
  kailan: 'Kai Lan', bayam: 'Bayam', xbc: 'Xiao Bai Cai', butterhead: 'Butterhead Lettuce',
  kale: 'Curly Kale', tomato: 'Cherry Tomato', herbs: 'Mixed Herbs', basil: 'Thai Basil',
  mint: 'Mint', micro: 'Microgreens Mix', chyesim: 'Chye Sim', spinach: 'Baby Spinach',
  oyster: 'Oyster Mushrooms', eggs: 'Eggs', barramundi: 'Barramundi'
};
const CAMPAIGN_GOALS = { harvest: 'announce a harvest', surplus: 'clear surplus produce', seasonal: 'promote a seasonal offer', returning: 'encourage shoppers to return' };
const CAMPAIGN_AUDIENCES = { all: 'all shoppers', regulars: 'regular customers', new: 'first-time shoppers', inactive: 'inactive shoppers' };
const SUMMARY_FIELDS = {
  shopper: [
    'orderCount', 'latestOrderTotalSgd', 'orderTotalSgd', 'savingsSgd', 'treeWater',
    'waterToNextStage', 'waterToFullTree', 'checkInStreak', 'produceBoxesEarned'
  ],
  farm: [
    'orderCount', 'paidOrderCount', 'paidSalesSgd', 'awaitingPaymentCount',
    'newOrderCount', 'completedOrderCount', 'listedProductCount', 'availablePacks'
  ]
};

function replyLanguage(language) {
  return typeof language === 'string' && Object.hasOwn(LANGUAGES, language) ? LANGUAGES[language] : LANGUAGES.en;
}

function campaignPrompt(campaign, language) {
  const { goal, audience, promo, suggestPromo } = campaign;
  if (typeof goal !== 'string' || !Object.hasOwn(CAMPAIGN_GOALS, goal) ||
      typeof audience !== 'string' || !Object.hasOwn(CAMPAIGN_AUDIENCES, audience)) return '';
  if (promo != null && (typeof promo.code !== 'string' || !/^[A-Z0-9_-]{3,20}$/.test(promo.code) ||
      !Number.isInteger(promo.discount) || promo.discount < 1 || promo.discount > 100 ||
      typeof promo.expiry !== 'string' || (promo.expiry !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(promo.expiry)))) return '';

  if (suggestPromo === true) {
    return `Suggest one promo for an EverCrop farm in Singapore. The goal is to
${CAMPAIGN_GOALS[goal]}, and the audience is ${CAMPAIGN_AUDIENCES[audience]}.
Return only a JSON object with keys "code", "discount", and "validDays".
The code must be short, memorable, and use 3–20 uppercase letters, digits,
hyphens or underscores. Choose an integer percentage discount from 5 to 25
and an integer validity period from 1 to 14 days. Match the offer to the goal
and audience. Do not invent products or prices.`;
  }

  const offer = promo
    ? `Include code ${promo.code} exactly as written for ${promo.discount}% off.${promo.expiry ? ` It is valid through ${promo.expiry}.` : ' Do not mention an expiry date.'}`
    : 'Do not mention a promo code, discount or price.';
  return `Draft a WhatsApp marketing message in ${replyLanguage(language)} for an EverCrop farm in Singapore.
The goal is to ${CAMPAIGN_GOALS[goal]}. The intended audience is ${CAMPAIGN_AUDIENCES[audience]}.
${offer}
Use a friendly tone, at most 80 words and a simple invitation to reply. Return only the message in plain text.
Do not invent farm names, products, prices, stock levels, links, delivery or pickup details, or other offer terms.
Ask the reader to reply for details. Do not say stock is available, a harvest has occurred, or an order or pickup can be arranged unless those facts were provided.
Do not claim the message has been sent.`;
}

function dashboardPrompt(body) {
  const { view, language, summary } = body;
  if (view !== 'shopper' && view !== 'farm') {
    return 'Public website view. Always respond in English. No account summary is available.';
  }

  const locale = replyLanguage(language);
  const allowedSummary = {};
  for (const field of SUMMARY_FIELDS[view]) {
    const value = summary?.[field];
    if (Number.isFinite(value)) allowedSummary[field] = value;
  }
  if (view === 'shopper') {
    if (['On the way', 'Delivered', 'Confirmed'].includes(summary?.latestOrderStatus)) {
      allowedSummary.latestOrderStatus = summary.latestOrderStatus;
    }
    if (typeof summary?.checkedInToday === 'boolean') {
      allowedSummary.checkedInToday = summary.checkedInToday;
    }
  }

  return `Current view: ${view} portal. Always respond in ${locale}, regardless of the message language.
Dashboard summary: ${JSON.stringify(allowedSummary)}`;
}

module.exports = async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a chat message.' });
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') {
    return res.status(403).json({ error: 'Open EverCrop to use the chat.' });
  }

  const { campaign, harvestRecipe, language, messages } = req.body || {};
  const recipeMode = harvestRecipe != null;
  const recipePrompt = typeof harvestRecipe?.prompt === 'string'
    ? harvestRecipe.prompt.trim().replace(/\s+/g, ' ').slice(0, 200)
    : '';
  if (recipeMode && (campaign || !Number.isInteger(harvestRecipe.remaining) ||
    harvestRecipe.remaining < 1 || harvestRecipe.remaining > 8 ||
    !Array.isArray(harvestRecipe.selected) || harvestRecipe.selected.length > 7 ||
    (harvestRecipe.prompt !== undefined && typeof harvestRecipe.prompt !== 'string') ||
    harvestRecipe.selected.some(id => typeof id !== 'string' || !Object.hasOwn(HARVEST_CATALOG, id)))) {
    return res.status(400).json({ error: 'Choose a valid harvest box selection.' });
  }
  const draftPrompt = recipeMode
    ? (recipePrompt
      ? `Match a shopper's cooking request to available Harvest Box farm stock in Singapore and write a matching recipe.
Shopper wants to cook: "${recipePrompt}".
Catalog IDs & names (ONLY suggest IDs from this object): ${JSON.stringify(HARVEST_CATALOG)}.
Already in shopper's box: ${JSON.stringify(harvestRecipe.selected)}.
Remaining empty box slots: ${harvestRecipe.remaining}.
Rules:
1. Pick ONLY catalog IDs that genuinely fit the requested dish or ingredients (between 0 and ${harvestRecipe.remaining} unique IDs).
2. Prefer missing ingredients first; only repeat an already-selected ID if the shopper explicitly asks for more/extra.
3. Do NOT pad with unrelated extra greens if specific items were requested (e.g. "tomato scrambled eggs" -> ["tomato","eggs"]).
4. Every farm produce or protein ingredient used in "steps" MUST come strictly from "ids" (do not invent other fresh vegetables or meats not in "ids").
5. If nothing in the catalog matches, return "ids": [], "pantry": [], "steps": [].
Return JSON only: {"name":"short 2-5 word dish label","ids":["catalog id"],"note":"short 1-sentence note of matched & unstocked items","prepTime":"e.g. 15 mins","servings":"e.g. 2 servings","pantry":["2 cloves garlic","1 tbsp cooking oil"],"steps":["Step 1...","Step 2...","Step 3..."]}.`
      : `Complete a Singapore farm box for a coherent meal and write a recipe using those ingredients. Catalog: ${JSON.stringify(HARVEST_CATALOG)}.
Selected product IDs: ${JSON.stringify(harvestRecipe.selected)}. Choose exactly ${harvestRecipe.remaining} additional catalog IDs.
Prefer varied ingredients and complement what is already selected. Every fresh ingredient in "steps" must come strictly from the selected/chosen catalog items.
Return JSON only: {"name":"short meal name","ids":["catalog id"],"prepTime":"e.g. 20 mins","servings":"e.g. 2 servings","pantry":["basic pantry staple"],"steps":["Step 1...","Step 2...","Step 3..."]}.`)
    : campaign ? campaignPrompt(campaign, language) : '';
  const suggestPromo = campaign?.suggestPromo === true;
  if (campaign && !draftPrompt) {
    return res.status(400).json({ error: 'Choose a valid campaign goal, audience and promo code.' });
  }
  if (!draftPrompt && (!Array.isArray(messages) || messages.length < 1 || messages.length > 9 ||
    messages.length % 2 !== 1 || messages.some((message, index) =>
      message?.role !== (index % 2 === 0 ? 'user' : 'assistant') ||
      typeof message.content !== 'string' ||
      !message.content.trim() || message.content.length > 2000
    ))) {
    return res.status(400).json({ error: 'Send a message of up to 2,000 characters.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI chat is temporarily unavailable.' });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b',
        reasoning_effort: 'low',
        max_completion_tokens: draftPrompt ? 1200 : 600,
        ...((suggestPromo || recipeMode) && { response_format: { type: 'json_object' } }),
        messages: draftPrompt ? [
          { role: 'system', content: draftPrompt },
          { role: 'user', content: recipeMode ? 'Suggest ingredients as JSON.' : suggestPromo ? 'Generate the promo suggestion as JSON.' : 'Write the campaign message.' }
        ] : [
          { role: 'system', content: SYSTEM_PROMPT + '\n\n' + dashboardPrompt(req.body) },
          ...messages.map(({ role, content }) => ({ role, content }))
        ]
      })
    });
    if (response.status === 429) {
      return res.status(429).json({ error: 'AI chat is busy. Please try again shortly.' });
    }
    if (!response.ok) {
      console.error('Groq chat request failed', response.status);
      return res.status(502).json({ error: 'AI chat is temporarily unavailable. Please try again.' });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (answer && recipeMode) {
      const { name, ids, note, prepTime, servings, pantry, steps } = JSON.parse(answer);
      const rawIds = Array.isArray(ids) ? ids : [];
      const cleanIds = [...new Set(rawIds.filter(id => typeof id === 'string' && Object.hasOwn(HARVEST_CATALOG, id)))]
        .slice(0, harvestRecipe.remaining);
      const cleanList = (arr, maxItems, maxChars) => Array.isArray(arr)
        ? arr.filter(x => typeof x === 'string' && x.trim()).slice(0, maxItems).map(x => x.trim().slice(0, maxChars))
        : [];
      if (typeof name === 'string' && name.trim() && Array.isArray(ids) &&
        (recipePrompt ? cleanIds.length <= harvestRecipe.remaining : cleanIds.length === harvestRecipe.remaining)) {
        return res.status(200).json({
          recipe: {
            name: name.trim().slice(0, 80),
            ids: cleanIds,
            source: 'groq',
            ...(typeof note === 'string' && note.trim() ? { note: note.trim().slice(0, 140) } : {}),
            ...(typeof prepTime === 'string' && prepTime.trim() ? { prepTime: prepTime.trim().slice(0, 30) } : {}),
            ...(typeof servings === 'string' && servings.trim() ? { servings: servings.trim().slice(0, 30) } : {}),
            pantry: cleanList(pantry, 6, 70),
            steps: cleanList(steps, 6, 260)
          }
        });
      }
    } else if (answer && suggestPromo) {
      const { code, discount, validDays } = JSON.parse(answer);
      if (typeof code === 'string' && /^[A-Z0-9_-]{3,20}$/.test(code) &&
          Number.isInteger(discount) && discount >= 5 && discount <= 25 &&
          Number.isInteger(validDays) && validDays >= 1 && validDays <= 14) {
        return res.status(200).json({ suggestion: { code, discount, validDays } });
      }
    } else if (answer) {
      return res.status(200).json({ answer: answer.slice(0, 2000) });
    }
  } catch (error) {
    console.error('Groq chat request failed', error.name);
  }
  return res.status(502).json({ error: 'AI chat is temporarily unavailable. Please try again.' });
};
