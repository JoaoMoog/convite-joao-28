import { chave, existe, salvar } from "./_store.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "Método não permitido" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    if (body.site) return res.status(200).json({ ok: true }); // honeypot anti-robô
    const nome = String(body.nome || "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (nome.length < 2) return res.status(400).json({ erro: "Digite seu nome" });
    const acompanhantes = (Array.isArray(body.acompanhantes) ? body.acompanhantes : [])
      .map((x) => String(x || "").replace(/\s+/g, " ").trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 15);

    const k = chave(nome);
    const atualizado = await existe(k);
    await salvar(k, { nome, acompanhantes, em: new Date().toISOString() });
    return res.status(200).json({ ok: true, atualizado });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "Falha ao salvar. Tente de novo." });
  }
}
