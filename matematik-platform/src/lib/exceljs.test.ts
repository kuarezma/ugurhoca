// @vitest-environment node

import { PassThrough, Readable } from 'node:stream';
import { buffer as readStreamBuffer } from 'node:stream/consumers';
import ExcelJS from 'exceljs';

it('round-trips an in-memory XLSX with the Node workbook APIs', async () => {
  const stream = new PassThrough();
  const writer = new ExcelJS.stream.xlsx.WorkbookWriter({ stream });
  writer.addWorksheet('Örnek').addRow(['Ölçüm', 27]).commit();
  const [buffer] = await Promise.all([
    readStreamBuffer(stream),
    writer.commit(),
  ]);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Uint8Array.from(buffer).buffer);
  const sheet = workbook.getWorksheet('Örnek');
  expect(sheet?.getCell('A1').value).toBe('Ölçüm');
  expect(sheet?.getCell('B1').value).toBe(27);

  const reader = new ExcelJS.stream.xlsx.WorkbookReader(
    Readable.from([buffer]),
    {},
  );
  const values: ExcelJS.CellValue[][] = [];
  for await (const worksheet of reader) {
    for await (const row of worksheet) {
      values.push([row.getCell(1).value, row.getCell(2).value]);
    }
  }
  expect(values).toEqual([['Ölçüm', 27]]);
});
