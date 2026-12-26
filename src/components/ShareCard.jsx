import { bossAl, bossEl } from "../data/regions";
import React, { useEffect, useRef, useState } from "react";
import { Share2, Download } from "lucide-react";
import { axo } from "../lib/axo";
import { iconCanvas } from "../lib/icons";
import { $t, locale, spaced } from "../lib/i18n";

const W = 1080, H = 1920; // 9:16, formato de estados e historias
const FONT = "-apple-system, 'SF Pro Display', Inter, system-ui, sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadSvg(svg) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

async function draw(canvas, d) {
  const ctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  await iconCanvas(ctx, "🔥📚");

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0F2E44"); bg.addColorStop(1, "#0B1D2B");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 650, 50, W / 2, 650, 620);
  glow.addColorStop(0, "rgba(45,106,104,.95)"); glow.addColorStop(1, "rgba(45,106,104,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  // burbujas
  ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc((i * 167) % W, (i * 263) % H, 10 + (i % 4) * 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#3FD0A8"; ctx.font = `900 76px ${FONT}`;
  ctx.fillText("VocaFlow", W / 2, 180);

  const svg = axo({ morph: d.axo.morph, acc: d.axo.acc, expr: d.passed || d.kind === "cert" || d.kind === "chapter" ? "celebrate" : "happy", size: 600 });
  const img = await loadSvg(svg);
  ctx.drawImage(img, (W - 600) / 2, 300, 600, 570);

  if (d.kind === "chapter") {
    ctx.fillStyle = "#F5B83D"; ctx.font = `800 44px ${FONT}`;
    ctx.fillText($t("C A P Í T U L O   {0}   C O M P L E T A D O", d.chapterId), W / 2, 990);
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 92px ${FONT}`;
    ctx.fillText(d.chapterTitle, W / 2, 1120, W - 80);
    ctx.fillStyle = "#FF8FAB"; ctx.font = `800 54px ${FONT}`;
    ctx.fillText($t("Vencí {0}", bossAl(d.bossName)), W / 2, 1220, W - 80);
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 200px ${FONT}`;
    ctx.fillText(`${d.pct}%`, W / 2, 1450);
    ctx.fillStyle = "#C9D6E0"; ctx.font = `500 40px ${FONT}`;
    ctx.fillText($t("{0} de {1} en el examen final", d.correct, d.total), W / 2, 1540, W - 80);
    ctx.fillText(new Date().toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }), W / 2, 1600);
  } else if (d.kind === "cert") {
    ctx.fillStyle = "#F5B83D"; ctx.font = `800 44px ${FONT}`;
    ctx.fillText($t("C E R T I F I C A D O"), W / 2, 990);
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 300px ${FONT}`;
    ctx.fillText(`${d.count}`, W / 2, 1270);
    ctx.fillStyle = "#FFFFFF"; ctx.font = `800 64px ${FONT}`;
    ctx.fillText($t("palabras dominadas"), W / 2, 1380, W - 80);
    ctx.fillStyle = "#C9D6E0"; ctx.font = `500 40px ${FONT}`;
    ctx.fillText(new Date().toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }), W / 2, 1470);
    ctx.fillStyle = "#3FD0A8"; ctx.font = `700 46px ${FONT}`;
    ctx.fillText($t("{0} y yo seguimos aprendiendo", d.name), W / 2, 1560, W - 80);
  } else { // el último dato de fillText es el ancho máximo: un texto largo en otro idioma se ajusta, no se corta
    ctx.fillStyle = "#F5B83D"; ctx.font = `800 44px ${FONT}`;
    ctx.fillText(d.passed ? spaced($t("PRUEBA SUPERADA")) : $t("P R U E B A   D E   R E G I Ó N"), W / 2, 990, W - 80);
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 300px ${FONT}`;
    ctx.fillText(`${d.pct}%`, W / 2, 1270);

    ctx.font = `110px ${FONT}`;
    [0, 1, 2].forEach((i) => {
      ctx.fillStyle = i < d.stars ? "#F5B83D" : "rgba(255,255,255,.2)";
      ctx.fillText("★", W / 2 + (i - 1) * 120, 1410);
    });

    ctx.fillStyle = "#FFFFFF"; ctx.font = `800 58px ${FONT}`;
    ctx.fillText(d.regionName, W / 2, 1530, W - 80);
    ctx.fillStyle = "#C9D6E0"; ctx.font = `500 40px ${FONT}`;
    ctx.fillText($t("{0} de {1} palabras correctas", d.correct, d.total), W / 2, 1595);
  }

  const chips = [$t("Nv {0}", d.level), `🔥 ${d.streak} ${d.streak === 1 ? $t("día") : $t("días")}`, `📚 ${d.words} ${d.words === 1 ? $t("palabra") : $t("palabras")}`];
  ctx.font = `700 38px ${FONT}`;
  const widths = chips.map((c) => ctx.measureText(c).width + 56);
  let x = (W - (widths.reduce((a, b) => a + b, 0) + 24 * (chips.length - 1))) / 2;
  chips.forEach((c, i) => {
    ctx.fillStyle = "rgba(255,255,255,.1)";
    roundRect(ctx, x, 1650, widths[i], 76, 24); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.fillText(c, x + widths[i] / 2, 1702);
    x += widths[i] + 24;
  });

  ctx.fillStyle = "#3FD0A8"; ctx.font = `700 42px ${FONT}`;
  ctx.fillText($t("¿Me ganas? · Aprende inglés con VocaFlow"), W / 2, 1850, W - 80);
}

