// Apaga todas as confirmações. Mostra só a quantidade (o log do repositório é público).
import { list, del } from "@vercel/blob";
const blobs = [];
let cursor;
do { const r = await list({ prefix: "rsvps/", cursor, limit: 1000 }); blobs.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
if (blobs.length) await del(blobs.map((b) => b.url));
console.log(`APAGADOS: ${blobs.length}`);
