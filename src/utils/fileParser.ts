import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type SupportedFileExt = 'pdf' | 'xlsx' | 'csv' | 'json';

export interface ParsedSheet {
  name: string;
  rows: string[][];
}

export interface PdfPageExtract {
  page: number;
  rows: string[][];
  rawText: string;
}

export interface JsonSummary {
  isGradingBackup: boolean;
  app?: string;
  ver?: string;
  school?: string;
  roomCount: number;
  sheetCount: number;
  studentCount: number;
  exportedAt?: number;
  rawObject: unknown;
}

export interface ParsedFileResult {
  id: string;
  name: string;
  size: number;
  ext: SupportedFileExt;
  uploadedAt: number;
  sheets: ParsedSheet[];
  pdfBytes?: Uint8Array;
  pdfPageCount?: number;
  pdfPages?: PdfPageExtract[];
  jsonSummary?: JsonSummary;
  encodingNote?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function parseCsvText(text: string): string[][] {
  const clean = String(text).replace(/^\uFEFF/, '');
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const countDelim = (ch: string) => firstLine.split(ch).length - 1;
  const delim =
    countDelim('\t') > countDelim(',')
      ? '\t'
      : countDelim(';') > countDelim(',')
        ? ';'
        : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) {
    row.push(field.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

function decodeCsvBuffer(buf: ArrayBuffer): { text: string; encodingNote: string } {
  const utf8 = new TextDecoder('utf-8').decode(buf);
  if (!utf8.includes('\uFFFD')) {
    return { text: utf8, encodingNote: 'UTF-8' };
  }
  try {
    const tis = new TextDecoder('windows-874').decode(buf);
    return { text: tis, encodingNote: 'Windows-874 / TIS-620 (ภาษาไทย)' };
  } catch {
    return { text: utf8, encodingNote: 'UTF-8' };
  }
}

function colIndexFromRef(letters: string): number {
  let n = 0;
  for (const ch of letters) {
    n = n * 26 + (ch.charCodeAt(0) - 64);
  }
  return Math.max(0, n - 1);
}

async function parseXlsxAllSheets(file: File): Promise<ParsedSheet[]> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer);
  const dec = new TextDecoder();

  if (buf.length < 30 || dv.getUint32(0, true) !== 0x04034b50) {
    throw new Error('ไฟล์นี้ไม่ใช่ .xlsx มาตรฐาน — หากเป็น .xls รุ่นเก่า กรุณาบันทึกเป็น .xlsx หรือ .csv ก่อน');
  }

  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('ไฟล์ .xlsx เสียหาย (ไม่พบ Central Directory)');

  const count = dv.getUint16(eocd + 10, true);
  const entries: Record<string, { method: number; compSize: number; localOffset: number }> = {};
  let ptr = dv.getUint32(eocd + 16, true);

  for (let k = 0; k < count; k++) {
    const nameLen = dv.getUint16(ptr + 28, true);
    const entryName = dec.decode(buf.subarray(ptr + 46, ptr + 46 + nameLen));
    entries[entryName] = {
      method: dv.getUint16(ptr + 10, true),
      compSize: dv.getUint32(ptr + 20, true),
      localOffset: dv.getUint32(ptr + 42, true),
    };
    ptr += 46 + nameLen + dv.getUint16(ptr + 30, true) + dv.getUint16(ptr + 32, true);
  }

  const readZipText = async (path: string): Promise<string | null> => {
    const f = entries[path];
    if (!f) return null;
    const start = f.localOffset + 30 + dv.getUint16(f.localOffset + 26, true) + dv.getUint16(f.localOffset + 28, true);
    const raw = buf.subarray(start, start + f.compSize);
    if (f.method === 0) return dec.decode(raw);
    if (f.method !== 8) throw new Error(`ไม่รองรับวิธีบีบอัดใน .xlsx (method ${f.method})`);
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('เบราว์เซอร์นี้ไม่รองรับการแตกไฟล์ .xlsx — กรุณาอัปเดตเบราว์เซอร์หรือใช้ .csv แทน');
    }
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(stream).text();
  };

  const parseXml = (txt: string) => new DOMParser().parseFromString(txt, 'application/xml');

