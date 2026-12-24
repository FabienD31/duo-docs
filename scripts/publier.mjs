// Publie l'app sur les serveurs d'Expo, puis affiche le lien du QR code à scanner.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const config = () => JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;

if (!config().extra?.eas?.projectId) run('npx eas-cli@latest init');

run('npx eas-cli@latest update --branch preview --platform ios --environment preview --auto');

const { extra, runtimeVersion } = config();
const query = new URLSearchParams({ projectId: extra.eas.projectId, runtimeVersion, channel: 'preview' });
console.log(`\nQR code à scanner avec l'iPhone :\nhttps://qr.expo.dev/eas-update?${query}\n`);
