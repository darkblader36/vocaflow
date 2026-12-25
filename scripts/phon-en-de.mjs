// Pronunciación del alemán escrita para quien habla inglés: "Schlüssel" → "SHLEWSS-sel" (ew = ü, ur = ö, kh = ch).
// Los sonidos salen de espeak-ng; las palabras compuestas se parten antes con la lista german-nouns (ninguno va en la app).
//   NOUNS=/ruta/nouns.csv node scripts/phon-en-de.mjs "der Schlüssel"   muestra una pronunciación
//   NOUNS=… node scripts/phon-en-de.mjs --check                         compara src/locales/en-de/words.js con las reglas (--list las muestra)
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const NOUNS = new Set();
for (const l of readFileSync(process.env.NOUNS || "nouns.csv", "utf8").split("\n").slice(1)) {
  const n = l.split(",")[0].replace(/"/g, "");
  if (/^[A-ZÄÖÜ][a-zäöüß]{2,}$/.test(n)) NOUNS.add(n.toLowerCase());
}
// Trozos que la lista tiene pero no son palabras de verdad dentro de otra.
const NOT = new Set("ten ter ner ler ker ger ser ber der del sel gen hen len men nen ren sen ken den bel tel gel nis ung ion ier lei rei ort_ ast_ ent ver vor ker lin her ist ein eis_ all alt iss ate ade age ase ine ile ure ute ode ose uhr_ tor_ ion ina ita ana ann ein ich rin tin kat tur mus tum rat_ alk aal_ abc ase ahn_ rum ost_ tee_ ehe_ ale nin dia pro per pol_ don des sch chi end fin lin les mal mann_ art_ arm_".split(" "));
const isNoun = (s) => NOUNS.has(s) && !NOT.has(s);

// Palabras partidas a mano ("=" sin partir).
const SPLIT = {};
const whole = "schwester teenager zwillinge drillinge quadrat schmerzen kleidung uniform apotheke camping wandern spanisch tablette vitamin applaus kakerlake sandalen tornado abteilung redakteur training sit-up marathon entscheidung verbrechen schwarm überlebende katastrophe semester hamster papagei porträt eidechse mikrofon tabelle leopard flamingo besatzung massage stelzen organismus verbraucher tourismus marketing katalog innovation nachteile beispiel assistent minister telefon bestand fürsorge harmonika diebstahl begleiter burn-out bachelor schwelle";
for (const w of whole.split(" ")) SPLIT[w] = "=";
// Pronunciaciones escritas a mano.
const FIX = {};
const table = (s, o) => s.trim().split(/\s*\|\s*|\n/).filter(Boolean).forEach((x) => { const [k, ...v] = x.split(" "); o[k] = v.join(" "); });
table(`nachtisch Nach+Tisch | dienstag Diens+Tag | donnerstag Donners+Tag | samstag Sams+Tag | geburtstag Geburts+Tag | flugbegleiter Flug+Begleiter
aussterben Aus+Sterben | bremsschwelle Brems+Schwelle | krankenschwester Kranken+Schwester | punktestand Punkte+Stand | urlaubstage Urlaubs+Tage
personalabteilung Personal+Abteilung | warenbestand Waren+Bestand | rettungsturm Rettungs+Turm | sprachassistent Sprach+Assistent | selbstfürsorge Selbst+Fürsorge
mundharmonika Mund+Harmonika | premierminister Premier+Minister | identitätsdiebstahl Identitäts+Diebstahl | fischschwarm Fisch+Schwarm | bushaltestelle Bus+Halte+Stelle
hausaufgaben Haus+Aufgaben | hausarbeiten Haus+Arbeiten | zwischenstopp Zwischen+Stopp | geschirrspüler Geschirr+Spüler | quadratmeter Quadrat+Meter | quadratwurzel Quadrat+Wurzel`, SPLIT);
table(`’n’ n
orange oh-RAHNZH | toilette twah-LET-tuh | karotte kah-ROT-tuh | schokolade shoh-koh-LAH-duh | krawatte krah-VAHT-tuh | giraffe gee-RAHF-fuh | rabatt rah-BAHT
nervös nehr-VURSS | gehweg GAY-vayk | serviette zehr-vee-ET-tuh | chaos KAH-ohss | tablette tah-BLET-tuh | allergie ah-lehr-GEE | diät dee-EHT | kostüm koss-TEWM
parade pah-RAH-duh | satellit zah-teh-LEET | rakete rah-KAY-tuh | bibliothek bib-lee-oh-TAYK | labor lah-BOR | pilot pee-LOHT | kapitän kah-pee-TEHN | garage gah-RAH-zhuh
rhythmus REWT-mooss | applaus ah-PLOWSS | koralle koh-RAHL-luh | kokon koh-KOHN | antenne ahn-TEN-nuh | shampoo SHAHM-poo | parfüm pahr-FEWM | hygiene hew-GYAY-nuh
sandalen zahn-DAH-len | outfit OWT-fit | lagune lah-GOO-nuh | terminal TUR-mi-nel | cockpit KOK-pit | souvenir zoo-veh-NEER | allee ah-LAY | steak stayk | normalerweise nor-MAH-ler-vigh-zuh
budget bew-JAY | skandal skahn-DAHL | promi PROH-mee | regisseur ray-zhiss-SUR | redakteur ray-dahk-TUR | friseur free-ZUR | action EK-shen | spoiler SHPOY-ler | premiere prem-YAY-ruh | streaming STREE-ming
sit-up SIT-up | routine roo-TEE-nuh | überall EW-ber-ahl | irgendwo EER-ghent-voh | irgendwann EER-ghent-vahn | irgendetwas EER-ghent-et-vahss | kredit kray-DEET | debitkarte DAY-bit-kahr-tuh
armee ahr-MAY | romanze roh-MAHN-tsuh | heiraten HIGH-rah-ten | heiratsantrag HIGH-rahts-ahn-trahk | historiker hiss-TOH-ree-ker | palast pah-LAHST | unabhängigkeit OON-ahp-heng-ikh-kight | sushi ZOO-shee
curry KUR-ree | croissant krwah-SAHⁿ | falafel fah-LAH-fel | lasagne lah-ZAHN-yuh | gelato jeh-LAH-toh | churro CHOO-roh | marshmallow MAHSH-meh-loh | katastrophe kah-tah-STROH-fuh
studiengebühren SHTOO-dee-en-guh-bew-ren | seminar zay-mee-NAHR | prinzessin prin-TSESS-sin | phönix FUR-niks | papagei pah-pah-GIGH | hundefriseur HOON-duh-free-zur | hundemarke HOON-duh-mahr-kuh
gehorsam guh-HOR-zahm | jubeljahre YOO-bel-yah-ruh | darüber dah-REW-ber | überlaufen ew-ber-LOW-fen | mechaniker may-KHAH-nee-ker | gutenachtgeschichte goo-tuh-NAHKHT-guh-shikh-tuh
origami oh-ree-GAH-mee | collage kol-LAH-zhuh | mosaik moh-zah-EEK | sammelalbum ZAHM-mel-ahl-boom | stricknadeln SHTRIK-nah-deln | rausbekommen ROWSS-buh-kom-men | emoji eh-MOH-jee
aquarell ah-kvah-REL | audioguide OW-dee-oh-gighd | porträt por-TREH | kurator koo-RAH-tor | original oh-ree-ghee-NAHL | kojote koh-YOH-tuh | nomade noh-MAH-duh | horizont hoh-ree-TSONT | morgana mor-GAH-nah
webcam WEB-kem | headset HED-set | benachrichtigung buh-NAHKH-rikh-tee-goong | produktivität proh-dook-tee-vee-TEHT | qualität kvah-lee-TEHT | realität ray-ah-lee-TEHT | spezialität shpay-tsyah-lee-TEHT
verantwortungsbewusst fehr-AHNT-vor-toongs-buh-voost | italienisch ee-tahl-YAY-nish | chilenisch chee-LAY-nish | niederländisch NEE-der-len-dish | olivenöl oh-LEE-ven-url | marmelade mahr-muh-LAH-duh
leopard lay-oh-PAHRT | hyäne hew-EH-nuh | chamäleon kah-MEH-lay-on | kolibri KOH-lee-bree | lemur LAY-moor | mangrove mahng-GROH-vuh | orchidee or-khee-DAY | safari zah-FAH-ree | ahoi ah-HOY
piranha pee-RAHN-yah | rekord ray-KORT | maniküre mah-nee-KEW-ruh | pediküre pay-dee-KEW-ruh | pferdeschwanz PFAIR-duh-shvahnts | eyeliner IGH-ligh-ner | pinzette pin-TSET-tuh | massage mah-SAH-zhuh
trikot tree-KOH | jongleur zhong-LUR | jonglieren zhong-LEE-ren | pantomime pahn-toh-MEE-muh | manege mah-NAY-zhuh | ergebnis ehr-GAYP-niss | säugetier ZOY-guh-teer | amphibie ahm-FEE-byuh | hormon hor-MOHN
immunsystem im-MOON-zewss-taym | molekül moh-lay-KEWL | chemikalie khay-mee-KAHL-yuh | kristall kriss-TAHL | software SOFT-vair | algorithmus ahl-goh-RIT-mooss | variable vah-ree-AH-bluh | datei dah-TIGH
händedruck HEN-duh-drook | werdegang VAIR-duh-gahng | rezession ray-tsess-YOHN | bankrott bahng-KROT | marketing MAHR-keh-ting | werbespruch VEHR-buh-shprookh | werbespot VEHR-buh-spot | werbetafel VEHR-buh-tah-fel
kampagne kahm-PAHN-yuh | influencer IN-floo-en-ser | gratisprobe GRAH-tiss-proh-buh | spezialangebot shpay-TSYAHL-ahn-guh-boht | maskottchen mahss-KOT-khen | franchise FREN-chighss | idee ee-DAY | prototyp proh-toh-TEWP
flipflops FLIP-flops | gerätetauchen guh-REH-tuh-tow-khen | kajak KAH-yahk | casino kah-ZEE-noh | seenotrettungsübung ZAY-noht-ret-toongs-ew-boong | gangway GENG-vay | hotdog HOT-dog | kopfüber kopf-EW-ber
gänseblümchen GHEN-zuh-blewm-khen | snowboard SNOH-bort | hockey HOK-kee | eisbär IGHSS-bair | panorama pah-noh-RAH-mah | roadtrip ROHT-trip | nebensaison NAY-ben-zeh-zohⁿ | kompromiss kom-proh-MISS
jedoch yay-DOKH | daher dah-HAIR | wohingegen voh-hin-GAY-ghen | sobald zoh-BAHLT | solange zoh-LAHNG-uh | währenddessen veh-rent-DESS-sen | andererseits AHN-duh-rer-zights | verursachen fehr-OOR-zahkh-khen
allein ah-LIGHN | egoistisch ay-goh-ISS-tish | maschinelles mah-shee-NEL-less | mitarbeiter MIT-ahr-bigh-ter | nebenan NAY-ben-ahn | geradeaus guh-rah-duh-OWSS | reporter ray-POR-ter | horror HOR-ror
smartphone SMAHRT-fohn | smartwatch SMAHRT-voch | elektroauto ay-LEK-troh-ow-toh | cyborg SIGH-bork | firewall FIGH-er-vohl | cyberangriff SIGH-ber-ahn-grif | cybermobbing SIGH-ber-mob-bing | airbag AIR-bek
countdown KOWNT-down | therapeut tay-rah-POYT | psychologie psew-khoh-loh-GEE | selbstwertgefühl ZELPST-vairt-guh-fewl | stimmungsschwankungen SHTIM-moongs-shvahng-koong-en | migräne mee-GREH-nuh
datenschutzeinstellungen DAH-ten-shoots-ighn-shtel-loong-en | datenschutz DAH-ten-shoots | reform ray-FORM | republik ray-poo-BLEEK | monarchie moh-nahr-KHEE | klarinette klah-ree-NET-tuh | saxofon zahk-soh-FOHN
xylofon ksew-loh-FOHN | reggae REG-gay | refrain ruh-FRAⁿ | akkordeon ah-KOR-day-on | architekt ahr-khee-TEKT | fassade fah-SAH-duh | terrasse teh-RAHSS-suh | planierraupe plah-NEER-row-puh | meteor may-tay-OR | neptun nep-TOON
erwachsene ehr-VAHK-suh-nuh | aufwachsen OWF-vahk-sen | gewachsen guh-VAHK-sen | wuchs vooks | wachs vahks | lachs lahks | cousin koo-ZEHⁿ | laune LOW-nuh | terminkalender tehr-MEEN-kah-len-der
single SING-gel | paella pah-EL-yah | baguette bah-GET | crêpe krep | dim dim | sum sum | legende lay-GHEN-duh | laterne lah-TEHR-nuh | sirene zee-RAY-nuh | semester zay-MESS-ter | vampir vahm-PEER
bachelorabschluss BECH-uh-ler-ahp-shlooss | notrufnummer NOHT-roof-noom-mer | erste-hilfe-set airs-tuh-HIL-fuh-zet | notfallset NOHT-fahl-zet | gewichte guh-VIKH-tuh | fit fit | set zet | ressourcen reh-SOOR-sen
ozonschicht oh-TSOHN-shikht | chance SHAHⁿ-suh | date dayt | pad pet | ablenkung AHP-leng-koong | burn-out BURN-owt | cloud-speicher KLOWT-shpigh-kher | aufrichtig OWF-rikh-tikh | ablaufdatum AHP-lowf-dah-toom
naiv nah-EEF | tapir TAH-peer | rouge roozh | show shoh | clown klown | fan fen | ballontier bah-LONG-teer | dezimalzahl day-tsee-MAHL-tsahl | reptil rep-TEEL | aktienmarkt AHK-tsyen-mahrkt | zinssatz TSINSS-zahts
newsletter NYOOZ-let-ter | bestseller BEST-sel-ler | mundpropaganda MOONT-proh-pah-gahn-dah | sup-board SUP-bort | beachvolleyball BEECH-vol-lee-bahl | kapitänstisch kah-pee-TEHNS-tish | autoscooter OW-toh-skoo-ter
fischerboot FISH-er-boht | fischer FISH-er | fischschuppen FISH-shoop-pen | selfie SEL-fee | selfie-stange SEL-fee-shtahng-uh | fotoshooting FOH-toh-shoo-ting | pauschalreise pow-SHAHL-righ-zuh | wels velss | fels felss | foul fowl
herrenfriseur HEH-ren-free-zur | erd airt | kristallkugel kriss-TAHL-koo-ghel | kreditkarte kray-DEET-kahr-tuh | studienkredit SHTOO-dee-en-kray-deet | toilettenpapier twah-LET-ten-pah-peer | laborkittel lah-BOR-kit-tel
handy HEN-dee | aloe AH-loh-ay | vera VAY-rah | ex eks | laptop LEP-top | training TRAY-ning | job job | teamarbeit TEEM-ahr-bight | trailer TRAY-ler | mailbox MAYL-boks | cursor KUR-ser | server SUR-ver | browser BROW-zer
party PAHR-tee | babyparty BAY-bee-pahr-tee | einweihungsparty IGHN-vigh-oongs-pahr-tee | elefant ay-lay-FAHNT | sekretärin zay-kray-TEH-rin | kaninchen kah-NEEN-khen | gitarre ghee-TAH-ruh | delfin del-FEEN | jacke YAHK-kuh
abendessen AH-bent-ess-sen | grillfest GRIL-fest | pullover pool-LOH-ver | blume BLOO-muh | quadrat kvah-DRAHT | milchprodukte MILKH-proh-dook-tuh | windschutzscheibe VINT-shoots-shigh-buh | ausdrucken OWSS-drook-ken
flexible flek-SEE-bluh | tahiti tah-HEE-tee | ideen ee-DAY-en | tornado tor-NAH-doh | cowboy KOW-boy | recyceln ree-SIGH-keln | knoblauch KNOHP-lowkh | staubsaugen SHTOWP-zow-ghen | zutat TSOO-taht | zukunft TSOO-koonft
hallo hah-LOH | also AHL-zoh | tatsächlich taht-ZEKH-likh | übersetzen ew-ber-ZET-tsen | hinwegkommen hin-VEK-kom-men | auseinanderfallen owss-igh-NAHN-der-fahl-len | wiederholen vee-der-HOH-len | rücksack ROOK-zahk
zusatzleistungen TSOO-zahts-ligh-stoong-en | wiederverwenden VEE-der-fehr-ven-den | wiedergeben VEE-der-gay-ben | vorort FOR-ort | fortpflanzen FORT-pflahn-tsen | rücken REWK-ken | gurke GOOR-kuh | karaoke kah-rah-OH-kuh
zurückrufen tsoo-REWK-roo-fen | hot hot | dns day-en-AH | dna day-en-AH | gen gayn | ufo OO-foh | vpn fow-pay-EN | wlan VAY-lahn | sms ess-em-ESS | kebab kay-BAHP | hohe HOH-uh | franzose frahn-TSOH-zuh | tour toor
viral vee-RAHL | podcast POT-kahst | motor MOH-tor | roboter ROB-boh-ter | anderer AHN-duh-rer | einfach IGHN-fahkh | einfache IGHN-fahkh-khuh | sprache SHPRAH-khuh | buchung BOO-khoong | tausendfüßler TOW-zent-fewss-ler
spanier SHPAHN-yer | spanisch SHPAH-nish | tätigkeit TEH-tikh-kight | umstritten oom-SHTRIT-ten | umarmen oom-AHR-men | restaurieren ress-tow-REE-ren | ladestation LAH-duh-shtah-tsyohn | raumstation ROWM-shtah-tsyohn
intensivstation in-ten-ZEEF-shtah-tsyohn | identitätsdiebstahl ee-den-tee-TEHTS-deep-shtahl | ausland OWSS-lahnt | abs ahps | eventuell ay-ven-too-EL | meuterei moy-tuh-RIGH | skulptur skoolp-TOOR | rezept ray-TSEPT
magnet mahg-NAYT | lotion loh-TSYOHN | diagnose dee-ahg-NOH-zuh | regnet RAYG-net | regnerisch RAYG-nuh-rish | gegner GAYG-ner | trockner TROK-ner | abtrocknen AHP-trok-nen | trainieren treh-NEE-ren
tatsache TAHT-zahkh-khuh | verantwortung fehr-AHNT-vor-toong | verängstigt fehr-ENGS-tikht | verärgert fehr-EHR-ghert | vereinbarung fehr-IGHN-bah-roong | vereinte fehr-IGHN-tuh | überstunden EW-ber-shtoon-den | erinnern ehr-IN-nern | erinnerung ehr-IN-nuh-roong | erobern ehr-OH-bern
wochenende VOKH-khen-en-duh | statue SHTAH-too-uh | rückwärts REWK-vehrts | rückwärtsgang REWK-vehrts-gahng | außerirdische OW-ser-eer-dish-shuh | prähistorisch preh-hiss-TOH-rish | thermoskanne TEHR-mohss-kahn-nuh | home hohm | premierminister prem-YAY-mee-niss-ter | halsschmerzen HAHLSS-shmer-tsen | gadget GEJ-et | phishing FISH-ing | face fayss | id igh-DEE | cookies KOOK-eess | jazz jess
cello CHEL-loh | zurechtkommen tsoo-REKHT-kom-men | unterbewusstsein OON-ter-buh-voost-zighn | panikattacke PAH-nik-ah-tahk-kuh | beton buh-TONG | chatbot CHET-bot | gruppenchat GROOP-pen-chet | popmusik POP-moo-zeek
hip-hop HIP-hop | austrocknung OWSS-trok-noong | stattdessen shtaht-DESS-sen | spam spem | hindurch hin-DOORKH | blind-date blighnt-DAYT | jetlag JET-lek | code kohd | app ep | übersetzungs-app ew-ber-ZET-tsoongs-ep | gleichgewicht GLIGHKH-guh-vikht | buffet bew-FAY | chirurg khee-ROORK | prost prohst | kurzurlaub KOORTS-oor-lowp | blind blint | hängematte HENG-uh-maht-tuh | fallschirm FAHL-sheerm | unangenehm OON-ahn-guh-naym`, FIX);

const NOPRE = /^(ander|abonn|antwort|zurück|zusamm|zufried|vorbei|voraus|unter|unten|unge|unab|einander|einig|vorne|angeln|wiederhol|eins|aufgereg|einem|untern|uns|einsamen|urla)/;
export function split(w) {
  const k = w.toLowerCase();
  if (SPLIT[k]) return SPLIT[k] === "=" ? [w] : SPLIT[k].split("+");
  // auf+räumen, un+scharf: el prefijo cierra sílaba y lleva la fuerza.
  const pre = !NOPRE.test(k) && w === k && (/(en|ern|eln)$/.test(k) && k.match(/^(auf|aus|ab|an|ein|um|zu|mit|weg|nach|vor|hin|durch|auseinander|weiter|wieder)(.{4,})$/) || k.match(/^(un|ur)(.{3,})$/));
  if (pre) return [pre[1], pre[2]];
  if (w.includes("-")) return w.split("-").filter(Boolean).flatMap(split);
  if (!/^[A-ZÄÖÜ]/.test(w) || w.length < 7) return [w];
  let best = null;
  for (let i = 3; i <= w.length - 3; i++) {
    const b = k.slice(i);
    if (!isNoun(b)) continue;
    const a = k.slice(0, i);
    const base = [a, a.replace(/s$/, ""), a.replace(/n$/, ""), a.replace(/en$/, ""), a.replace(/es$/, ""), a.replace(/er$/, ""), `${a}e`, `${a}en`].find((x) => x.length > 2 && isNoun(x));
    if (!base) continue;
    const score = Math.min(a.length, b.length) + (base === a ? 1 : 0);
    if (!best || score > best.score) best = { a, b, score };
  }
  if (!best) return [w];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  return [...split(cap(best.a)), ...split(cap(best.b))];
}

const IPA = new Map();
function ipa(parts) {
  const need = parts.filter((p) => p && !IPA.has(p));
  if (need.length) {
    const out = execFileSync("espeak-ng", ["-v", "de", "--ipa=3", "-q"], { input: need.join("\n\n"), encoding: "utf8" }).split("\n").map((x) => x.trim()).filter(Boolean);
    if (out.length !== need.length) throw new Error(`espeak: ${need.length} palabras y ${out.length} respuestas`);
    need.forEach((p, i) => IPA.set(p, out[i].trim()));
  }
  return parts.map((p) => IPA.get(p));
}

const VOW = { "ɑː": "A", a: "a", "aː": "A", "iː": "I", ɪ: "i", i: "I", "eː": "E", e: "E", ɛ: "e", "ɛː": "X", "oː": "O", ɔ: "o", "ɔː": "O", o: "O", "uː": "U", u: "U", ʊ: "u", "yː": "Y", y: "y", ʏ: "y", "øː": "Q", ø: "Q", œ: "q", ə: "@", ɜ: "R", "ɜː": "Q", ɐ: "R", ɑ: "a", ɒ: "o", ʌ: "a", "aɪ": "1", "aʊ": "2", "ɔø": "3", "ɔɪ": "3", "eɪ": "E", "oʊ": "O", "əʊ": "O", "ɑ̃": "4", "ɛ̃": "5", "ɔ̃": "6", "œ̃": "7", "ɑ̃ː": "4", "ɔ̃ː": "6", "ɛ̃ː": "5" };
const CON = { ʃ: "S", ç: "C", x: "C", ŋ: "G", ɾ: "r", r: "r", ɹ: "r", ʁ: "r", ɡ: "g", ʒ: "J", ts: "c", pf: "f_", tʃ: "T", dʒ: "D", w: "v", θ: "s", ð: "d" };
const isV = (c) => /[AaIiEeXOoUuYyQq@R1-7]/.test(c);
// IPA → lista de sonidos [{ c, s }] (s = acento 1, 2).
function sounds(t) {
  const out = []; let s = 0;
  t = t.replace(/\([^)]*\)/g, "").replace(/\?\?/g, "ʊr").replace(/\u200d(?=[ɾrɹ])/g, "").replace(/ɛ\u200dɪ/g, "eː").replace(/\?/g, "").replace(/_/g, "").replace(/\s+/g, "");
  for (let i = 0; i < t.length;) {
    if (t[i] === "ˈ") { s = 1; i++; continue; }
    if (t[i] === "ˌ") { s = 2; i++; continue; }
    let u = t[i++];
    while (i < t.length && /[\u0300-\u036fː]/.test(t[i])) u += t[i++];
    if (t[i] === "\u200d") { u += t[i + 1]; i += 2; while (i < t.length && /[\u0300-\u036fː]/.test(t[i])) u += t[i++]; }
    if (VOW[u]) { out.push({ c: VOW[u], s }); s = 0; } else if (u === "pf") out.push({ c: "p" }, { c: "f" });
    else out.push({ c: CON[u] || u });
  }
  return out;
}
const ONSET = /^(S[trlmnvp]?|S[pt]r|Spl|[pbkgtdf]r|[pbkgf]l|kn|kv|cv|gn|[cdntlrsk]j|[a-zSCJTDc])$/;
function syllables(t) {
  const p = sounds(t), sy = []; let on = [];
  for (let i = 0; i < p.length; i++) {
    if (!isV(p[i].c)) { on.push(p[i].c); continue; }
    if (!sy.length) sy.push({ on, v: p[i].c, s: p[i].s, co: [] });
    else {
      // Lo que queda antes de la vocal se reparte: la mayor entrada posible en alemán.
      let k = 0;
      while (k < on.length && !ONSET.test(on.slice(k).join(""))) k++;
      const nx = p.slice(i).map((x) => x.c).join("");
      if (on[k] === "G") k++;
      if (/^(iC|ikait|iC)/.test(nx) && on[k + 1] === "l") k++; // täg-lich
      sy.at(-1).co.push(...on.slice(0, k));
      sy.push({ on: on.slice(k), v: p[i].c, s: p[i].s, co: [] });
    }
    on = [];
  }
  if (sy.length) sy.at(-1).co.push(...on);
  return sy;
}
const LET = { S: "sh", C: "kh", G: "ng", J: "zh", c: "ts", T: "ch", D: "j", j: "y" };
const V = { A: "ah", a: "ah", I: "ee", i: "i", E: "ay", e: "e", X: "eh", O: "oh", o: "o", U: "oo", u: "oo", Y: "ew", y: "ew", Q: "ur", q: "ur", "@": "e", R: "er", 1: "igh", 2: "ow", 3: "oy", 4: "ahⁿ", 5: "aⁿ", 6: "ohⁿ", 7: "uhⁿ" };
const DBL = { S: "sch", C: "ch", k: "ck|kk|cc|x", c: "tz|zz", f: "ff|ph", z: "ss", s: "ss|ß", G: "ng|nk", v: "vv|ww", T: "tsch|ch", D: "dg" };
function text(sy, i, spelled) {
  const s = sy[i], nx = sy[i + 1];
  let co = [...s.co];
  // Vocal corta acentuada: la consonante que sigue se oye en las dos sílabas (bit-te, kom-men).
  // Si la palabra no lleva consonante doble, la vocal es larga (Ka-bel).
  if (!co.length && s.s && /[aieouyq]/.test(s.v) && nx?.on.length === 1 && !/[jhr]/.test(nx.on[0])) {
    if (!new RegExp(DBL[nx.on[0]] || nx.on[0].repeat(2)).test(spelled)) s.v = { i: "I", e: "E", o: "O" }[s.v] || s.v;
    else co = [nx.on[0] === "c" ? "t" : nx.on[0]];
  }
  let n = V[s.v], c = co.map((x) => LET[x] || x).join("");
  if (!co.length) n = { "@": "uh", e: "eh", i: "ee", o: "oh" }[s.v] || n;
  if (co[0] === "r") {
    n = { A: "ah", a: "ah", E: "ai", e: "eh", X: "ai", I: "ee", i: "ee", O: "o", o: "o" }[s.v] || n;
    if (/^[QqR]$/.test(s.v)) c = c.slice(1);
  }
  c = c.replace(/^ngk/, "nk").replace(/^s$/, "ss").replace(/(^|[^t])s$/, "$1s");
  let o = s.on.map((x) => LET[x] || x).join("");
  if (/g$/.test(o) && /^[ei]/.test(n) && n !== "ee") o += "h";
  if (/^igh/.test(n) && !o && !c && !sy[i - 1] && !nx) return "igh";
  return o + n + c;
}

