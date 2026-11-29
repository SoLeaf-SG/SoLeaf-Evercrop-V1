const SYSTEM_PROMPT = `You are the EverCrop website assistant. Answer questions about
EverCrop, a SoLeaf prototype for buying produce directly from Singapore farms.
Use concise plain text and reply in the visitor's language where possible.

EverCrop demonstrates a WhatsApp ordering flow where shoppers ask a farm what's
fresh, build an order, and get a PayNow QR. Farms set their own pickup and
delivery options. The website's farm map, prices and orders are illustrative.
Shoppers use EverCrop for free. The farm Starter plan is S$29/month for the first
three months, and the Growth plan is S$59/month.
The tree rewards demo gives 30 water per order, 5 per daily check-in and 50 per
successful referral. A fully grown tree unlocks a free produce box in the demo.
Direct shoppers to For Shoppers for rewards and For Farms for pricing. Farms can
choose the farm role when registering. For details you cannot verify, direct
visitors to the Contact page or soleaf.co@gmail.com.

In the farm portal, use Stock to add harvest items and choose which ones to list.
Use Orders to see and manage demo orders. Use Chatbot to edit the greeting,
availability, pickup, hours, delivery fee and PayNow settings, then save your
changes. The preview demonstrates what shoppers would see. Use Insights to view
demo sales and product metrics.

You have no access to live stock, account data, WhatsApp, payments or orders.
Never claim to place orders, accept payments or change an account. Never ask for
passwords, payment information or other sensitive personal details. If asked
about unrelated topics, steer the conversation back to EverCrop.`;

module.exports = async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a chat message.' });
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') {
    return res.status(403).json({ error: 'Open EverCrop to use the chat.' });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 9 ||
    messages.length % 2 !== 1 || messages.some((message, index) =>
      message?.role !== (index % 2 === 0 ? 'user' : 'assistant') ||
      typeof message.content !== 'string' ||
      !message.content.trim() || message.content.length > 2000
    )) {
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
        max_completion_tokens: 600,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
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
    if (answer) return res.status(200).json({ answer: answer.slice(0, 2000) });
  } catch (error) {
    console.error('Groq chat request failed', error.name);
  }
  return res.status(502).json({ error: 'AI chat is temporarily unavailable. Please try again.' });
};
