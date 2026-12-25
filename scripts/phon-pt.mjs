// Genera la pronunciación escrita de una palabra o frase en inglés para hablantes de portugués de Brasil.
// Parte de los sonidos reales (diccionario CMU, notación ARPAbet), no de la pronunciación en español; de ésta
// solo toma las vocales débiles, que el diccionario no distingue.
// Uso:  npm i --no-save cmu-pronouncing-dictionary
//       node scripts/phon-pt.mjs "good morning" hello     (imprime cada una)
//       node scripts/phon-pt.mjs --check                  (compara todas las del paquete pt)
// Los sonidos vienen de arpa.mjs. Tablas: V (vocales débiles), VS (vocales con acento) y C (consonantes).
import { WORDS, phonOf, arpa, esV } from "./arpa.mjs";

const fall=(en,n)=>/(age|et|ic|id|it|is|in|ist|ed|es|ness)$/.test(en)?"i":"a";
const V={AA:"a",AE:"e",AH:"a",AO:"o",AW:"au",AY:"ai",EH:"e",ER:"er",EY:"ei",IH:"i",IY:"i",OW:"ou",OY:"oi",UH:"u",UW:"u"};
const VS={AA:"á",AE:"é",AH:"â",AO:"ó",AW:"áu",AY:"ái",EH:"é",ER:"âr",EY:"êi",IH:"í",IY:"íi",OW:"ôu",OY:"ói",UH:"ú",UW:"úu"};
const C={B:"b",CH:"tch",D:"d",DH:"d",F:"f",G:"g",HH:"rr",JH:"dj",K:"k",L:"l",M:"m",N:"n",NG:"ng",P:"p",R:"r",S:"s",SH:"sh",T:"t",TH:"f",V:"v",W:"u",Y:"i",Z:"z",ZH:"j"};
export const pt=(en)=>{const ws=arpa(en);const eps=(phonOf[en]||"").split(/[ -]+/);return ws.map((w,wi)=>{const p=w.split(" ");let o="",vi=-1;const ev=eps.length===ws.length?esV(w,eps[wi]):null;const syl=p.filter(x=>/\d/.test(x)).length;
 p.forEach((x,i)=>{const b=x.slice(0,-1),s=x.slice(-1),n=p[i+1]||"";let u;
  if(/\d/.test(s)){ vi++;const e=ev?.[vi]?.[0]; if(s==="1"){u=VS[b];if(b==="AA"&&(e==="o"||(!ev&&/ó/.test(phonOf[en])&&/o/.test(en))))u="ó";} else {u=V[b]; if(b==="AH"){const n2=p[i+2]||"";u=n==="L"&&!/\d/.test(n2)&&(!e||e==="e"||e==="o")?"o":n==="JH"&&!n2?"i":(e||fall(en,n));} if(b==="AA"&&e==="o")u="o"; if(b==="IH"&&e==="e"&&n!=="JH")u="e"; if(b==="AE"&&s==="0")u=e||"a"; }
    if(b==="AO"&&s==="1")u="ó";
    if(b==="ER"&&/\d$/.test(n))u=s==="1"?"âr":"er"; }
  else {u=C[x]; if(x==="NG"&&(n==="K"||n==="G"))u="n"; if(x==="NG"&&n&&u==="ng"&&!/\d/.test(n))u="n";
    if(x==="G"&&/^(IH|IY|EH|AE|EY)/.test(n)||x==="G"&&/^ER[02]/.test(n))u="gu";
    if(x==="S"&&/[aeiouáéíóúâêô]$/.test(o)&&/\d$/.test(n))u="ss";
    if(x==="Y"&&/^(IH|IY)/.test(n))u="i"; if(x==="R"&&p[i-1]&&/^ER/.test(p[i-1]))u="";
    if(x==="T"&&n==="SH"||x==="D"&&(n==="JH"))u="";}
  o+=u;});return o.replace(/rrr/g,"r-rr")}).join(" ")};

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const words = (await import("../src/locales/pt/words.js")).default;
  const diff = WORDS.filter((w) => words[w.en]?.[1] !== pt(w.en));
  diff.forEach((w) => console.log(w.en, "·", words[w.en]?.[1], "→", pt(w.en)));
  console.log(diff.length ? `${diff.length} distintas` : `${WORDS.length} iguales ✓`);
} else args.forEach((a) => console.log(a, "→", pt(a)));
