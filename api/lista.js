import { todos, excluir } from "./_store.js";

// Lista de confirmados (GET) e exclusão de um convidado (DELETE ?id=) — protegida pela variável ADMIN_SENHA.
export default async function handler(req, res) {
  const senha = req.headers["x-senha"] || req.query.senha;
  if (!process.env.ADMIN_SENHA || senha !== process.env.ADMIN_SENHA)
    return res.status(401).json({ erro: "Senha incorreta" });
  if (req.method !== "GET" && req.method !== "DELETE")
    return res.status(405).json({ erro: "Método não permitido" });
  try {
    if (req.method === "DELETE") {
      const id = String(req.query.id || "");
      if (!/^[a-z0-9-]+$/.test(id)) return res.status(400).json({ erro: "Convidado inválido" });
      await excluir(id);
      return res.status(200).json({ ok: true });
    }
    // compatível com confirmações antigas (acompanhante: true/false, sem nomes)
    const lista = (await todos()).map((x) => ({
      id: x.id,
      nome: x.nome,
      em: x.em,
      acompanhantes: Array.isArray(x.acompanhantes) ? x.acompanhantes : x.acompanhante ? ["(sem nome)"] : [],
    }));
    lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    const acompanhantes = lista.reduce((t, x) => t + x.acompanhantes.length, 0);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ confirmados: lista.length, acompanhantes, totalPessoas: lista.length + acompanhantes, lista });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: e.message });
  }
}