  const sharedStrings: string[] = [];
  const ssXml = await readZipText('xl/sharedStrings.xml');
  if (ssXml) {
    const doc = parseXml(ssXml);
    Array.from(doc.getElementsByTagName('si')).forEach((si) => {
      const val = Array.from(si.getElementsByTagName('t'))
        .map((t) => t.textContent ?? '')
        .join('');
      sharedStrings.push(val);
    });
  }

  const sheetSpecs: { name: string; path: string }[] = [];
  try {
    const wbXml = await readZipText('xl/workbook.xml');
    const relsXml = await readZipText('xl/_rels/workbook.xml.rels');
    if (wbXml && relsXml) {
      const wbDoc = parseXml(wbXml);
      const relsDoc = parseXml(relsXml);
      const relMap = new Map<string, string>();
      Array.from(relsDoc.getElementsByTagName('Relationship')).forEach((r) => {
        const id = r.getAttribute('Id') || '';
        const target = r.getAttribute('Target') || '';
        if (id && target) {
          relMap.set(id, 'xl/' + target.replace(/^\/?xl\//, '').replace(/^\//, ''));
        }
      });

      Array.from(wbDoc.getElementsByTagName('sheet')).forEach((sh, idx) => {
        const name = sh.getAttribute('name') || `Sheet ${idx + 1}`;
        const rid =
          sh.getAttribute('r:id') ||
          sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') ||
          '';
        const targetPath = relMap.get(rid);
        if (targetPath && entries[targetPath]) {
          sheetSpecs.push({ name, path: targetPath });
        }
      });
    }
  } catch {
    // fallback handled below
  }

  if (!sheetSpecs.length) {
    const fallbackPaths = Object.keys(entries)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    fallbackPaths.forEach((p, idx) => sheetSpecs.push({ name: `Sheet ${idx + 1}`, path: p }));
  }

  if (!sheetSpecs.length) {
    throw new Error('ไม่พบแผ่นงาน (Worksheet) ในไฟล์ .xlsx');
  }

  const sheets: ParsedSheet[] = [];
  for (const spec of sheetSpecs) {
    const wsXml = await readZipText(spec.path);
    if (!wsXml) continue;
    const doc = parseXml(wsXml);
    const rows: string[][] = [];
    let maxCol = 0;

    Array.from(doc.getElementsByTagName('row')).forEach((rowEl, rIdx) => {
      const targetRowIdx = (Number(rowEl.getAttribute('r')) || rIdx + 1) - 1;
      while (rows.length <= targetRowIdx) rows.push([]);
      const rowArr = rows[targetRowIdx];
      let colCursor = 0;

      Array.from(rowEl.getElementsByTagName('c')).forEach((cEl) => {
        const ref = cEl.getAttribute('r');
        if (ref) colCursor = colIndexFromRef(ref.replace(/\d+/g, ''));
        const cellType = cEl.getAttribute('t');
        const vEl = cEl.getElementsByTagName('v')[0];
        let val = '';
        if (cellType === 's') {
          val = sharedStrings[Number(vEl?.textContent ?? -1)] ?? '';
        } else if (cellType === 'inlineStr') {
          val = Array.from(cEl.getElementsByTagName('t'))
            .map((t) => t.textContent ?? '')
            .join('');
        } else if (cellType === 'b') {
          val = vEl?.textContent === '1' ? 'TRUE' : 'FALSE';
        } else {
          val = vEl?.textContent ?? '';
        }
        rowArr[colCursor] = String(val).trim();
        maxCol = Math.max(maxCol, colCursor + 1);
        colCursor++;
      });
    });

    const normalized = rows
      .map((r) => {
        const padded = Array.from({ length: maxCol }, (_, i) => r[i] ?? '');
        return padded;
      })
      .filter((r) => r.some((cell) => cell !== ''));

    sheets.push({ name: spec.name, rows: normalized });
  }

  return sheets;
}

interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
}

async function parsePdfFile(file: File): Promise<{
  pdfBytes: Uint8Array;
  pageCount: number;
  pages: PdfPageExtract[];
  sheets: ParsedSheet[];
}> {
  const buf = await file.arrayBuffer();
  const pdfBytes = new Uint8Array(buf);
  const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
  const pdfDoc = await loadingTask.promise;

  const pages: PdfPageExtract[] = [];
  const combinedRows: string[][] = [];

  for (let p = 1; p <= pdfDoc.numPages; p++) {
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();
    const items: PdfTextItem[] = [];

    for (const raw of content.items) {
      if (!('str' in raw)) continue;
      const text = raw.str;
      if (!text || !text.trim()) continue;
      const tr = raw.transform || [1, 0, 0, 1, 0, 0];
      items.push({
        str: text.trim(),
        x: tr[4] || 0,
        y: tr[5] || 0,
        width: raw.width || 0,
      });
    }

    // Group into lines by baseline Y tolerance
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines: PdfTextItem[][] = [];
    for (const item of items) {
      const lastLine = lines[lines.length - 1];
      if (!lastLine || Math.abs(lastLine[0].y - item.y) > 4.5) {
        lines.push([item]);
      } else {
        lastLine.push(item);
      }
    }

    const pageRows: string[][] = [];
    const textLines: string[] = [];

    for (const line of lines) {
      line.sort((a, b) => a.x - b.x);
      const cells: string[] = [];
      let prevEndX = -Infinity;

      for (const tok of line) {
        const gap = tok.x - prevEndX;
        if (!cells.length || gap > 10) {
          cells.push(tok.str);
        } else {
          cells[cells.length - 1] = `${cells[cells.length - 1]} ${tok.str}`.trim();
        }
        prevEndX = tok.x + tok.width;
      }

      if (cells.some((c) => c !== '')) {
        pageRows.push(cells);
        textLines.push(cells.join('\t'));
      }
    }

    pages.push({
      page: p,
      rows: pageRows,
      rawText: textLines.join('\n'),
    });
    combinedRows.push(...pageRows);
  }

  // Pad rows to uniform width
  const padRows = (rawRows: string[][]): string[][] => {
    const maxC = rawRows.reduce((m, r) => Math.max(m, r.length), 0);
    return rawRows.map((r) => Array.from({ length: maxC }, (_, i) => r[i] ?? ''));
  };

  const sheets: ParsedSheet[] = [
    { name: `ทุกหน้า (${pdfDoc.numPages} หน้า)`, rows: padRows(combinedRows) },
  ];
  if (pages.length > 1) {
    pages.forEach((pg) => {
      sheets.push({ name: `หน้า ${pg.page}`, rows: padRows(pg.rows) });
    });
  }

  return {
    pdfBytes,
    pageCount: pdfDoc.numPages,
    pages,
    sheets,
  };
}

export async function renderPdfPageToCanvas(
  pdfBytes: Uint8Array,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.25
): Promise<void> {
  const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(Math.max(1, Math.min(pageNumber, pdfDoc.numPages)));
  const viewport = page.getViewport({ scale });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
}

function parseJsonSummaryAndTable(text: string): { summary: JsonSummary; sheets: ParsedSheet[] } {
  const rawObject = JSON.parse(text) as Record<string, unknown>;
  const dataObj =
    rawObject && typeof rawObject.data === 'object' && rawObject.data !== null
      ? (rawObject.data as Record<string, unknown>)
      : rawObject;

  const isBackup = Boolean(dataObj && typeof dataObj === 'object' && 'rooms' in dataObj);
  if (isBackup) {
    const roomsRaw = Array.isArray(dataObj.rooms)
      ? dataObj.rooms
      : typeof dataObj.rooms === 'object' && dataObj.rooms !== null
        ? Object.values(dataObj.rooms as Record<string, unknown>)
        : [];
    let sheetCount = 0;
    let studentCount = 0;
    const rows: string[][] = [['ห้อง', 'รหัสวิชา', 'ชื่อรายวิชา', 'ภาค/รูปแบบ', 'จำนวนนักเรียน']];

    for (const r of roomsRaw) {
      if (!r || typeof r !== 'object') continue;
      const rm = r as Record<string, unknown>;
      const rmLabel = `${String(rm.lv || '')}/${String(rm.rm || '')}`;
      const shList = Array.isArray(rm.sheets)
        ? rm.sheets
        : typeof rm.sheets === 'object' && rm.sheets !== null
          ? Object.values(rm.sheets as Record<string, unknown>)
          : [];
      for (const s of shList) {
        if (!s || typeof s !== 'object') continue;
        const sh = s as Record<string, unknown>;
        sheetCount++;
        const stList = Array.isArray(sh.stu) ? sh.stu : [];
        studentCount += stList.length;
        rows.push([
          rmLabel,
          String(sh.code || '—'),
          String(sh.name || '—'),
          sh.yearMode ? 'รายปี' : `ภาค ${String(sh.term || '1')}`,
          String(stList.length),
        ]);
      }
    }

    const cfg = (dataObj.cfg as Record<string, unknown> | undefined) || {};
    return {
      summary: {
        isGradingBackup: true,
        app: typeof rawObject.app === 'string' ? rawObject.app : undefined,
        ver: typeof rawObject.ver === 'string' ? rawObject.ver : typeof dataObj.ver === 'string' ? dataObj.ver : undefined,
        school: typeof rawObject.school === 'string' ? rawObject.school : typeof cfg.school === 'string' ? cfg.school : undefined,
        roomCount: roomsRaw.length,
        sheetCount,
        studentCount,
        exportedAt: typeof rawObject.t === 'number' ? rawObject.t : undefined,
        rawObject,
      },
      sheets: [{ name: 'สรุปรายวิชาในไฟล์สำรอง', rows }],
    };
  }

  // Generic JSON table preview
  let rows: string[][] = [['คีย์', 'ค่า']];
  if (Array.isArray(rawObject) && rawObject.length && typeof rawObject[0] === 'object' && rawObject[0] !== null) {
    const keys = Array.from(
      new Set(rawObject.flatMap((item) => (item && typeof item === 'object' ? Object.keys(item as object) : [])))
    );
    rows = [keys, ...rawObject.map((item) => keys.map((k) => String((item as Record<string, unknown>)?.[k] ?? '')))];
  } else if (rawObject && typeof rawObject === 'object') {
    rows = [
      ['คีย์', 'ค่า'],
      ...Object.entries(rawObject).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')]),
    ];
  }

  return {
    summary: {
      isGradingBackup: false,
      roomCount: 0,
      sheetCount: 0,
      studentCount: 0,
      rawObject,
    },
    sheets: [{ name: 'ข้อมูล JSON', rows }],
  };
}

export async function parseUploadedFile(file: File): Promise<ParsedFileResult> {
  const lower = file.name.toLowerCase();
  const id = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const pdf = await parsePdfFile(file);
    return {
      id,
      name: file.name,
      size: file.size,
      ext: 'pdf',
      uploadedAt: Date.now(),
      sheets: pdf.sheets,
      pdfBytes: pdf.pdfBytes,
      pdfPageCount: pdf.pageCount,
      pdfPages: pdf.pages,
    };
  }

