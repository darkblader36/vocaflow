import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Volume2, Flame, Bell, Home, LayoutGrid, RotateCcw, Trophy, User,
  Lock, ChevronRight, ChevronLeft, Share2, Download, Sparkles, Check, ArrowRight, Crown, X
} from "lucide-react";

// ---------------------------------------------------------------------------
// DATOS: 100 palabras en 10 categorías temáticas (5 gratis + 5 premium)
// ---------------------------------------------------------------------------
const RAW_WORDS = [
  ["hello", "hola", "jelóu", "Saludos", "Hello! Nice to meet you.", "¡Hola! Mucho gusto."],
  ["goodbye", "adiós", "gudbái", "Saludos", "Goodbye, see you soon.", "Adiós, nos vemos pronto."],
  ["please", "por favor", "plíz", "Saludos", "Please, help me.", "Por favor, ayúdame."],
  ["thanks", "gracias", "zenks", "Saludos", "Thanks for your help.", "Gracias por tu ayuda."],
  ["yes", "sí", "iés", "Saludos", "Yes, I agree.", "Sí, estoy de acuerdo."],
  ["no", "no", "nóu", "Saludos", "No, I don't want that.", "No, no quiero eso."],
  ["sorry", "lo siento", "sóri", "Saludos", "Sorry, I'm late.", "Lo siento, llego tarde."],
  ["name", "nombre", "néim", "Saludos", "What is your name?", "¿Cuál es tu nombre?"],
  ["morning", "mañana (del día)", "mórning", "Saludos", "Good morning, everyone.", "Buenos días a todos."],
  ["night", "noche", "náit", "Saludos", "See you tonight.", "Nos vemos esta noche."],
  ["family", "familia", "fámili", "Familia", "I love my family.", "Amo a mi familia."],
  ["mother", "madre", "móder", "Familia", "My mother is kind.", "Mi madre es amable."],
  ["father", "padre", "fáder", "Familia", "My father works hard.", "Mi padre trabaja duro."],
  ["brother", "hermano", "bróder", "Familia", "My brother is tall.", "Mi hermano es alto."],
  ["sister", "hermana", "síster", "Familia", "My sister is funny.", "Mi hermana es graciosa."],
  ["son", "hijo", "san", "Familia", "He is my son.", "Él es mi hijo."],
  ["daughter", "hija", "dóter", "Familia", "She is my daughter.", "Ella es mi hija."],
  ["baby", "bebé", "béibi", "Familia", "The baby is sleeping.", "El bebé está durmiendo."],
  ["friend", "amigo", "frend", "Familia", "She is my best friend.", "Ella es mi mejor amiga."],
  ["people", "gente", "pípol", "Familia", "There are many people here.", "Hay mucha gente aquí."],
  ["water", "agua", "wóter", "Comida", "I drink water every day.", "Bebo agua todos los días."],
  ["food", "comida", "fud", "Comida", "The food is delicious.", "La comida está deliciosa."],
  ["bread", "pan", "bred", "Comida", "I eat bread for breakfast.", "Como pan en el desayuno."],
  ["milk", "leche", "mílk", "Comida", "I drink milk in the morning.", "Bebo leche por la mañana."],
  ["coffee", "café", "cófi", "Comida", "I need a coffee.", "Necesito un café."],
  ["apple", "manzana", "ápel", "Comida", "She is eating an apple.", "Ella está comiendo una manzana."],
  ["rice", "arroz", "ráis", "Comida", "We had rice for dinner.", "Cenamos arroz."],
  ["meat", "carne", "mit", "Comida", "He doesn't eat meat.", "Él no come carne."],
  ["fruit", "fruta", "frut", "Comida", "Fruit is good for you.", "La fruta es buena para ti."],
  ["breakfast", "desayuno", "brékfast", "Comida", "I have breakfast at seven.", "Desayuno a las siete."],
  ["house", "casa", "jáus", "Casa", "This is my house.", "Esta es mi casa."],
  ["room", "habitación", "rum", "Casa", "My room is small.", "Mi habitación es pequeña."],
  ["door", "puerta", "dor", "Casa", "Close the door, please.", "Cierra la puerta, por favor."],
  ["window", "ventana", "wíndou", "Casa", "Open the window.", "Abre la ventana."],
  ["kitchen", "cocina", "kítchen", "Casa", "She cooks in the kitchen.", "Ella cocina en la cocina."],
  ["bed", "cama", "bed", "Casa", "I sleep in my bed.", "Duermo en mi cama."],
  ["table", "mesa", "téibol", "Casa", "The food is on the table.", "La comida está en la mesa."],
  ["chair", "silla", "chér", "Casa", "Sit on the chair.", "Siéntate en la silla."],
  ["key", "llave", "kí", "Casa", "I lost my key.", "Perdí mi llave."],
  ["garden", "jardín", "gárden", "Casa", "The garden is beautiful.", "El jardín es hermoso."],
  ["color", "color", "cólor", "Colores", "What color do you like?", "¿Qué color te gusta?"],
  ["red", "rojo", "red", "Colores", "The car is red.", "El auto es rojo."],
  ["blue", "azul", "blú", "Colores", "The sky is blue.", "El cielo es azul."],
  ["green", "verde", "grín", "Colores", "The grass is green.", "El pasto es verde."],
  ["yellow", "amarillo", "iélou", "Colores", "The sun is yellow.", "El sol es amarillo."],
  ["black", "negro", "blak", "Colores", "She has a black bag.", "Ella tiene una bolsa negra."],
  ["white", "blanco", "wáit", "Colores", "He is wearing a white shirt.", "Él lleva una camisa blanca."],
  ["orange", "naranja", "óranch", "Colores", "I like the color orange.", "Me gusta el color naranja."],
  ["pink", "rosado", "pink", "Colores", "She likes pink shoes.", "A ella le gustan los zapatos rosados."],
  ["brown", "café / marrón", "bráun", "Colores", "The dog is brown.", "El perro es café."],
  ["one", "uno", "wán", "Números", "I have one brother.", "Tengo un hermano."],
  ["two", "dos", "tú", "Números", "I need two tickets.", "Necesito dos boletos."],
  ["three", "tres", "zrí", "Números", "We waited three hours.", "Esperamos tres horas."],
  ["four", "cuatro", "fór", "Números", "There are four chairs.", "Hay cuatro sillas."],
  ["five", "cinco", "fáiv", "Números", "It's five o'clock.", "Son las cinco."],
  ["six", "seis", "síks", "Números", "The store closes at six.", "La tienda cierra a las seis."],
  ["seven", "siete", "séven", "Números", "I wake up at seven.", "Me despierto a las siete."],
  ["eight", "ocho", "éit", "Números", "Class starts at eight.", "La clase empieza a las ocho."],
  ["nine", "nueve", "náin", "Números", "We arrived at nine.", "Llegamos a las nueve."],
  ["ten", "diez", "ten", "Números", "I have ten dollars.", "Tengo diez dólares."],
  ["time", "tiempo", "táim", "Tiempo", "I don't have time today.", "No tengo tiempo hoy."],
  ["today", "hoy", "tudéi", "Tiempo", "Today is a good day.", "Hoy es un buen día."],
  ["tomorrow", "mañana", "tumórou", "Tiempo", "See you tomorrow.", "Nos vemos mañana."],
  ["yesterday", "ayer", "iésterdei", "Tiempo", "I was busy yesterday.", "Estuve ocupado ayer."],
  ["week", "semana", "wík", "Tiempo", "I work five days a week.", "Trabajo cinco días a la semana."],
  ["month", "mes", "mánz", "Tiempo", "The trip is next month.", "El viaje es el próximo mes."],
  ["year", "año", "íer", "Tiempo", "Happy new year!", "¡Feliz año nuevo!"],
  ["hour", "hora", "áuer", "Tiempo", "The movie is one hour long.", "La película dura una hora."],
  ["minute", "minuto", "mínit", "Tiempo", "Wait a minute, please.", "Espera un minuto, por favor."],
  ["now", "ahora", "náu", "Tiempo", "I need it now.", "Lo necesito ahora."],
  ["body", "cuerpo", "bódi", "Cuerpo", "Exercise is good for your body.", "El ejercicio es bueno para el cuerpo."],
  ["head", "cabeza", "jed", "Cuerpo", "My head hurts.", "Me duele la cabeza."],
  ["hand", "mano", "jand", "Cuerpo", "Give me your hand.", "Dame tu mano."],
  ["foot", "pie", "fut", "Cuerpo", "My foot hurts.", "Me duele el pie."],
  ["eye", "ojo", "ái", "Cuerpo", "She has blue eyes.", "Ella tiene ojos azules."],
  ["ear", "oreja", "íer", "Cuerpo", "He has a good ear.", "Él tiene buen oído."],
  ["mouth", "boca", "máuz", "Cuerpo", "Open your mouth.", "Abre la boca."],
  ["hair", "cabello", "jér", "Cuerpo", "She has long hair.", "Ella tiene el cabello largo."],
  ["arm", "brazo", "arm", "Cuerpo", "He broke his arm.", "Él se rompió el brazo."],
  ["heart", "corazón", "jart", "Cuerpo", "My heart beats fast.", "Mi corazón late rápido."],
  ["work", "trabajo", "wörk", "Trabajo", "I go to work by bus.", "Voy al trabajo en autobús."],
  ["job", "empleo", "yáb", "Trabajo", "She has a new job.", "Ella tiene un empleo nuevo."],
  ["money", "dinero", "máni", "Trabajo", "I need more money.", "Necesito más dinero."],
  ["airport", "aeropuerto", "érport", "Trabajo", "The airport is far from here.", "El aeropuerto está lejos de aquí."],
  ["hotel", "hotel", "joutél", "Trabajo", "We are staying at a hotel.", "Nos estamos quedando en un hotel."],
  ["ticket", "boleto", "tíket", "Trabajo", "I bought a ticket.", "Compré un boleto."],
  ["car", "auto", "kar", "Trabajo", "He drives a new car.", "Él maneja un auto nuevo."],
  ["bus", "autobús", "bás", "Trabajo", "I take the bus to work.", "Tomo el autobús al trabajo."],
  ["train", "tren", "tréin", "Trabajo", "The train is fast.", "El tren es rápido."],
  ["city", "ciudad", "síti", "Trabajo", "I live in a big city.", "Vivo en una ciudad grande."],
  ["eat", "comer", "ít", "Verbos", "I eat breakfast at seven.", "Como el desayuno a las siete."],
  ["drink", "beber", "drink", "Verbos", "I drink water every day.", "Bebo agua todos los días."],
  ["sleep", "dormir", "slíp", "Verbos", "I sleep eight hours.", "Duermo ocho horas."],
  ["walk", "caminar", "wók", "Verbos", "I walk to school.", "Camino a la escuela."],
  ["run", "correr", "rán", "Verbos", "She likes to run.", "A ella le gusta correr."],
  ["speak", "hablar", "spík", "Verbos", "I want to speak English.", "Quiero hablar inglés."],
  ["listen", "escuchar", "lísen", "Verbos", "Listen to the music.", "Escucha la música."],
  ["read", "leer", "ríd", "Verbos", "I read every night.", "Leo todas las noches."],
  ["write", "escribir", "ráit", "Verbos", "I write in my notebook.", "Escribo en mi cuaderno."],
  ["learn", "aprender", "lörn", "Verbos", "I want to learn English.", "Quiero aprender inglés."],
];

