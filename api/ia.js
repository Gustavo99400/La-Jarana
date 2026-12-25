// Genera categorías con IA. Requiere las variables ANTHROPIC_API_KEY e IA_PIN en Vercel.
export default async function handler(req, res) {
  const { ANTHROPIC_API_KEY: key, IA_PIN: pin } = process.env;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!key || !pin) return res.status(503).json({ error: 'config' });
  const { q, spec, clave } = req.body || {};
  if (clave !== pin) return res.status(401).json({ error: 'pin' });
  if (typeof q !== 'string' || typeof spec !== 'string' || q.length > 200 || spec.length > 400)
    return res.status(400).json({ error: 'input' });
  const prompt = `Creas contenido en español latino para un juego de fiesta navideña en familia (hay niños y abuelos: nada sexual, ofensivo ni peligroso).
Pedido del jugador: ${JSON.stringify(q)}
Genera ${spec}
Sin repetidos. Responde SOLO un JSON: {"name":"título corto de máximo 30 caracteres","items":[...]}`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 3000, messages: [{ role: 'user', content: prompt }] })
  });
  if (!r.ok) return res.status(502).json({ error: 'api' });
  const data = await r.json();
  const text = (data.content || []).map(c => c.text || '').join('');
  try { return res.status(200).json(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))); }
  catch { return res.status(502).json({ error: 'format' }); }
}
