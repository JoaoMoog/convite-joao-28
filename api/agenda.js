import { EVENTO } from "../evento.js";

const ics = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

// Gera o .ics (funciona no iPhone, Mac, Android e Outlook)
export default function handler(req, res) {
  const url = `https://${req.headers.host}`;
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//convite-joao//pt-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:aniversario-joao-28-${ics(EVENTO.inicio)}@convite`,
    `DTSTAMP:${ics(Date.now())}`,
    `DTSTART:${ics(EVENTO.inicio)}`,
    `DTEND:${ics(EVENTO.fim)}`,
    `SUMMARY:${esc("🎉 " + EVENTO.titulo)}`,
    `DESCRIPTION:${esc(EVENTO.descricao + "\n\nConvite: " + url)}`,
    `LOCATION:${esc(EVENTO.buscaMapa)}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Amanhã tem churrasco do MOOG!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'inline; filename="aniversario-moog.ics"');
  res.status(200).send(linhas.join("\r\n"));
}
