import React, { useEffect, useState } from "react";
import { X, Mail, Check, CloudUpload, LogOut } from "lucide-react";
import Axo from "../components/Axo";
import {
  AUTH_METHODS, accountInfo, startEmailSave, verifyEmailSave, startEmailLogin, verifyEmailLogin,
  startOAuth, cloudSaveProgress, cloudLoadProgress, signOutHere,
} from "../lib/cloud";
import { unpackSnapshot, storeCourses, packSnapshot } from "../lib/storage";
import { levelFromXp } from "../lib/game";
import { $t } from "../lib/i18n";

const DARK_BG = "radial-gradient(120% 60% at 50% 0%, #17405A 0%, #0D2131 60%, #0A1A27 100%)";
const GOLD = { background: "linear-gradient(160deg,#F5B83D,#E39A1E)", color: "#3A2400" };
export const LAST_SYNC_KEY = "vocaflow.lastsync.v1";

// Mensajes de error en español simple.
function niceError(e) {
  const t = `${e?.code || ""} ${e?.message || ""}`.toLowerCase();
  if (/rate|429|seconds|too many/.test(t)) return $t("Espera un minuto antes de pedir otro código.");
  if (/otp|token|expired|invalid.*code|403/.test(t)) return $t("El código no es correcto o ya venció. Pide otro.");
  if (/signup|not.*found|user not/.test(t)) return $t("No hay ninguna cuenta con ese correo. Primero guarda tu progreso con él.");
  if (/email.*invalid|invalid.*email|validation/.test(t)) return $t("Revisa que el correo esté bien escrito.");
  if (/offline|abort|fetch|network/.test(t)) return $t("Sin internet. Intenta otra vez.");
  return $t("Algo salió mal. Intenta otra vez.");
}
// Resumen de una copia: todos sus cursos juntos.
const summary = (d) => {
  const { courses, profile } = unpackSnapshot(d);
  const list = Object.values(courses);
  const words = list.reduce((n, p) => n + Object.values(p.cards).filter((c) => c.stage && c.stage !== "new").length, 0);
  const xp = Math.max(profile.topXp || 0, ...list.map((p) => p.xp || 0));
  return { level: levelFromXp(xp).level, words, xp, name: profile.axo?.name || "Axo" };
};
const when = (ms) => {
  if (!ms) return $t("nunca");
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return $t("hace un momento");
  if (m < 60) return $t("hace {0} min", m);
  const h = Math.round(m / 60);
  return h < 24 ? $t("hace {0} h", h) : $t("hace {0} días", Math.round(h / 24));
};