export function word(w) {
  const k = w.toLowerCase();
  if (FIX[k]) return FIX[k];
  const parts = split(w);
  const sy = ipa(parts).map(syllables);
  const total = sy.flat().length;
  return sy.map((list, pi) => {
    const f = FIX[parts[pi].toLowerCase()];
    if (f) return pi ? f.toLowerCase() : f.includes("-") ? f : f.toUpperCase().replace(/ⁿ/g, "ⁿ");
    let main = list.findIndex((x) => x.s === 1); if (main < 0) main = 0;
    return list.map((x, i) => { const t = text(list, i, k); return pi === 0 && i === main && total > 1 ? t.toUpperCase().replace(/ⁿ/g, "ⁿ") : t; });
  }).flat().join("-");
}

export function phon(txt) {
  return txt.replace(/[!?…,.:]/g, " ").trim().split(/\s+/).map(word).join(" ");
}
export const preload = (texts) => ipa([...new Set(texts.flatMap((t) => t.replace(/[!?…,.:]/g, " ").trim().split(/\s+/)).filter((w) => !FIX[w.toLowerCase()]).flatMap(split))]);

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2);
  if (a[0] === "--check" || a[0] === "--list") {
    const T = (await import("../src/locales/en-de/words.js")).default;
    preload(Object.values(T).map((v) => v[0]));
    let ok = 0;
    for (const [k, v] of Object.entries(T)) { const p = phon(v[0]); if (a[0] === "--list") console.log(`${v[0]} → ${p}`); else if (p === v[1]) ok++; else console.log(`${k}: ${v[0]} → ${v[1]} | ${p}`); }
    if (a[0] === "--check") console.log(ok === Object.keys(T).length ? `${ok} iguales ✓` : `${ok} iguales`);
  } else console.log(phon(a.join(" ")));
}