  if (lower.endsWith('.xlsx')) {
    const sheets = await parseXlsxAllSheets(file);
    return {
      id,
      name: file.name,
      size: file.size,
      ext: 'xlsx',
      uploadedAt: Date.now(),
      sheets,
      encodingNote: `พบ ${sheets.length} แผ่นงาน`,
    };
  }

  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const buf = await file.arrayBuffer();
    const { text, encodingNote } = decodeCsvBuffer(buf);
    const rows = parseCsvText(text);
    const maxC = rows.reduce((m, r) => Math.max(m, r.length), 0);
    const padded = rows.map((r) => Array.from({ length: maxC }, (_, i) => r[i] ?? ''));
    return {
      id,
      name: file.name,
      size: file.size,
      ext: 'csv',
      uploadedAt: Date.now(),
      sheets: [{ name: file.name.replace(/\.[^.]+$/, ''), rows: padded }],
      encodingNote,
    };
  }

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const parsed = parseJsonSummaryAndTable(text);
    return {
      id,
      name: file.name,
      size: file.size,
      ext: 'json',
      uploadedAt: Date.now(),
      sheets: parsed.sheets,
      jsonSummary: parsed.summary,
      encodingNote: 'JSON (UTF-8)',
    };
  }

  if (lower.endsWith('.xls')) {
    throw new Error('ไฟล์ .xls รุ่นเก่าไม่รองรับโดยตรง — กรุณาเปิดใน Excel แล้วบันทึกเป็น .xlsx หรือ .csv ก่อนอัปโหลด');
  }

  throw new Error('ไม่รองรับนามสกุลไฟล์นี้ (รองรับ .pdf, .xlsx, .csv, .json)');
}
