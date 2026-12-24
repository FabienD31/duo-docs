import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { isAndroid } from './device';
import type { Doc } from './logic';

// Les chemins sont recalculés à chaque fois : iOS déplace le dossier de l'app à chaque mise à jour.
const folder = (id: string) => new Directory(Paths.document, 'papiers', id);
const pdf = (id: string) => new File(folder(id), 'document.pdf');

export const pageUris = (doc: Pick<Doc, 'id' | 'pages'>) =>
  Array.from({ length: doc.pages }, (_, i) => new File(folder(doc.id), `page-${i + 1}.jpg`).uri);

/** Range les pages scannées et le PDF. En cas d'échec, ne laisse rien derrière. */
export async function saveScan(id: string, scans: string[]) {
  const dir = folder(id);
  dir.create({ intermediates: true });
  try {
    const images: string[] = [];
    for (const [i, scan] of scans.entries()) {
      const page = new File(dir, `page-${i + 1}.jpg`);
      await new File(scan).copy(page);
      images.push(await page.base64());
    }
    const html = `<html><head><style>
      @page { margin: 0 } body { margin: 0 }
      div { height: 840px; display: flex; align-items: center; justify-content: center; page-break-after: always }
      div:last-child { page-break-after: auto }
      img { max-width: 100%; max-height: 100% }
    </style></head><body>${images.map((b) => `<div><img src="data:image/jpeg;base64,${b}"></div>`).join('')}</body></html>`;
    const made = await Print.printToFileAsync({
      html, width: 595, height: 842, margins: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await new File(made.uri).move(pdf(id));
  } catch (e) {
    deleteScan(id);
    throw e;
  }
}

export function deleteScan(id: string) {
  const dir = folder(id);
  if (dir.exists) dir.delete();
}

export const previewPdf = (id: string) => pdf(id).preview({ mimeType: 'application/pdf' });

/** Partage une copie nommée d'après le document. */
export async function sharePdf(doc: Doc) {
  const shared = new Directory(Paths.cache, 'partage');
  if (shared.exists) shared.delete();
  shared.create();
  const copy = new File(shared, `${doc.name.replace(/[/\\:*?"<>|]/g, '-')}.pdf`);
  await pdf(doc.id).copy(copy);
  try {
    await Sharing.shareAsync(copy.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  } finally {
    // Sur Android, l'autre app lit encore le fichier à ce moment : il est effacé au partage suivant.
    if (!isAndroid && shared.exists) shared.delete();
  }
}
