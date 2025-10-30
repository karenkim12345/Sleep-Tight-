import * as FileSystem from 'expo-file-system/legacy';
import { importCsvProducts, clearCsvProducts, CsvProductRow } from './db';

type RecordMap = Record<string, string>;

function normalizeHeader(h: string): string {
  const s = (h || '').toString().trim().toLowerCase();
  return s
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 #\/\-]+/g, '')
    .trim();
}

function normalizeCsvText(text: string): string {
  const lines = text.split(/\r?\n/);
  if (lines.length >= 3 && /Crack\/$/i.test(lines[0]) && /^,{4}\s*Surface\//i.test(lines[1]) && /^,{4}\s*Wall Void/i.test(lines[2])) {
    lines[0] = lines[0].replace(/Crack\/$/i, 'Crack/Surface/Wall Void');
    lines.splice(1, 2);
    return lines.join('\n');
  }
  return text;
}

function parseCsv(text: string): { headers: string[]; records: RecordMap[] } {
  text = normalizeCsvText(text);
  const rows: string[][] = [];
  let i = 0;
  const len = text.length;
  let cur = '';
  const row: string[] = [];
  let inQuotes = false;
  while (i < len) {
    const ch = text[i++];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cur);
        cur = '';
      } else if (ch === '\n') {
        row.push(cur);
        rows.push([...row]);
        row.length = 0;
        cur = '';
      } else if (ch === '\r') {
      } else {
        cur += ch;
      }
    }
  }
  row.push(cur);
  if (row.length > 1 || row[0] !== '') rows.push([...row]);

  if (rows.length === 0) return { headers: [], records: [] };
  const headersRaw = rows.shift()!;
  const headers = headersRaw.map((h) => normalizeHeader(h));
  const records: RecordMap[] = rows.map((r) => {
    const m: RecordMap = {};
    for (let j = 0; j < headers.length; j++) m[headers[j]] = (r[j] ?? '').trim();
    return m;
  });
  return { headers, records };
}

function mapRecordToCsvRow(rec: RecordMap): CsvProductRow | undefined {
  const name = rec['product name'] || rec['product'] || rec['name'] || rec['productname'] || '';
  const reg = rec['epa reg number'] || rec['epa reg no'] || rec['epa reg#'] || rec['epa reg# (company-product)'] || rec['registration'] || rec['eparegno'] || '';
  const ingredients = rec['active ingredient(s)'] || rec['active ingredient'] || rec['ingredients'] || rec['active ingredients'] || rec['actives'] || '';
  let sites = rec['site'] || rec['sites'] || rec['use site'] || '';
  const labelUrl = rec['label url'] || rec['pdf url'] || rec['label'] || rec['pdffile'] || '';
  const company = rec['company name'] || rec['company'] || rec['manufacturer'] || '';
  const classification = rec['chemical classification'] || rec['classification'] || '';
  const mattress = rec['mattress'] || '';
  const crack = rec['crack/surface/wall void'] || rec['crack/ surface/ wall void'] || rec['crack/'] || '';
  const wholeRoom = rec['whole room'] || '';
  const wholeHome = rec['whole home'] || '';
  if (!sites) {
    const siteTokens: string[] = [];
    const hasX = (v: string) => /x/i.test((v || '').trim());
    if (hasX(mattress)) siteTokens.push('MATTRESS');
    if (hasX(crack)) siteTokens.push('CRACK', 'CREVICE', 'SURFACE', 'VOID');
    if (hasX(wholeRoom)) siteTokens.push('INDOOR');
    if (hasX(wholeHome)) siteTokens.push('INDOOR RESIDENTIAL');
    sites = siteTokens.join(', ');
  }
  const epaRegNo = reg.replace(/\s+/g, '').replace(/^N\/A$/i, '');
  if (!epaRegNo || !name) return undefined;
  return {
    epaRegNo,
    name,
    ingredients: ingredients || null,
    sites: sites || null,
    labelUrl: labelUrl || null,
    classification: classification || null,
    company: company || null,
  };
}

export async function loadCsvProductsIfAvailable(): Promise<{ imported: number; source?: string }> {
  const candidates = [
    'Bed_Bug_Product_Search_Tool.csv',
    'bed_bug_product_search_tool.csv',
    'bedbug_products.csv',
    'products_bedbug.csv',
  ];
  const base = (FileSystem as any).documentDirectory ?? '';
  if (!base) return { imported: 0 };
  for (const filename of candidates) {
    const full = base + filename;
    try {
      const info = await FileSystem.getInfoAsync(full);
      if (!info.exists || info.isDirectory) continue;
      const csv = await FileSystem.readAsStringAsync(full);
      const { records } = parseCsv(csv);
      const rows: CsvProductRow[] = [];
      for (const rec of records) {
        const row = mapRecordToCsvRow(rec);
        if (row) rows.push(row);
      }
      await clearCsvProducts();
      const n = await importCsvProducts(rows);
      return { imported: n, source: full };
    } catch (e) {
    }
  }
  return { imported: 0 };
}
