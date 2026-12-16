import { EVENTO } from "./evento.js";

const $ = (s) => document.querySelector(s);

/* ---------- preencher dados do evento ---------- */
$("#ev-data").textContent = EVENTO.dataExtenso;
$("#ev-hora").textContent = `A partir das ${EVENTO.horaTexto}`;
$("#ev-local").textContent = EVENTO.local;
$("#ev-end").innerHTML = `${EVENTO.endereco}<br>${EVENTO.bairroCidade}`;
$("#ev-prazo").textContent = EVENTO.prazoRsvpTexto;

const q = encodeURIComponent(EVENTO.buscaMapa);
$("#map").src = `https://www.google.com/maps?q=${q}&z=16&output=embed`;
$("#lnk-gmaps").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
$("#lnk-waze").href = `https://waze.com/ul?q=${q}&navigate=yes`;
$("#lnk-apple").href = `https://maps.apple.com/?q=${q}`;

const utc = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
$("#btn-gcal").href =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent("🎉 " + EVENTO.titulo)}` +
  `&dates=${utc(EVENTO.inicio)}/${utc(EVENTO.fim)}` +
  `&details=${encodeURIComponent(EVENTO.descricao + "\n\n" + location.origin)}` +
  `&location=${q}&ctz=America/Sao_Paulo`;

/* ---------- terminal digitando ---------- */
const linhas = [
  ["> prompt: \"como comemorar 28 anos?\"", ""],
  ["  analisando 28 anos de dados...", ""],
  ["  ✔ churrasco ...... recomendado", "ok"],
  ["  ✔ futebol ........ recomendado", "ok"],
  ["  ✔ cerveja ........ MUITO recomendado", "warn"],
  ["  ✔ amigos ......... obrigatório (você!)", "ok"],
  ["> deploy agendado: 30/01 • 13h 🚀", ""],
];
const typed = $("#typed");
(async () => {
  for (const [txt, cls] of linhas) {
    const span = document.createElement("span");
    if (cls) span.className = cls;
    typed.appendChild(span);
    for (const ch of txt) {
      span.textContent += ch;
      await new Promise((r) => setTimeout(r, 18 + Math.random() * 30));
    }
    typed.appendChild(document.createTextNode("\n"));
    await new Promise((r) => setTimeout(r, 220));
  }
  const cur = document.createElement("span");
  cur.className = "cur";
  typed.appendChild(cur);
})();

/* ---------- contagem regressiva ---------- */
const alvo = new Date(EVENTO.inicio).getTime();
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  let s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
  $("#cd-d").textContent = Math.floor(s / 86400);
  $("#cd-h").textContent = pad(Math.floor((s % 86400) / 3600));
  $("#cd-m").textContent = pad(Math.floor((s % 3600) / 60));
  $("#cd-s").textContent = pad(s % 60);
}
tick();
setInterval(tick, 1000);

/* ---------- falas do robô ---------- */
const falas = ["bora pro churras?", "a cerveja tá gelada 🍺", "quem chuta o pênalti?", "28.0 compilado ✔", "confirma aí embaixo 👇"];
let fi = 0;
setInterval(() => { $("#speech").textContent = falas[++fi % falas.length]; }, 3200);

/* ---------- fundo: rede neural ---------- */
const cv = $("#bg"), ctx = cv.getContext("2d");
let W, H, pts;
function resize() {
  W = cv.width = innerWidth * devicePixelRatio;
  H = cv.height = innerHeight * devicePixelRatio;
  const n = Math.min(70, Math.floor(innerWidth / 18));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 }));
}
resize();
addEventListener("resize", resize);
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
function draw() {
  ctx.clearRect(0, 0, W, H);
  const lim = 140 * devicePixelRatio;
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < lim) {
        ctx.strokeStyle = `rgba(198,255,61,${0.18 * (1 - d / lim)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(77,226,255,.6)";
    ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6 * devicePixelRatio, 0, 7); ctx.fill();
  }
  if (!reduz) requestAnimationFrame(draw);
}
draw();

/* ---------- reveal ao rolar ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
if (!new URLSearchParams(location.search).has("preview"))
  document.querySelectorAll(".notes, .where, .rsvp").forEach((el) => { el.classList.add("reveal"); io.observe(el); });

/* ---------- confete ---------- */
function confete() {
  const box = $("#confetti");
  const itens = ["🍺", "⚽", "🔥", "🎉", "🥩", "🍻"];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement("span");
    s.textContent = itens[i % itens.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    box.appendChild(s);
    setTimeout(() => s.remove(), 5500);
  }
}