// Imagen para compartir el resultado de una prueba (JPG 1080×1920).
export default function ShareCard(props) {
  const canvasRef = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let alive = true;
    draw(canvasRef.current, props)
      .then(() => alive && setPreview(canvasRef.current.toDataURL("image/jpeg", 0.85)))
      .catch((e) => console.warn("No se pudo dibujar la tarjeta", e));
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getBlob = () => new Promise((res) => canvasRef.current.toBlob((b) => res(b), "image/jpeg", 0.92));
  const download = async () => {
    const blob = await getBlob(); if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "vocaflow-resultado.jpg"; a.click();
    URL.revokeObjectURL(url);
  };
  const share = async () => {
    const blob = await getBlob(); if (!blob) return;
    const file = new File([blob], "vocaflow-resultado.jpg", { type: "image/jpeg" });
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: props.kind === "chapter"
          ? $t("¡Completé el capítulo {0} ({1}) de inglés en VocaFlow y vencí {2}!", props.chapterId, props.chapterTitle, bossAl(props.bossName))
          : props.kind === "cert"
          ? $t("¡Ya domino {0} palabras en inglés con VocaFlow!", props.count)
          : $t("Saqué {0}% en la prueba de {1} en VocaFlow. ¿Me ganas?", props.pct, props.regionName) });
        return;
      }
    } catch (e) { return; /* el usuario canceló */ }
    download();
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <canvas ref={canvasRef} className="hidden" />
      <div className="w-[150px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl">
        {preview && <img src={preview} alt={$t("Tarjeta para compartir")} className="w-full h-full object-cover" />}
      </div>
      <div className="w-full grid grid-cols-[1fr_auto] gap-2">
        <button onClick={share} disabled={!preview} className="h-14 rounded-[18px] flex items-center justify-center gap-2 text-[17px] font-extrabold text-[#3A2600] disabled:opacity-40"
          style={{ background: "linear-gradient(180deg,#FFCB5C,#F5B83D)", boxShadow: "0 0 28px rgba(245,184,61,.35)" }}>
          <Share2 size={19} strokeWidth={2.4} /> {props.kind === "cert" || props.kind === "chapter" ? $t("Compartir certificado") : $t("Compartir resultado")}
        </button>
        <button onClick={download} disabled={!preview} aria-label={$t("Descargar imagen")} className="h-14 w-14 rounded-[18px] border-[1.5px] border-white/30 flex items-center justify-center disabled:opacity-40">
          <Download size={20} color="#fff" strokeWidth={2.3} />
        </button>
      </div>
    </div>
  );
}