// "Guardar mi progreso": convierte la cuenta automática en una cuenta con correo (código de 6 dígitos),
// Google o Apple, y permite entrar en otro celular para recuperar el progreso.
// mode "afterOAuth": se acaba de volver de Google/Apple (falta decidir qué progreso usar).
export default function AccountScreen({ store, mode, onClose }) {
  const [info, setInfo] = useState(accountInfo);
  const [step, setStep] = useState(mode === "afterOAuth" ? "merge" : info.saved && !info.expired ? "saved" : "home");
  const [flow, setFlow] = useState(info.expired || mode === "login" ? "login" : "save"); // "save" (guardar este progreso) | "login" (entrar)
  const [email, setEmail] = useState(info.email || "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(mode === "oauthError" ? $t("Algo salió mal. Intenta otra vez.") : "");
  const [remote, setRemote] = useState(null); // copia guardada en la cuenta
  const [lastSync, setLastSync] = useState(() => Number(localStorage.getItem(LAST_SYNC_KEY)) || 0);

  const uploadLocal = async () => {
    const r = await cloudSaveProgress(store.exportSnapshot());
    if (r) { localStorage.setItem(LAST_SYNC_KEY, String(Date.now())); setLastSync(Date.now()); }
    return !!r;
  };
  const useRemote = (data) => { store.importSnapshot(data); localStorage.setItem(LAST_SYNC_KEY, String(Date.now())); setStep("done"); };
  // Después de entrar: ¿hay progreso guardado en la cuenta? Si sí, se pregunta cuál usar.
  const afterSignIn = async () => {
    setInfo(accountInfo());
    const r = await cloudLoadProgress();
    if (r?.data?.cards) {
      const here = summary(packSnapshot(store.exportSnapshot()));
      if (!here.words && !here.xp) { useRemote(r.data); return; } // celular nuevo: no hay nada que elegir
      setRemote(r); setStep("merge"); return;
    }
    await uploadLocal();
    setStep("done");
  };
  useEffect(() => { if (mode === "afterOAuth") run(afterSignIn); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn) => { setBusy(true); setError(""); try { await fn(); } catch (e) { setError(niceError(e)); } finally { setBusy(false); } };
  const sendCode = () => run(async () => {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw Object.assign(new Error("email invalid"), { code: "validation" });
    setEmail(clean);
    if (flow === "save") { const how = await startEmailSave(clean); if (how === "login") setFlow("login"); }
    else await startEmailLogin(clean);
    setCode(""); setStep("code");
  });
  const verify = () => run(async () => {
    const t = code.replace(/\D/g, "");
    if (t.length < 6) throw Object.assign(new Error("invalid code"), { code: "otp" });
    if (flow === "save") { await verifyEmailSave(email, t); await uploadLocal(); setInfo(accountInfo()); setStep("done"); }
    else { await verifyEmailLogin(email, t); await afterSignIn(); }
  });

  const shell = (children) => (
    <div className="fixed inset-0 z-[46] flex flex-col text-[#EAF2F7] max-w-sm mx-auto" style={{ background: DARK_BG }}>
      <div className="flex items-center px-4 pt-3">
        <button onClick={onClose} aria-label={$t("Cerrar")} className="w-10 h-10 -ml-1 flex items-center justify-center"><X size={24} color="#9FB3C2" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-10 flex flex-col">{children}</div>
    </div>
  );
  const errorBox = error && <p className="mt-3 text-[13.5px] font-bold rounded-2xl px-3 py-2.5 bg-[#FF8FAB]/12 border border-[#FF8FAB]/40 text-[#FFD0DC]">{error}</p>;
  const ProviderBtn = ({ id, label, icon, style }) => {
    const on = AUTH_METHODS[id];
    if (!on) return null; // solo se muestran las formas activadas
    return (
      <button onClick={() => run(() => startOAuth(id, flow === "save"))} disabled={busy}
        className="w-full h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2.5 disabled:opacity-45" style={style}>
        <span className="text-xl leading-none">{icon}</span> {label}
      </button>
    );
  };

  // ----- Inicio: elegir cómo guardar (o entrar) -----
  if (step === "home") {
    const saving = flow === "save";
    return shell(
      <>
        <div className="flex flex-col items-center text-center">
          <Axo morph={store.axo.morph} acc={store.axo.acc} expr={saving ? "celebrate" : "wink"} size={118} full live />
          <p className="text-2xl font-black mt-2">{saving ? $t("Guarda tu progreso") : $t("Entra a tu cuenta")}</p>
          <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">
            {saving ? $t("Así no lo pierdes si cambias de celular, y puedes seguir donde te quedaste en cualquier lugar.")
              : info.expired ? $t("Tu sesión terminó. Entra otra vez para seguir guardando tu progreso.") : $t("Recupera el progreso que guardaste en otro celular.")}
          </p>
        </div>
        <div className="flex flex-col gap-2.5 mt-6">
          <ProviderBtn id="apple" label={saving ? $t("Guardar con Apple") : $t("Entrar con Apple")} style={{ background: "#fff", color: "#000" }}
            icon={<svg width="18" height="20" viewBox="0 0 17 20" aria-hidden="true"><path fill="#000" d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.9 3.4-.9 1.6 0 2 .9 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-3-4.3zM11.5 3c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.3-.6 3-1.5z"/></svg>} />
          <ProviderBtn id="google" label={saving ? $t("Guardar con Google") : $t("Entrar con Google")} icon="G" style={{ background: "#fff", color: "#1F1F1F" }} />
          {AUTH_METHODS.email && <button onClick={() => setStep("email")}
            className="w-full h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2.5 disabled:opacity-45" style={GOLD}>
            <Mail size={19} /> {saving ? $t("Guardar con mi correo") : $t("Entrar con mi correo")}
          </button>}
        </div>
        {errorBox}
        <div className="flex-1" />
        <button onClick={() => { setFlow(saving ? "login" : "save"); setError(""); }} className="mt-6 text-[14px] font-bold text-[#6CC4FF]">
          {saving ? $t("¿Ya guardaste en otro celular? Entra aquí") : $t("Prefiero guardar el progreso de este celular")}
        </button>
      </>
    );
  }

  // ----- Correo -----
  if (step === "email") {
    return shell(
      <>
        <p className="text-2xl font-black mt-2">{flow === "save" ? $t("Tu correo") : $t("Entra con tu correo")}</p>
        <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">{$t("Te mandaremos un código de 6 números. No necesitas contraseña.")}</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" placeholder="tucorreo@ejemplo.com"
          className="mt-5 w-full h-14 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-[17px] outline-none focus:border-[#3FD0A8]" />
        {errorBox}
        <div className="flex-1" />
        <button onClick={sendCode} disabled={busy || !email.trim()} className="mt-6 w-full h-14 rounded-[18px] font-extrabold text-[16px] disabled:opacity-50" style={GOLD}>
          {busy ? $t("Enviando…") : $t("Enviarme el código")}
        </button>
        <button onClick={() => setStep("home")} className="mt-2 h-12 text-[14px] font-bold text-[#9FB3C2]">{$t("Atrás")}</button>
      </>
    );
  }
  if (step === "code") {
    return shell(
      <>
        <p className="text-2xl font-black mt-2">{$t("Escribe el código")}</p>
        <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">{$t("Lo mandamos a")} <b className="text-white">{email}</b>{$t(". Si no llega en un minuto, revisa la carpeta de spam.")}</p>
        <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••"
          className="mt-5 w-full h-16 rounded-2xl bg-white/[.08] border border-white/15 px-4 text-white text-[30px] font-black tracking-[.4em] text-center outline-none focus:border-[#3FD0A8]" />
        {errorBox}
        <div className="flex-1" />
        <button onClick={verify} disabled={busy || code.length < 6} className="mt-6 w-full h-14 rounded-[18px] font-extrabold text-[16px] disabled:opacity-50" style={GOLD}>
          {busy ? $t("Revisando…") : $t("Confirmar")}
        </button>
        <button onClick={sendCode} disabled={busy} className="mt-2 h-12 text-[14px] font-bold text-[#6CC4FF]">{$t("Mandar otro código")}</button>
      </>
    );
  }

  // ----- Ya hay progreso en la cuenta: ¿cuál usar? -----
  if (step === "merge") {
    if (!remote) return shell(<p className="text-center mt-10 text-[#C9D6E0]">{error || $t("Revisando tu cuenta…")}</p>);
    const cloud = summary(remote.data), here = summary(packSnapshot(store.exportSnapshot()));
    const Card = ({ title, s, onPick, primary }) => (
      <button onClick={onPick} disabled={busy} className="w-full rounded-[18px] px-4 py-3 text-left border flex items-center gap-3"
        style={primary ? { background: "rgba(245,184,61,.14)", borderColor: "rgba(245,184,61,.5)" } : { background: "rgba(255,255,255,.05)", borderColor: "rgba(255,255,255,.12)" }}>
        <span className="flex-1">
          <span className="block text-[15px] font-extrabold">{title}</span>
          <span className="block text-[13px] text-[#C9D6E0]">{$t("{0} · Nivel {1} · {2} palabras", s.name, s.level, s.words)}</span>
        </span>
        <span className="text-[#9FB3C2] text-lg">›</span>
      </button>
    );
    return shell(
      <>
        <p className="text-2xl font-black mt-2">{$t("¿Qué progreso usamos?")}</p>
        <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">{$t("Tu cuenta ya tiene progreso guardado. Elige con cuál seguir; el otro se reemplaza.")}</p>
        <div className="flex flex-col gap-2.5 mt-5">
          <Card title={$t("El guardado en mi cuenta")} s={cloud} primary onPick={() => run(async () => useRemote(remote.data))} />
          <Card title={$t("El de este celular")} s={here} onPick={() => run(async () => { storeCourses(unpackSnapshot(remote.data), false); await uploadLocal(); setStep("done"); })} />
        </div>
        {errorBox}
      </>
    );
  }

  // ----- Listo -----
  if (step === "done") {
    const i = accountInfo();
    return shell(
      <>
        <div className="flex flex-col items-center text-center mt-4">
          <Axo morph={store.axo.morph} acc={store.axo.acc} expr="celebrate" size={130} full live />
          <p className="text-2xl font-black mt-2">{$t("¡Progreso guardado!")}</p>
          <p className="text-[14.5px] text-[#C9D6E0] mt-1.5">
            {$t("Desde ahora se guarda solo. En otro celular entra con")} {i.email ? <b className="text-white">{i.email}</b> : $t("la misma cuenta")} {$t("y sigues donde te quedaste.")}
          </p>
        </div>
        <div className="flex-1" />
        <button onClick={onClose} className="mt-6 w-full h-14 rounded-[18px] font-extrabold text-[16px]" style={GOLD}>{$t("Listo")}</button>
      </>
    );
  }

  // ----- Cuenta guardada -----
  const label = info.provider === "google" ? "Google" : info.provider === "apple" ? "Apple" : "correo";
  return shell(
    <>
      <div className="flex flex-col items-center text-center mt-2">
        <Axo morph={store.axo.morph} acc={store.axo.acc} expr="content" size={110} full live />
        <p className="text-2xl font-black mt-2">{$t("Tu progreso está a salvo")}</p>
        <p className="text-[14px] text-[#C9D6E0] mt-1">{$t("Cuenta con {0}", label)}{info.email ? <>: <b className="text-white">{info.email}</b></> : ""}</p>
        <p className="flex items-center gap-1.5 text-[13px] text-[#9FB3C2] mt-2"><Check size={14} color="#3FD0A8" /> {$t("Última copia: {0}", when(lastSync))}</p>
      </div>
      {errorBox}
      <div className="flex-1" />
      <button onClick={() => run(async () => { if (!(await uploadLocal())) throw Object.assign(new Error("offline"), { code: "offline" }); })} disabled={busy}
        className="mt-6 w-full h-14 rounded-[18px] font-extrabold text-[16px] flex items-center justify-center gap-2 disabled:opacity-50" style={GOLD}>
        <CloudUpload size={19} /> {busy ? $t("Guardando…") : $t("Guardar ahora")}
      </button>
      <button onClick={() => { if (window.confirm($t("¿Cerrar sesión en este celular? Tu progreso queda guardado en la cuenta y puedes volver a entrar cuando quieras."))) { signOutHere(); onClose(); } }}
        className="mt-2 h-12 text-[14px] font-bold text-[#9FB3C2] flex items-center justify-center gap-1.5"><LogOut size={15} /> {$t("Cerrar sesión en este celular")}</button>
    </>
  );
}
