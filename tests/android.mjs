// Essai de l'APK sur un téléphone virtuel : ouvre l'app, ajoute une personne et un document, puis teste le verrou.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const APP = 'fr.fabiend31.duodocs';
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 1 << 26 });
const sh = (cmd) => adb('shell', cmd).toString();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync('ecrans', { recursive: true });
let n = 0;
const shot = (name) => writeFileSync(`ecrans/${String(n++).padStart(2, '0')}-${name}.png`, adb('exec-out', 'screencap', '-p'));

/** Éléments affichés : texte ou libellé d'accessibilité, et centre. */
function nodes() {
  try {
    sh('uiautomator dump /sdcard/ui.xml');
  } catch {
    return [];
  }
  return [...sh('cat /sdcard/ui.xml').matchAll(/<node [^>]*>/g)].map(([tag]) => {
    const get = (k) => (tag.match(new RegExp(` ${k}="([^"]*)"`))?.[1] ?? '').replaceAll('&apos;', "'").replaceAll('&#39;', "'").replaceAll('&amp;', '&');
    const [x1, y1, x2, y2] = get('bounds').match(/\d+/g)?.map(Number) ?? [0, 0, 0, 0];
    return { text: get('text'), label: get('content-desc'), type: get('class'), x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  });
}

async function find(what, tries = 15) {
  const ok = (s) => (what instanceof RegExp ? what.test(s) : s === what);
  for (let i = 0; i < tries; i++) {
    const found = nodes().find((e) => ok(e.text) || ok(e.label));
    if (found) return found;
    await wait(1000);
  }
  throw new Error(`Introuvable à l'écran : ${what}`);
}
async function tap(what) {
  const { x, y } = await find(what);
  sh(`input tap ${x} ${y}`);
  await wait(900);
}
/** Écrit dans le premier champ de l'écran. */
async function type(text) {
  const field = nodes().find((e) => e.type.endsWith('EditText'));
  if (!field) throw new Error('Aucun champ à remplir');
  sh(`input tap ${field.x} ${field.y}`);
  await wait(900);
  sh(`input text ${text}`);
  await wait(500);
}
const back = async () => { sh('input keyevent KEYCODE_BACK'); await wait(900); };
const start = () => sh(`monkey -p ${APP} -c android.intent.category.LAUNCHER 1`);

async function run() {
  adb('install', '-r', process.argv[2]);
  adb('push', 'assets/icon.png', '/sdcard/Pictures/papier.png');
  sh('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/papier.png');
  sh('logcat -c');
  start();
  await find('Réglages', 60);
  // Filmé : l'écran de démarrage passe trop vite pour une capture, et le verrou s'enregistre en noir.
  sh(`am force-stop ${APP}`);
  const film = spawn('adb', ['shell', 'screenrecord --time-limit 15 /sdcard/demarrage.mp4']);
  await wait(2000);
  start();
  await new Promise((r) => film.on('close', r));
  adb('pull', '/sdcard/demarrage.mp4', 'ecrans/demarrage.mp4');
  await find('Réglages', 60);
  shot('accueil');

  await tap('Réglages');
  await tap('Ajouter une personne');
  await type('Lea');
  await tap('Conduit');
  shot('personne');
  await tap('Ajouter');
  await find('Lea');
  shot('reglages');
  await back();

  await tap('Familles');
  await tap(/^Voiture,/);
  await back(); // Retour remonte d'une famille, sans quitter l'app.
  await tap(/^Voiture,/);
  shot('famille');
  await tap('Ajouter un document ici');
  shot('scan');
  await tap('Choisir dans Photos');
  await wait(4000);
  shot('photos');
  await tap(/^Photo taken|^Photo /i);
  await tap(/^(Add|Done)\b/i);
  await find('Vérifier');
  shot('verifier');
  await tap('Continuer');
  await tap('Ce document expire');
  await tap(/^Expire le .*Changer/);
  shot('date');
  await tap(/^OK$/i);
  await tap('Lea');
  shot('classer');
  await tap('Enregistrer en PDF');
  await wait(3000);
  const allow = nodes().find((e) => /^Allow$/.test(e.text));
  if (allow) {
    shot('autorisation');
    await tap('Allow');
  }
  await find('Partager', 30);
  shot('fiche');
  await tap('Partager');
  await wait(2500);
  shot('partage');
  await back();
  await find('Déplacer');
  await tap('Retour');
  await tap('Accueil');
  await tap(/Contrôle/);
  await find(/^Quitter avec/);
  await back(); // Retour ne doit pas faire sortir du contrôle.
  await find(/^Quitter avec/);
  shot('controle');
  await tap(/^Quitter avec/);

  // Les documents doivent survivre à la fermeture, et le verrou demander le code du téléphone.
  sh('locksettings set-pin 1234');
  sh(`am force-stop ${APP}`);
  start();
  await wait(6000);
  shot('verrou');
  if (nodes().some((e) => e.text === 'À renouveler')) throw new Error("L'app s'est ouverte sans demander le code");
  sh('input text 1234');
  sh('input keyevent KEYCODE_ENTER');
  await find('À renouveler');
  await tap('Recherche');
  await find('1 document');
  shot('recherche');
}

let failed = false;
try {
  await run();
  console.log('Essai réussi');
} catch (e) {
  failed = true;
  shot('echec');
  console.log(String(e), '\n', nodes().map((x) => x.text || x.label).filter(Boolean).join(' | '));
}
const log = sh('logcat -d -s ReactNativeJS:W AndroidRuntime:E');
console.log(log.split('\n').slice(-60).join('\n'));
if (failed || log.includes('FATAL EXCEPTION')) process.exitCode = 1;
