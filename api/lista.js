import { todos } from "./_store.js";

// Lista de confirmados — protegida pela variável ADMIN_SENHA.
export default async function handler(req, res) {
  const senha = req.headers["x-senha"] || req.query.senha;
  if (!process.env.ADMIN_SENHA || senha !== process.env.ADMIN_SENHA)
    return res.status(401).json({ erro: "Senha incorreta" });
  try {
    // compatível com confirmações antigas (acompanhante: true/false, sem nomes)
    const lista = (await todos()).map((x) => ({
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
