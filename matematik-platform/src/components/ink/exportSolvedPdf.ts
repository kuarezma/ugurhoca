import type { PDFDocumentProxy } from 'pdfjs-dist';
import { renderItems, visibleItems, type InkItem } from '@/lib/ink/ink';

/** Sayfa + çizimleri cihazda yeni bir PDF olarak birleştirir; kaynağa dokunmaz. */
export async function exportSolvedPdf(
  pdf: PDFDocumentProxy,
  items: InkItem[],
  title: string,
) {
  const { jsPDF } = await import('jspdf');
  let output: InstanceType<typeof jsPDF> | null = null;
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 2 });
    const sheet = document.createElement('canvas');
    const ink = document.createElement('canvas');
    sheet.width = ink.width = Math.round(viewport.width);
    sheet.height = ink.height = Math.round(viewport.height);
    const sheetContext = sheet.getContext('2d');
    const inkContext = ink.getContext('2d');
    if (!sheetContext || !inkContext) throw new Error('canvas yok');
    await page.render({ canvas: sheet, viewport }).promise;
    // Ayrı katman: silgi yalnız çizimi siler, sayfayı değil.
    inkContext.scale(2, 2);
    renderItems(inkContext, visibleItems(items, number), true);
    sheetContext.drawImage(ink, 0, 0);

    const format = [base.width, base.height];
    const orientation = base.width > base.height ? 'landscape' : 'portrait';
    if (!output) output = new jsPDF({ unit: 'pt', format, orientation });
    else output.addPage(format, orientation);
    output.addImage(
      sheet.toDataURL('image/jpeg', 0.92),
      'JPEG',
      0,
      0,
      base.width,
      base.height,
    );
  }
  const name = title.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 80);
  output?.save(`${name}-cozumum.pdf`);
}
