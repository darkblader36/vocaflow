import React, { useState, useEffect, useRef } from "react";
import { Share2, Download } from "lucide-react";

export default function ShareCanvas({ title, big, subtitle, detail }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 1080, H = 1080;
    canvas.width = W; canvas.height = H;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#1e1b4b"); grad.addColorStop(1, "#312e81");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fbbf24"; ctx.font = "bold 44px Georgia"; ctx.textAlign = "center";
    ctx.fillText("VocaFlow", W / 2, 140);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 180px Georgia";
    ctx.fillText(big, W / 2, 480);
    ctx.font = "36px Arial"; ctx.fillStyle = "#e0e7ff";
    ctx.fillText(title, W / 2, 560);
    ctx.font = "28px Arial"; ctx.fillStyle = "#c7d2fe";
    ctx.fillText(subtitle, W / 2, 610);
    ctx.font = "26px Arial"; ctx.fillStyle = "#a5b4fc";
    const date = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
    ctx.fillText(date, W / 2, 950);
    ctx.font = "24px Arial"; ctx.fillStyle = "#818cf8";
    ctx.fillText(detail || "Aprendiendo inglés, una palabra a la vez 🎯", W / 2, 1000);
    setReady(true);
  }, [title, big, subtitle, detail]);

  const getBlob = () => new Promise((res) => canvasRef.current.toBlob((b) => res(b), "image/jpeg", 0.92));

  const download = async () => {
    const blob = await getBlob(); if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "vocaflow.jpg"; a.click();
    URL.revokeObjectURL(url);
  };
  const share = async () => {
    const blob = await getBlob(); if (!blob) return;
    const file = new File([blob], "vocaflow.jpg", { type: "image/jpeg" });
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Mi resultado", text: `${title} — ${subtitle}` });
        return;
      }
    } catch (e) { /* cancelado o no soportado */ }
    download();
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <canvas ref={canvasRef} className="w-full max-w-[240px] rounded-2xl shadow-lg border border-stone-200" />
      <div className="w-full grid grid-cols-2 gap-2">
        <button onClick={share} disabled={!ready} className="py-2.5 rounded-xl bg-indigo-950 text-white font-semibold flex items-center justify-center gap-2 text-xs disabled:opacity-40">
          <Share2 size={14} /> Compartir
        </button>
        <button onClick={download} disabled={!ready} className="py-2.5 rounded-xl bg-white border border-stone-200 text-slate-800 font-semibold flex items-center justify-center gap-2 text-xs disabled:opacity-40">
          <Download size={14} /> Descargar
        </button>
      </div>
    </div>
  );
}