const WORDS = RAW_WORDS.map((w, i) => ({
  id: i + 1, rank: i + 1,
  en: w[0], es: w[1], phon: w[2], cat: w[3], exEn: w[4], exEs: w[5],
  free: i + 1 <= 50,
}));

const CATEGORIES = [
  { key: "Saludos", label: "Saludos y frases básicas", icon: "👋", color: "emerald" },
  { key: "Familia", label: "Familia y personas", icon: "👨‍👩‍👧", color: "blue" },
  { key: "Comida", label: "Comida y bebida", icon: "🍎", color: "orange" },
  { key: "Casa", label: "Casa y hogar", icon: "🏠", color: "teal" },
  { key: "Colores", label: "Colores y formas", icon: "🎨", color: "purple" },
  { key: "Números", label: "Números y cantidades", icon: "🔢", color: "violet" },
  { key: "Tiempo", label: "Tiempo y calendario", icon: "⏰", color: "amber" },
  { key: "Cuerpo", label: "Cuerpo y salud básica", icon: "❤️", color: "rose" },
  { key: "Trabajo", label: "Trabajo y viajes", icon: "💼", color: "indigo" },
  { key: "Verbos", label: "Verbos esenciales", icon: "✍️", color: "sky" },
];

const COLOR_MAP = {
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500", solid: "bg-emerald-500" },
  blue: { bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500", solid: "bg-blue-500" },
  orange: { bg: "bg-orange-50", text: "text-orange-700", bar: "bg-orange-500", solid: "bg-orange-500" },
  teal: { bg: "bg-teal-50", text: "text-teal-700", bar: "bg-teal-500", solid: "bg-teal-500" },
  purple: { bg: "bg-purple-50", text: "text-purple-700", bar: "bg-purple-500", solid: "bg-purple-500" },
  violet: { bg: "bg-violet-50", text: "text-violet-700", bar: "bg-violet-500", solid: "bg-violet-500" },
  amber: { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500", solid: "bg-amber-500" },
  rose: { bg: "bg-rose-50", text: "text-rose-700", bar: "bg-rose-500", solid: "bg-rose-500" },
  indigo: { bg: "bg-indigo-50", text: "text-indigo-700", bar: "bg-indigo-500", solid: "bg-indigo-500" },
  sky: { bg: "bg-sky-50", text: "text-sky-700", bar: "bg-sky-500", solid: "bg-sky-500" },
};

const CHUNK_SIZE = 8;
const CERTIFICATES = [25, 50, 75, 100];

function initialCards() {
  const c = {};
  WORDS.forEach((w) => { c[w.id] = { stage: "new", repetitions: 0, dueAt: Date.now(), streak: 0 }; });
  return c;
}

// Cada palabra avanza de etapa con cada exposición (ya no hay calificación manual).
function advanceCard(card) {
  const next = { ...card };
  next.repetitions += 1;
  if (next.stage === "new") next.stage = "recognizing";
  else if (next.stage === "recognizing" && next.repetitions >= 2) next.stage = "producing";
  else if (next.stage === "producing") {
    next.streak += 1;
    if (next.streak >= 4) next.stage = "mastered";
  }
  next.dueAt = Date.now() + 60 * 1000; // vuelve a aparecer pronto (acelerado para la demo)
  return next;
}

function speakWord(text) {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch (e) { console.warn(e); }
}

let sharedCtx = null;
function getCtx() {
  if (!sharedCtx) { const C = window.AudioContext || window.webkitAudioContext; if (C) sharedCtx = new C(); }
  return sharedCtx;
}
function playTone(f1, f2, dur, type, vol) {
  try {
    const ctx = getCtx(); if (!ctx) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(f1, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch (e) { console.warn(e); }
}
const playPositive = () => { playTone(660, 990, 0.14, "sine", 0.16); setTimeout(() => playTone(880, 1320, 0.16, "sine", 0.14), 100); };
const playNegative = () => playTone(320, 180, 0.3, "sawtooth", 0.1);

// ---------------------------------------------------------------------------
// COMPONENTES COMPARTIDOS
// ---------------------------------------------------------------------------
function ProgressBar({ pct, colorClass = "bg-indigo-600", trackClass = "bg-stone-100" }) {
  return (
    <div className={`h-2 ${trackClass} rounded-full overflow-hidden`}>
      <div className={`h-full ${colorClass} transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

function ShareCanvas({ title, big, subtitle, detail }) {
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

// ---------------------------------------------------------------------------
// FLASHCARD — sin botones de dificultad, solo "Siguiente"
// ---------------------------------------------------------------------------
function Flashcard({ word, onNext }) {
  const [revealed, setRevealed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const theme = COLOR_MAP[CATEGORIES.find((c) => c.key === word.cat)?.color || "indigo"];

  useEffect(() => { setRevealed(false); speakWord(word.en); }, [word.id]);

  const handleSpeak = () => { setSpeaking(true); speakWord(word.en); setTimeout(() => setSpeaking(false), 800); };
  const handleNext = () => { playPositive(); onNext(); };

  return (
    <div className="bg-white rounded-3xl shadow-md border border-stone-100 p-6 flex flex-col items-center gap-4">
      <span className={`text-[11px] font-bold tracking-widest ${theme.text} uppercase`}>{word.cat}</span>
      <h2 className="text-4xl font-bold text-slate-900 text-center" style={{ fontFamily: "Georgia, serif" }}>{word.en}</h2>

      <button onClick={handleSpeak} className={`rounded-full p-4 shadow-lg transition-transform active:scale-95 ${speaking ? "bg-amber-600" : "bg-amber-500"}`} aria-label="Escuchar pronunciación">
        <Volume2 size={26} className="text-white" />
      </button>

      <p className="text-sm text-slate-500">Se pronuncia: <span className="font-medium text-slate-700">"{word.phon}"</span></p>

      {revealed && (
        <div className="w-full pt-3 border-t border-stone-100 flex flex-col items-center gap-2 animate-[fadeIn_0.25s_ease]">
          <p className="text-xl font-semibold text-indigo-950 capitalize">{word.es}</p>
          <p className="text-sm text-slate-600 italic text-center">{word.exEn}</p>
          <p className="text-sm text-slate-400 text-center">{word.exEs}</p>
        </div>
      )}

      {!revealed ? (
        <button onClick={() => setRevealed(true)} className="w-full py-3 rounded-2xl bg-indigo-50 text-indigo-900 font-semibold mt-2">
          Mostrar traducción
        </button>
      ) : (
        <button onClick={handleNext} className="w-full py-3 rounded-2xl bg-indigo-950 text-white font-semibold mt-2 flex items-center justify-center gap-2">
          Siguiente <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

function LessonScreen({ words, title, onAdvanceWord, onFinish, onClose }) {
  const [queue, setQueue] = useState(words);
  const total = words.length;

  if (queue.length === 0) {
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-3 p-6">
        <Check size={56} className="text-emerald-500 bg-emerald-50 rounded-full p-3" />
        <h2 className="text-xl font-bold text-slate-900">¡Lección completada!</h2>
        <p className="text-sm text-slate-500 text-center">Sigue así para desbloquear el examen de esta categoría.</p>
        <button onClick={() => { onFinish(); onClose(); }} className="mt-3 px-6 py-3 rounded-2xl bg-indigo-950 text-white font-semibold">Continuar</button>
      </div>
    );
  }

  const progress = total > 0 ? ((total - queue.length) / total) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-semibold text-slate-900">{title}</span>
        <button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button>
      </div>
      <div className="h-1.5 bg-stone-200 mx-4 rounded-full overflow-hidden mb-4">
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 pb-6 overflow-y-auto">
        <div className="w-full max-w-sm">
          <Flashcard word={queue[0]} onNext={() => { onAdvanceWord(queue[0].id); setQueue((q) => q.slice(1)); }} />
        </div>
      </div>
    </div>
  );
}

function ExamScreen({ title, candidates, onFail, onClose }) {
  const [questions] = useState(() => [...candidates].sort(() => Math.random() - 0.5));
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-3 p-6">
        <p className="text-slate-600 text-center">Todavía no hay suficientes palabras estudiadas aquí. ¡Completa una lección primero!</p>
        <button onClick={onClose} className="px-6 py-3 rounded-2xl bg-indigo-950 text-white font-semibold">Volver</button>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col items-center justify-center gap-4 p-6 overflow-y-auto">
        <Sparkles size={48} className={pct >= 70 ? "text-amber-500" : "text-orange-400"} />
        <h2 className="text-3xl font-bold text-slate-900">{pct}%</h2>
        <p className="text-sm text-slate-500">{correctCount} de {questions.length} correctas — {title}</p>
        <ShareCanvas big={`${pct}%`} title={title} subtitle={`${correctCount} de ${questions.length} correctas`} />
        <button onClick={onClose} className="mt-2 px-6 py-3 rounded-2xl bg-white border border-stone-200 text-slate-700 font-semibold">Volver al inicio</button>
      </div>
    );
  }

  const word = questions[idx];
  const isCorrect = answer.trim().toLowerCase() === word.en.toLowerCase();

  const submit = () => {
    if (isCorrect) { setCorrectCount((c) => c + 1); playPositive(); }
    else { onFail(word.id); playNegative(); }
    setShowResult(true);
  };
  const next = () => {
    setAnswer(""); setShowResult(false);
    if (idx + 1 < questions.length) setIdx((i) => i + 1); else setFinished(true);
  };

  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-semibold text-slate-900">{title}</span>
        <button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4">
        <span className="text-xs text-slate-400">Pregunta {idx + 1} de {questions.length}</span>
        <p className="text-lg font-semibold text-slate-900 text-center">¿Cómo se dice "{word.es}" en inglés?</p>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={showResult}
          placeholder="Escribe la palabra en inglés"
          className="w-full max-w-xs border border-stone-300 rounded-xl px-4 py-3 text-center focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        {showResult && (
          <p className={`text-sm font-semibold ${isCorrect ? "text-emerald-600" : "text-rose-600"}`}>
            {isCorrect ? "¡Correcto!" : `La respuesta correcta era: ${word.en}`}
          </p>
        )}
        <button onClick={showResult ? next : submit} disabled={!showResult && answer.trim() === ""}
          className="w-full max-w-xs py-3 rounded-2xl bg-indigo-950 text-white font-semibold disabled:opacity-40 flex items-center justify-center gap-2">
          {showResult ? "Siguiente" : "Comprobar"} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

function PaywallScreen({ onUpgrade, onClose }) {
  const features = [
    ["📚", "5 categorías premium más", "Números, Tiempo, Cuerpo, Trabajo y Verbos"],
    ["♾️", "Repasos y exámenes ilimitados", "Sin límite diario de tarjetas"],
    ["📶", "Modo offline completo", "Estudia sin conexión"],
    ["📊", "Estadísticas avanzadas", "Seguimiento detallado de tu progreso"],
    ["🚫", "Cero anuncios, siempre", "La app nunca mostrará publicidad"],
  ];
  return (
    <div className="fixed inset-0 bg-stone-50 z-30 flex flex-col">
      <div className="flex justify-end px-4 pt-4"><button onClick={onClose} className="p-2 rounded-full bg-white shadow-sm"><X size={18} /></button></div>
      <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6">
        <h2 className="text-2xl font-bold text-slate-900 text-center mt-2">Desbloquea tu inglés</h2>
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-4 flex flex-col gap-4">
          {features.map(([emoji, title, sub]) => (
            <div key={title} className="flex gap-3 items-start">
              <span className="text-xl">{emoji}</span>
              <div><p className="font-semibold text-slate-900 text-sm">{title}</p><p className="text-xs text-slate-500">{sub}</p></div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 mt-auto">
          <button onClick={onUpgrade} className="py-3 rounded-2xl bg-amber-500 text-white font-bold">Prueba 7 días gratis — luego $49.99/año</button>
          <button onClick={onUpgrade} className="text-xs text-slate-500 font-medium">Mensual — $6.99/mes</button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PANTALLAS PRINCIPALES
// ---------------------------------------------------------------------------
function CategoryCard({ cat, words, cards, isPremium, onOpen, compact }) {
  const theme = COLOR_MAP[cat.color];
  const locked = !isPremium && words.some((w) => !w.free);
  const mastered = words.filter((w) => cards[w.id].stage === "mastered").length;
  const pct = Math.round((mastered / words.length) * 100);

  return (
    <button onClick={() => onOpen(cat, locked)} className={`text-left rounded-2xl p-4 ${theme.bg} border border-stone-100 shadow-sm flex flex-col gap-2 relative`}>
      {locked && <Lock size={14} className="absolute top-3 right-3 text-slate-400" />}
      <span className="text-2xl">{cat.icon}</span>
      <p className="font-bold text-slate-900 text-sm leading-tight">{cat.label}</p>
      {locked ? (
        <p className={`text-xs font-semibold ${theme.text}`}>Premium</p>
      ) : (
        <>
          <p className="text-[11px] text-slate-500">{words.length} palabras</p>
          {!compact && <ProgressBar pct={pct} colorClass={theme.bar} />}
          {!compact && <p className="text-[11px] text-slate-500">{pct}%</p>}
        </>
      )}
    </button>
  );
}

function HomeScreen({ store, onOpenCategory, onOpenPaywall, onSeeAll }) {
  const { cards, isPremium, streak, todayCount, dailyGoal, wordOfDay } = store;

  const inProgressCat = useMemo(() => {
    for (const cat of CATEGORIES) {
      const words = WORDS.filter((w) => w.cat === cat.key);
      if (!isPremium && words.some((w) => !w.free)) continue;
      const introduced = words.filter((w) => cards[w.id].stage !== "new").length;
      if (introduced < words.length) return cat;
    }
    return CATEGORIES[0];
  }, [cards, isPremium]);

  const catWords = WORDS.filter((w) => w.cat === inProgressCat.key);
  const chunks = Math.ceil(catWords.length / CHUNK_SIZE);
  const introducedCount = catWords.filter((w) => cards[w.id].stage !== "new").length;
  const currentLesson = Math.min(chunks, Math.floor(introducedCount / CHUNK_SIZE) + 1);
  const lessonPct = Math.round((introducedCount / catWords.length) * 100);
  const theme = COLOR_MAP[inProgressCat.color];

  return (
    <div className="px-4 pt-5 pb-4">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-teal-100 flex items-center justify-center text-xl">🦜</div>
          <div>
            <p className="font-bold text-slate-900 text-base">¡Hola de nuevo! 👋</p>
            <p className="text-xs text-slate-500">Sigue aprendiendo cada día</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-orange-50 px-2.5 py-1.5 rounded-full">
            <Flame size={15} className="text-orange-500" />
            <span className="text-xs font-bold text-orange-700">{streak}</span>
          </div>
          <button className="p-2 rounded-full bg-white border border-stone-100 shadow-sm"><Bell size={16} className="text-slate-500" /></button>
        </div>
      </div>

      <button onClick={() => onOpenCategory(inProgressCat, false)} className={`w-full text-left ${theme.bg} rounded-3xl p-5 mb-4 border border-stone-100`}>
        <p className={`text-xs font-bold ${theme.text} mb-1`}>Continúa aprendiendo</p>
        <p className="text-lg font-bold text-slate-900 mb-2">{inProgressCat.label}</p>
        <p className="text-xs text-slate-500 mb-2">Lección {currentLesson} de {chunks}</p>
        <ProgressBar pct={lessonPct} colorClass={theme.bar} />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-slate-500">{lessonPct}%</span>
          <span className={`flex items-center gap-1 ${theme.solid} text-white text-xs font-bold px-4 py-2 rounded-xl`}>
            Continuar lección <ChevronRight size={14} />
          </span>
        </div>
      </button>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-purple-50 rounded-2xl p-4 border border-stone-100">
          <p className="text-[11px] font-bold text-purple-700 mb-1">Palabra del día</p>
          <p className="text-lg font-bold text-slate-900">{wordOfDay.en}</p>
          <button onClick={() => speakWord(wordOfDay.en)} className="flex items-center gap-1 text-purple-600 text-xs mt-1">
            <Volume2 size={12} /> {wordOfDay.phon}
          </button>
          <p className="text-xs text-slate-500 mt-1">{wordOfDay.es}</p>
        </div>
        <div className="bg-amber-50 rounded-2xl p-4 border border-stone-100">
          <p className="text-[11px] font-bold text-amber-700 mb-1">Meta diaria</p>
          <p className="text-lg font-bold text-slate-900">{Math.min(todayCount, dailyGoal)} / {dailyGoal}</p>
          <p className="text-xs text-slate-500 mb-2">palabras aprendidas</p>
          <ProgressBar pct={(Math.min(todayCount, dailyGoal) / dailyGoal) * 100} colorClass="bg-amber-500" trackClass="bg-amber-100" />
        </div>
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="font-bold text-slate-900 text-sm">Categorías</p>
        <button onClick={onSeeAll} className="text-xs font-semibold text-emerald-600">Ver todas</button>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {CATEGORIES.slice(0, 6).map((cat) => (
          <CategoryCard key={cat.key} cat={cat} words={WORDS.filter((w) => w.cat === cat.key)} cards={cards} isPremium={isPremium}
            onOpen={(c, locked) => (locked ? onOpenPaywall() : onOpenCategory(c, false))} />
        ))}
      </div>

      {!isPremium && (
        <button onClick={onOpenPaywall} className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md">
          <div className="text-left">
            <p className="font-bold text-sm flex items-center gap-1"><Crown size={15} /> Desbloquea 5+ categorías premium</p>
            <p className="text-xs opacity-90">Más de 50 palabras adicionales</p>
          </div>
          <span className="bg-white/25 text-xs font-bold px-3 py-2 rounded-xl">Ver Premium</span>
        </button>
      )}
    </div>
  );
}

function CategoriesScreen({ store, onOpenCategory, onOpenPaywall }) {
  const { cards, isPremium } = store;
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Categorías</p>
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map((cat) => (
          <CategoryCard key={cat.key} cat={cat} words={WORDS.filter((w) => w.cat === cat.key)} cards={cards} isPremium={isPremium}
            onOpen={(c, locked) => (locked ? onOpenPaywall() : onOpenCategory(c, false))} />
        ))}
      </div>
    </div>
  );
}

function CategoryDetailScreen({ cat, store, onStudyChunk, onExam, onBack }) {
  const { cards } = store;
  const words = WORDS.filter((w) => w.cat === cat.key);
  const theme = COLOR_MAP[cat.color];
  const chunks = [];
  for (let i = 0; i < words.length; i += CHUNK_SIZE) chunks.push(words.slice(i, i + CHUNK_SIZE));
  const introducedTotal = words.filter((w) => cards[w.id].stage !== "new").length;
  const examUnlocked = introducedTotal === words.length;

  return (
    <div className="px-4 pt-5 pb-4">
      <button onClick={onBack} className="flex items-center gap-1 text-slate-500 text-sm mb-4"><ChevronLeft size={16} /> Categorías</button>
      <div className={`flex items-center gap-3 ${theme.bg} rounded-2xl p-4 mb-5 border border-stone-100`}>
        <span className="text-3xl">{cat.icon}</span>
        <div>
          <p className="font-bold text-slate-900">{cat.label}</p>
          <p className="text-xs text-slate-500">{words.length} palabras · {words.filter(w=>cards[w.id].stage==='mastered').length} dominadas</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-5">
        {chunks.map((chunk, i) => {
          const introduced = chunk.filter((w) => cards[w.id].stage !== "new").length;
          const done = introduced === chunk.length;
          return (
            <button key={i} onClick={() => onStudyChunk(chunk, `Lección ${i + 1} · ${cat.label}`)}
              className="flex items-center justify-between bg-white rounded-2xl p-4 border border-stone-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${done ? "bg-emerald-500 text-white" : `${theme.bg} ${theme.text}`}`}>
                  {done ? <Check size={14} /> : i + 1}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Lección {i + 1}</p>
                  <p className="text-[11px] text-slate-500">{chunk.length} palabras</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          );
        })}
      </div>

      <button onClick={() => examUnlocked && onExam(words, `Examen · ${cat.label}`)} disabled={!examUnlocked}
        className="w-full py-3.5 rounded-2xl bg-indigo-950 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-30">
        <Sparkles size={16} /> {examUnlocked ? "Examen de categoría" : "Completa las lecciones para desbloquear"}
      </button>
    </div>
  );
}

