// Sonidos reales de cada palabra en inglés (diccionario CMU, notación ARPAbet). Base de phon-pt.mjs y phon-ja.mjs.
// Necesita:  npm i --no-save cmu-pronouncing-dictionary
// Una palabra que no esté en el diccionario se agrega a X con sus sonidos.
import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { dictionary as D } from "cmu-pronouncing-dictionary";

const out = join(mkdtempSync(join(tmpdir(), "phon-")), "words.mjs");
execSync(`npx esbuild src/data/words.js --bundle --platform=node --format=esm --outfile=${out} --log-level=error`);
export const { WORDS } = await import(pathToFileURL(out).href);

const X={axolotl:"AE1 K S AH0 L AA2 T AH0 L",sandcastle:"S AE1 N D K AE2 S AH0 L",dragonfly:"D R AE1 G AH0 N F L AY2",hairbrush:"HH EH1 R B R AH2 SH",hairdryer:"HH EH1 R D R AY2 ER0",hoodie:"HH UH1 D IY0",minibar:"M IH1 N IY0 B AA2 R","fiancé":"F IY2 AA0 N S EY1",soulmate:"S OW1 L M EY2 T",paella:"P AA0 EH1 Y AH0",ramen:"R AA1 M AH0 N",gelato:"JH AH0 L AA1 T OW0",churro:"CH UH1 R OW0",headlamp:"HH EH1 D L AE2 M P",pocketknife:"P AA1 K AH0 T N AY2 F",diy:"D IY2 AY2 W AY1",papier:"P EY1 P ER0","mâché":"M AH0 SH EY1",ringtone:"R IH1 NG T OW2 N",emoji:"IH0 M OW1 JH IY0",brushstroke:"B R AH1 SH S T R OW2 K",tumbleweed:"T AH1 M B AH0 L W IY2 D",heatstroke:"HH IY1 T S T R OW2 K",webcam:"W EH1 B K AE2 M",coworking:"K OW1 W ER2 K IH0 NG",unmute:"AH0 N M Y UW1 T",barcode:"B AA1 R K OW2 D",toothache:"T UW1 TH EY2 K",toucan:"T UW1 K AE2 N",tapir:"T EY1 P ER0",skincare:"S K IH1 N K EH2 R",midfielder:"M IH1 D F IY2 L D ER0",offside:"AO2 F S AY1 D",ventriloquist:"V EH0 N T R IH1 L AH0 K W IH0 S T",preheat:"P R IY0 HH IY1 T",influencer:"IH1 N F L UW2 AH0 N S ER0",paddleboard:"P AE1 D AH0 L B AO2 R D",porthole:"P AO1 R T HH OW2 L",gangway:"G AE1 NG W EY2",waterslide:"W AO1 T ER0 S L AY2 D",kart:"K AA1 R T",wristband:"R IH1 S T B AE2 N D",teacups:"T IY1 K AH2 P S",staycation:"S T EY0 K EY1 SH AH0 N",chatbot:"CH AE1 T B AA2 T",smartwatch:"S M AA1 R T W AA2 CH",cyberattack:"S AY1 B ER0 AH0 T AE2 K",cyberbullying:"S AY1 B ER0 B UH2 L IY0 IH0 NG",wi:"W AY1",fi:"F AY1",vpn:"V IY2 P IY2 EH1 N",stomachache:"S T AH1 M AH0 K EY2 K",overthink:"OW2 V ER0 TH IH1 NG K","3d":"TH R IY2 D IY1",a:"AH0",the:"DH AH0",to:"T UW0",of:"AH0 V",and:"AE0 N D",an:"AE0 N",for:"F AO0 R",in:"IH0 N",on:"AA0 N",at:"AE0 T",your:"Y AO0 R",with:"W IH0 DH",from:"F R AH0 M",as:"AE0 Z",by:"B AY0",or:"AO0 R",it:"IH0 T",is:"IH0 Z",you:"Y UW0",my:"M AY0",
wind:"W IH1 N D",opera:"AO1 P ER0 AH0",hurricane:"HH ER1 AH0 K EY2 N",algorithm:"AE1 L G AO0 R IH2 DH AH0 M",piranha:"P ER0 AA1 N Y AH0",poem:"P OW1 EH0 M",forehead:"F AO1 R HH EH2 D",perhaps:"P ER0 HH AE1 P S",luxury:"L AH1 K SH ER0 IY0",village:"V IH1 L IH0 JH",perfect:"P ER1 F IH0 K T",};
export const phonOf=Object.fromEntries(WORDS.map(w=>[w.en,w.phon]));
const vars=t=>X[t]?[X[t]]:[D[t],...[1,2,3,4].map(i=>D[`${t}(${i})`])].filter(Boolean);
const rough=a=>a.replace(/AA1|AO1/g,"o").replace(/AE1|AY1|AW1/g,"a").replace(/EH1|EY1/g,"e").replace(/I[HY]1/g,"i").replace(/U[HW]1/g,"u").replace(/AH1/g,"a");
const best=(t,ph)=>{const v=vars(t);if(v.length<2||!ph||/ /.test(ph))return v[0];const st=(ph.normalize("NFD").match(/([aeiou])\u0301/)||ph.match(/(?:^|[^aeiou])[wyiu]?([aeiou])/)||[])[1];return v.find(a=>rough(a).includes(st))||v[0]};
export const arpa=(en)=>X["="+en]?[X["="+en]]:en.toLowerCase().replace(/[^\p{L}\p{N}' -]/gu,"").split(/[ -]+/).filter(Boolean).map(t=>best(t,phonOf[en])||(()=>{throw Error("OOV "+t)})());
export const strip=s=>s.normalize("NFD").replace(/[\u0300-\u0307\u0309-\u036f]/g,"").normalize("NFC").replace(/ö/g,"e");
// vocal de cada sílaba en la pronunciación revisada en español (para las vocales débiles, que el diccionario no distingue)
export const esV=(w,ph)=>{const n=w.split(" ").filter(x=>/\d/.test(x)).length;let g=[...strip(ph||"").replace(/y(?=[aeiou])/g,"").matchAll(/[aeiou]+/g)].map(x=>x[0].replace(/^[iu](?=[aeo])/,"").replace(/^i(?=u)/,""));return g.length===n?g:null};
