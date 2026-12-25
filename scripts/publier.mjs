// Publie l'app sur les serveurs d'Expo, puis affiche le lien du QR code à scanner.
import { execSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

// Sur GitHub, le secret EXPO_TOKEN remplace la connexion et personne ne peut répondre aux questions.
const auto = process.env.CI ? ' --non-interactive' : '';
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const config = () => JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;

if (!config().extra?.eas?.projectId) run(`npx eas-cli@latest init${auto && ' --force' + auto}`);

// `--channel` crée le canal demandé par le QR code. Avec `--branch`, il manque et Expo Go affiche une erreur 404.
run(`npx eas-cli@latest update --channel preview --platform ios --environment preview --auto${auto}`);

const { extra, runtimeVersion } = config();
const query = new URLSearchParams({ projectId: extra.eas.projectId, runtimeVersion, channel: 'preview' });
const link = `https://qr.expo.dev/eas-update?${query}`;
console.log(`\nQR code à scanner avec l'iPhone :\n${link}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `[Ouvrir le QR code de Duo Docs](${link})\n`);
