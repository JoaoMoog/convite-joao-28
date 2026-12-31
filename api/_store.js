// Armazenamento das confirmações no Vercel Blob (privado).
// Cada pessoa vira um arquivo rsvps/<nome-normalizado>.json
import { put, list, get, del } from "@vercel/blob";

export const chave = (nome) =>
  nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sem-nome";

export async function existe(k) {
  const { blobs } = await list({ prefix: `rsvps/${k}.json`, limit: 1 });
  return blobs.length > 0;
}

export async function salvar(k, registro) {
  await put(`rsvps/${k}.json`, JSON.stringify(registro), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function excluir(k) {
  await del(`rsvps/${k}.json`);
}

export async function todos() {
  const paths = [];
  let cursor;
  do {
    const r = await list({ prefix: "rsvps/", cursor, limit: 1000 });
    paths.push(...r.blobs.map((b) => b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const itens = await Promise.all(
    paths.map(async (p) => {
      const f = await get(p, { access: "private" });
      if (!f) return null;
      const registro = JSON.parse(await new Response(f.stream).text());
      return { ...registro, id: p.slice("rsvps/".length, -".json".length) };
    })
  );
  return itens.filter(Boolean);
}