function ReviewScreen({ store, onStudy }) {
  const { cards, isPremium } = store;
  const due = WORDS.filter((w) => (isPremium || w.free) && cards[w.id].dueAt <= Date.now() && cards[w.id].stage !== "new");
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-1">Repaso</p>
      <p className="text-xs text-slate-500 mb-5">Palabras de todas tus categorías que ya toca reforzar.</p>
      {due.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-100 p-8 text-center">
          <Check size={32} className="text-emerald-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">¡Estás al día!</p>
          <p className="text-xs text-slate-500 mt-1">Vuelve más tarde o estudia una categoría nueva.</p>
        </div>
      ) : (
        <button onClick={() => onStudy(due.slice(0, 15), "Repaso general")} className="w-full py-4 rounded-2xl bg-indigo-950 text-white font-semibold flex items-center justify-center gap-2">
          Repasar {Math.min(due.length, 15)} palabras <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

function ProgressScreen({ store }) {
  const { cards, isPremium, streak } = store;
  const available = WORDS.filter((w) => isPremium || w.free);
  const mastered = available.filter((w) => cards[w.id].stage === "mastered").length;

  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Progreso</p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <Flame size={16} className="text-orange-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{streak}</p>
          <p className="text-[10px] text-slate-500">Racha</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <Check size={16} className="text-emerald-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{mastered}</p>
          <p className="text-[10px] text-slate-500">Dominadas</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-stone-100 text-center">
          <LayoutGrid size={16} className="text-indigo-500 mx-auto mb-1" />
          <p className="font-bold text-slate-900">{available.length}</p>
          <p className="text-[10px] text-slate-500">Disponibles</p>
        </div>
      </div>

      <p className="font-bold text-slate-900 text-sm mb-3">Certificaciones</p>
      <div className="flex flex-col gap-3">
        {CERTIFICATES.map((n) => {
          const unlocked = mastered >= n;
          return (
            <details key={n} className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${unlocked ? "bg-amber-100" : "bg-stone-100"}`}>
                    {unlocked ? <Trophy size={16} className="text-amber-600" /> : <Lock size={14} className="text-slate-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{n} palabras dominadas</p>
                    <p className="text-[11px] text-slate-500">{unlocked ? "¡Desbloqueado!" : `Te faltan ${n - mastered}`}</p>
                  </div>
                </div>
              </summary>
              {unlocked && (
                <div className="px-4 pb-4">
                  <ShareCanvas big={`${n}`} title="Certificación de vocabulario" subtitle={`${n} palabras dominadas`} detail="¡Sigo aprendiendo inglés! 🎉" />
                </div>
              )}
            </details>
          );
        })}
      </div>
    </div>
  );
}

function ProfileScreen({ store, onOpenPaywall }) {
  const { isPremium } = store;
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Perfil</p>
      <div className="bg-white rounded-2xl border border-stone-100 p-4 flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center text-2xl">🦜</div>
        <div>
          <p className="font-semibold text-slate-900 text-sm">Tu cuenta</p>
          <p className="text-xs text-slate-500">{isPremium ? "Plan Premium" : "Plan Gratuito"}</p>
        </div>
      </div>
      {!isPremium && (
        <button onClick={onOpenPaywall} className="w-full py-3 rounded-2xl bg-amber-500 text-white font-semibold mb-4">Pasar a Premium</button>
      )}
      <div className="bg-white rounded-2xl border border-stone-100 divide-y divide-stone-100">
        {["Notificaciones", "Idioma de la app", "Sonido y voz", "Ayuda y soporte"].map((item) => (
          <div key={item} className="flex items-center justify-between p-4">
            <span className="text-sm text-slate-700">{item}</span>
            <ChevronRight size={15} className="text-slate-300" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// APP PRINCIPAL
// ---------------------------------------------------------------------------
export default function App() {
  const [cards, setCards] = useState(initialCards());
  const [isPremium, setIsPremium] = useState(false);
  const [streak, setStreak] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [tab, setTab] = useState("home"); // home | categories | review | progress | profile
  const [overlay, setOverlay] = useState(null); // { type: 'lesson'|'exam'|'paywall'|'categoryDetail', ...}

  const wordOfDay = useMemo(() => {
    const idx = new Date().getDate() % WORDS.filter((w) => w.free).length;
    return WORDS.filter((w) => w.free)[idx];
  }, []);

  const store = { cards, isPremium, streak, todayCount, dailyGoal: 10, wordOfDay };

  const advanceWord = useCallback((id) => {
    setCards((prev) => ({ ...prev, [id]: advanceCard(prev[id]) }));
    setStreak((s) => s || 1);
    setTodayCount((c) => c + 1);
  }, []);

  const failWord = useCallback((id) => {
    setCards((prev) => ({ ...prev, [id]: { ...prev[id], stage: "recognizing", streak: 0, dueAt: Date.now() } }));
  }, []);

  const openCategory = (cat, locked) => setOverlay(locked ? { type: "paywall" } : { type: "categoryDetail", cat });
  const openPaywall = () => setOverlay({ type: "paywall" });
  const studyChunk = (words, title) => setOverlay({ type: "lesson", words, title });
  const openExam = (words, title) => setOverlay({ type: "exam", words: words.filter((w) => cards[w.id].stage !== "new"), title });
  const closeOverlay = () => setOverlay(null);

  const tabs = [
    { key: "home", icon: Home, label: "Inicio" },
    { key: "categories", icon: LayoutGrid, label: "Categorías" },
    { key: "review", icon: RotateCcw, label: "Repaso" },
    { key: "progress", icon: Trophy, label: "Progreso" },
    { key: "profile", icon: User, label: "Perfil" },
  ];

  return (
    <div className="min-h-screen bg-stone-50 pb-20" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px);} to { opacity:1; transform:translateY(0);} }`}</style>

      <div className="max-w-sm mx-auto">
        {tab === "home" && <HomeScreen store={store} onOpenCategory={openCategory} onOpenPaywall={openPaywall} onSeeAll={() => setTab("categories")} />}
        {tab === "categories" && <CategoriesScreen store={store} onOpenCategory={openCategory} onOpenPaywall={openPaywall} />}
        {tab === "review" && <ReviewScreen store={store} onStudy={studyChunk} />}
        {tab === "progress" && <ProgressScreen store={store} />}
        {tab === "profile" && <ProfileScreen store={store} onOpenPaywall={openPaywall} />}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 max-w-sm mx-auto">
        <div className="flex justify-around py-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)} className="flex flex-col items-center gap-1 px-2 py-1">
                <Icon size={20} className={active ? "text-emerald-600" : "text-slate-400"} />
                <span className={`text-[10px] font-medium ${active ? "text-emerald-600" : "text-slate-400"}`}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {overlay?.type === "categoryDetail" && (
        <div className="fixed inset-0 bg-stone-50 z-20 overflow-y-auto max-w-sm mx-auto">
          <CategoryDetailScreen cat={overlay.cat} store={store} onStudyChunk={studyChunk} onExam={openExam} onBack={closeOverlay} />
        </div>
      )}
      {overlay?.type === "lesson" && (
        <LessonScreen words={overlay.words} title={overlay.title} onAdvanceWord={advanceWord} onFinish={() => {}} onClose={closeOverlay} />
      )}
      {overlay?.type === "exam" && (
        <ExamScreen title={overlay.title} candidates={overlay.words} onFail={failWord} onClose={closeOverlay} />
      )}
      {overlay?.type === "paywall" && (
        <PaywallScreen onUpgrade={() => { setIsPremium(true); closeOverlay(); }} onClose={closeOverlay} />
      )}
    </div>
  );
}