/* ---------- ingresso para a galeria ---------- */
let meuNome = "";
try { meuNome = localStorage.getItem("moog-nome") || ""; } catch {}
async function salvarIngresso(btn) {
  const original = btn.textContent;
  btn.disabled = true; btn.textContent = "Gerando convite... ⏳";
  try {
    const img = await new Promise((ok, falha) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = falha;
      i.src = "/ingresso.jpg";
    });
    await Promise.race([document.fonts.load('700 64px "Unbounded"').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, 1080, 1920);
    const nome = meuNome || "Convidado especial";
    let size = 66;
    do { g.font = `700 ${size}px Unbounded, "Space Grotesk", sans-serif`; size -= 2; } while (g.measureText(nome).width > 860 && size > 28);
    g.fillStyle = "#e9f1ff"; g.textAlign = "center";
    g.fillText(nome, 540, 1130);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
    const file = new File([blob], "convite-moog-28.jpg", { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Convite MOOG v28.0" }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) {
    console.error(e);
    window.open("/ingresso.jpg", "_blank");
  } finally {
    btn.disabled = false; btn.textContent = original;
  }
}
document.querySelectorAll(".js-ingresso").forEach((b) => b.addEventListener("click", () => salvarIngresso(b)));

/* ---------- RSVP ---------- */
const form = $("#form"), msg = $("#msg"), btn = $("#enviar");
const acomp = $("#acomp"), acompLista = $("#acomp-lista");

function addAcomp(focar = true) {
  const n = acompLista.children.length + 1;
  const row = document.createElement("div");
  row.className = "acomp-row";
  row.innerHTML = `<input name="acomp" maxlength="80" placeholder="Nome do(a) companheiro(a)" aria-label="Nome do(a) companheiro(a)" autocomplete="off"><button type="button" aria-label="Remover">×</button>`;
  row.querySelector("button").onclick = () => {
    row.remove();
    if (!acompLista.children.length) { $("#ac-nao").checked = true; acomp.hidden = true; }
  };
  acompLista.appendChild(row);
  if (focar) row.querySelector("input").focus();
}
$("#acomp-add").onclick = () => addAcomp();
form.querySelectorAll('input[name="acompanhante"]').forEach((r) =>
  r.addEventListener("change", () => {
    const sim = $("#ac-sim").checked;
    acomp.hidden = !sim;
    if (sim && !acompLista.children.length) addAcomp();
  })
);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const nome = String(fd.get("nome") || "").trim();
  const erro = (t, el) => { msg.className = "msg err"; msg.textContent = "⚠️ " + t; el?.focus(); };
  if (nome.length < 2) return erro("Digite seu nome", $("#nome"));
  const vaiLevar = fd.get("acompanhante") === "sim";
  const acompanhantes = vaiLevar ? fd.getAll("acomp").map((x) => String(x).trim()).filter(Boolean) : [];
  if (vaiLevar && !acompanhantes.length)
    return erro("Digite o nome do(a) seu(sua) companheiro(a)", acompLista.querySelector("input"));
  btn.disabled = true;
  msg.className = "msg"; msg.textContent = "Enviando... ⏳";
  try {
    const r = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, acompanhantes, site: fd.get("site") }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.erro || "falha");
    const primeiro = nome.split(" ")[0];
    const extra = acompanhantes.length ? ` (+${acompanhantes.length})` : "";
    msg.className = "msg ok";
    msg.textContent = data.atualizado
      ? `✅ Resposta atualizada, ${primeiro}${extra}!`
      : `✅ Presença confirmada! Te vejo lá, ${primeiro}${extra} 🍻`;
    $("#speech").textContent = `valeu, ${primeiro}! 🍻`;
    meuNome = nome;
    try { localStorage.setItem("moog-nome", nome); } catch {}
    $("#ingresso-pos").hidden = false;
    confete();
    form.reset();
    acompLista.innerHTML = ""; acomp.hidden = true;
  } catch (err) {
    msg.className = "msg err";
    msg.textContent = `⚠️ ${err.message === "falha" ? "Não deu certo, tente de novo" : err.message}`;
  } finally {
    btn.disabled = false;
  }
});
