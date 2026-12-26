import React, { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { axo, headRise, crowned } from "../lib/axo";
import { iconCanvas } from "../lib/icons";
import { bubbleSvg } from "./BubbleBattle";
import { rankPlayers, teamScores } from "../lib/challenge";
import { $t, spaced } from "../lib/i18n";

// Imagen para compartir el resultado de un reto (JPG 1080×1920, formato de estados e historias):
// 1 vs 1 (los dos Axos: el ganador con corona y el perdedor mojado), batallas (podio) y 2 vs 2 (equipos).
const W = 1080, H = 1920;
const FONT = "-apple-system, 'SF Pro Display', Inter, system-ui, sans-serif";

const loadSvg = (svg) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
});
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const fit = (ctx, text, max, weight, size) => { // achica la letra si el texto no cabe
  let s = size; ctx.font = `${weight} ${s}px ${FONT}`;
  while (ctx.measureText(text).width > max && s > 30) { s -= 4; ctx.font = `${weight} ${s}px ${FONT}`; }
};

// Un Axo con su cara, y si toca: corona, espuma y gotas (perdedor), medalla (2.º).
async function drawAxo(ctx, p, x, y, size, { expr = "happy", crown, wet, medal, flip } = {}) {
  const acc = crown ? crowned(p.a) : p.a;
  const img = await loadSvg(axo({ morph: p.m, acc, expr, size, mirror: !!flip, sparkles: expr === "celebrate" }));
  ctx.save();
  if (flip) { ctx.translate(x + size / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + size / 2), 0); }
  ctx.drawImage(img, x, y, size, size * 0.95);
  ctx.restore();
  const rise = size * headRise(acc) / 216; // la corona y la espuma van encima del sombrero
  ctx.textAlign = "center";
  if (crown) { ctx.font = `${Math.round(size * 0.3)}px ${FONT}`; ctx.fillText("👑", x + size / 2, y + size * 0.12 - rise); }
  if (medal) { ctx.font = `${Math.round(size * 0.22)}px ${FONT}`; ctx.fillText("🥈", x + size / 2, y + size * 0.88); }
  if (wet) {
    [[-0.12, 0.02, 0.09], [0, -0.03, 0.11], [0.12, 0.02, 0.08], [-0.05, 0.07, 0.06], [0.07, -0.08, 0.05]].forEach(([dx, dy, r]) => {
      const g = ctx.createRadialGradient(x + size * (0.5 + dx - r / 3), y - rise + size * (0.14 + dy - r / 3), 1, x + size * (0.5 + dx), y - rise + size * (0.14 + dy), size * r);
      g.addColorStop(0, "#fff"); g.addColorStop(0.7, "#DDF3FF"); g.addColorStop(1, "#A9DCF5");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + size * (0.5 + dx), y - rise + size * (0.14 + dy), size * r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = `${Math.round(size * 0.12)}px ${FONT}`;
    ctx.fillText("💧", x + size * 0.12, y + size * 0.45); ctx.fillText("💧", x + size * 0.88, y + size * 0.55);
  }
}

async function draw(canvas, d) {
  const ctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  await iconCanvas(ctx, `👑🥈💧${[d.label, d.title, d.detail, d.tally, d.dueler].join(" ")}`);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2A2456"); bg.addColorStop(0.55, "#141A33"); bg.addColorStop(1, "#0A1A27");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 760, 40, W / 2, 760, 640);
  glow.addColorStop(0, "rgba(245,184,61,.28)"); glow.addColorStop(1, "rgba(245,184,61,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(190,235,255,.18)"; ctx.lineWidth = 4;
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc((i * 211) % W, (i * 307) % H, 10 + (i % 4) * 12, 0, Math.PI * 2); ctx.stroke(); }

  ctx.textAlign = "center";
  ctx.fillStyle = "#3FD0A8"; ctx.font = `900 76px ${FONT}`; ctx.fillText("VocaFlow", W / 2, 170);
  ctx.fillStyle = "#F5B83D"; ctx.font = `800 40px ${FONT}`;
  ctx.fillText(spaced(d.label.toUpperCase()), W / 2, 250, W - 80);

  const players = d.players;
  const me = players.find((p) => p.me) || players[0];

  if (d.kind === "daily") {
    // Reto del día: mi Axo grande y mi lugar entre todos.
    await drawAxo(ctx, me, (W - 460) / 2, 410, 460, { expr: d.rank && d.rank <= 3 ? "celebrate" : "content", crown: d.rank === 1, medal: d.rank === 2 });
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 220px ${FONT}`;
    ctx.fillText(d.rank ? `#${d.rank}` : `${me.p}`, W / 2, 1080);
    ctx.fillStyle = "#C9D6E0"; ctx.font = `700 52px ${FONT}`;
    ctx.fillText(d.rank ? (d.total === 1 ? $t("de 1 jugador hoy") : $t("de {0} jugadores hoy", d.total)) : $t("puntos"), W / 2, 1160);
    ctx.fillStyle = "#EAF2F7"; ctx.font = `700 44px ${FONT}`;
    ctx.fillText($t("{0} puntos · {1}/10 correctas", me.p, me.c), W / 2, 1240);
  } else if (d.kind === "duel") {
    const rival = players.find((p) => !p.me) || players[1];
    const iWon = me.p > rival.p, tie = me.p === rival.p;
    const size = 400;
    await drawAxo(ctx, me, 70, 470, size, { expr: tie ? "content" : iWon ? "celebrate" : "sad", crown: iWon, wet: !iWon && !tie, flip: true });
    await drawAxo(ctx, rival, W - 70 - size, 470, size, { expr: tie ? "content" : iWon ? "sad" : "celebrate", crown: !iWon && !tie, wet: iWon });
    ctx.fillStyle = "#9FB3C2"; ctx.font = `900 70px ${FONT}`; ctx.fillText("VS", W / 2, 720);
    if (!tie) { // la burbuja del ganador y el "¡PLOP!" sobre el perdedor
      const winner = iWon ? me : rival;
      const bx = iWon ? W - 70 - size / 2 : 70 + size / 2;
      const b = await loadSvg(bubbleSvg(winner.b || "classic").replace('width="100%" height="100%"', 'width="120" height="120"'));
      ctx.globalAlpha = 0.9; ctx.drawImage(b, bx - 210, 380, 120, 120); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(bx, 440); ctx.rotate(-0.12);
      ctx.font = `900 84px ${FONT}`; ctx.lineWidth = 12; ctx.strokeStyle = "#2A6FB0"; ctx.strokeText($t("¡PLOP!"), 40, 0);
      ctx.fillStyle = "#fff"; ctx.fillText($t("¡PLOP!"), 40, 0); ctx.restore();
    }
    [[me, 70 + size / 2, iWon], [rival, W - 70 - size / 2, !iWon && !tie]].forEach(([p, cx, win]) => {
      ctx.fillStyle = "#fff"; fit(ctx, p.me ? $t("Yo") : p.n, 400, 800, 56); ctx.fillText(p.me ? $t("Yo") : p.n, cx, 970);
      ctx.fillStyle = win ? "#F5B83D" : "#EAF2F7"; ctx.font = `900 120px ${FONT}`; ctx.fillText(String(p.p), cx, 1100);
      ctx.fillStyle = "#9FB3C2"; ctx.font = `600 38px ${FONT}`; ctx.fillText(p.note ?? $t("{0}/10 correctas", p.c), cx, 1155);
    });
  } else if (d.kind === "team") {
    const sc = teamScores(players);
    const win = sc.A === sc.B ? null : sc.A > sc.B ? "A" : "B";
    const size = 230;
    const teams = ["A", "B"].map((t) => players.filter((p) => p.t === t));
    for (let ti = 0; ti < 2; ti++) {
      const list = teams[ti];
      const t = ti ? "B" : "A";
      const won = win === t, lost = win && !won;
      const mvp = won ? rankPlayers(list)[0] : null;
      for (let i = 0; i < list.length; i++) {
        const x = ti === 0 ? 40 + i * 240 : W - 40 - size - (list.length - 1 - i) * 240;
        await drawAxo(ctx, list[i], x, 560, size, { expr: !win ? "content" : won ? "celebrate" : "grumpy", crown: list[i] === mvp, wet: lost, flip: ti === 0 });
        ctx.fillStyle = "#fff"; fit(ctx, list[i].me ? $t("Yo") : list[i].n, 220, 800, 40); ctx.fillText(list[i].me ? $t("Yo") : list[i].n, x + size / 2, 850);
        ctx.fillStyle = "#C9D6E0"; ctx.font = `700 40px ${FONT}`; ctx.fillText(String(list[i].p), x + size / 2, 900);
      }
      const cx = ti === 0 ? W * 0.27 : W * 0.73;
      ctx.fillStyle = won ? "rgba(245,184,61,.18)" : "rgba(255,255,255,.07)";
      roundRect(ctx, cx - 200, 960, 400, 190, 36); ctx.fill();
      ctx.fillStyle = "#9FB3C2"; ctx.font = `700 38px ${FONT}`; ctx.fillText(me.t === t ? $t("Mi equipo") : $t("Rivales"), cx, 1020);
      ctx.fillStyle = won ? "#F5B83D" : "#EAF2F7"; ctx.font = `900 96px ${FONT}`; ctx.fillText(String(sc[t]), cx, 1115);
    }
    ctx.fillStyle = "#9FB3C2"; ctx.font = `900 40px ${FONT}`; ctx.fillText("VS", W / 2, 720);
  } else {
    // Batallas (3 o 5): podio, el 1.º al centro y más alto.
    const ranked = rankPlayers(players);
    const n = ranked.length;
    const order = n >= 4 ? [3, 1, 0, 2, 4].filter((i) => i < n) : n === 3 ? [1, 0, 2] : [0, 1];
    const size = n >= 5 ? 180 : n === 4 ? 210 : 250;
    const gap = W / order.length;
    const podium = [190, 130, 90];
    const colors = ["#F5B83D", "#C9D2DC", "#D08A4E"];
    for (let k = 0; k < order.length; k++) {
      const place = order[k], p = ranked[place];
      const cx = gap * (k + 0.5);
      const ph = podium[place] || 40;
      const baseY = 1180;
      ctx.fillStyle = place < 3 ? colors[place] : "rgba(255,255,255,.14)";
      roundRect(ctx, cx - gap * 0.42, baseY - ph, gap * 0.84, ph, 18); ctx.fill();
      ctx.fillStyle = place < 3 ? "#3A2400" : "#fff";
      if (place < 3) { ctx.font = `900 56px ${FONT}`; ctx.fillText($t("{0}°", place + 1), cx, baseY - ph + 66); }
      else { ctx.font = `900 30px ${FONT}`; ctx.fillText($t("{0}°", place + 1), cx, baseY - 9); } // base baja: el número adentro
      await drawAxo(ctx, p, cx - size / 2, baseY - ph - size * 0.94, size, {
        expr: place === 0 ? "celebrate" : place === n - 1 ? "sad" : n >= 4 && place === n - 2 ? "grumpy" : "content",
        crown: place === 0, medal: place === 1 && n >= 3, wet: place === n - 1 || (n >= 4 && place === n - 2),
      });
      ctx.fillStyle = p.me ? "#3FD0A8" : "#fff"; fit(ctx, p.me ? $t("Yo") : p.n, gap * 0.9, 800, 40); ctx.fillText(p.me ? $t("Yo") : p.n, cx, baseY + 60);
      ctx.fillStyle = "#C9D6E0"; ctx.font = `700 40px ${FONT}`; if (p.note) fit(ctx, p.note, gap * 0.92, 700, 34); ctx.fillText(p.note ?? String(p.p), cx, baseY + 110);
    }
  }

  // Título y detalle.
  ctx.fillStyle = d.titleColor || "#F5B83D"; fit(ctx, d.title, W - 120, 900, 96); ctx.fillText(d.title, W / 2, 1400);
  if (d.detail) { ctx.fillStyle = "#EAF2F7"; fit(ctx, d.detail, W - 140, 700, 48); ctx.fillText(d.detail, W / 2, 1480); }
  if (d.tally) {
    ctx.font = `700 40px ${FONT}`;
    const w = ctx.measureText(d.tally).width + 80;
    ctx.fillStyle = "rgba(255,255,255,.1)"; roundRect(ctx, (W - w) / 2, 1540, w, 80, 28); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(d.tally, W / 2, 1594);
  }
  if (d.dueler) { ctx.fillStyle = "#C9D6E0"; ctx.font = `600 38px ${FONT}`; ctx.fillText(d.dueler, W / 2, 1700, W - 80); }
  ctx.fillStyle = "#3FD0A8"; fit(ctx, $t("¿Me ganas? · Aprende inglés con VocaFlow"), W - 80, 800, 46); ctx.fillText($t("¿Me ganas? · Aprende inglés con VocaFlow"), W / 2, 1840);
}

// Botón "Compartir imagen": la imagen se prepara al aparecer el resultado para compartirla al instante
// (en iPhone la hoja de compartir debe abrirse en el mismo toque).
export default function BattleShareCard({ data, text, className = "" }) {
  const canvasRef = useRef(null);
  const [file, setFile] = useState(null);
  useEffect(() => {
    let alive = true;
    draw(canvasRef.current, data)
      .then(() => new Promise((res) => canvasRef.current.toBlob(res, "image/jpeg", 0.92)))
      .then((blob) => { if (alive && blob) setFile(new File([blob], "vocaflow-reto.jpg", { type: "image/jpeg" })); })
      .catch((e) => console.warn("No se pudo dibujar la imagen del reto", e));
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const share = async () => {
    if (!file) return;
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
    } catch (e) { return; } // canceló
    const url = URL.createObjectURL(file);
    const a = document.createElement("a"); a.href = url; a.download = "vocaflow-reto.jpg"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return (
    <>
      <canvas ref={canvasRef} className="hidden" />
      <button onClick={share} disabled={!file} data-testid="share-image"
        className={`w-full h-12 rounded-[18px] border-[1.5px] border-[#F5B83D]/60 text-[#FFE2A0] font-extrabold flex items-center justify-center gap-2 disabled:opacity-40 ${className}`}>
        <Camera size={18} /> {$t("Compartir imagen")}
      </button>
    </>
  );
}

export { draw as drawBattleShare };
