import { Product, ActiveIngredient, PdfFile } from '../types/ppls';

type PartialSearchItem = { eparegno: string; productname: string };

type LocalRow = {
  REG_NUMUMBER?: string;
  PRODUCT_NAME?: string;
  COMPANY_NAME?: string;
  FIRST_REG_DT?: string;
  STATUS?: string;
  STATUS_DT?: string;
  SIGNAL_WORD?: string;
  PESTICIDE_TYPE?: string;
  PHYS_FORM?: string;
  ACTIVE_INGREDIENTS?: string;
  PESTS?: string;
  SITES?: string;
  USE_PATTERN?: string;
  MAX_LABEL_DATE?: string;
  LABEL_PDF?: string;
  COMPANY_ADDRESS?: string[];
  COMPANY_CONTACT?: string[];
};

const LOCAL_DB: LocalRow[] = require('../assets/data/database.json');

function normalizePercent(input: string | undefined): number | undefined {
  if (!input) return undefined;
  const cleaned = input.replace(/[()%\s]/g, '').replace(/,+/g, '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? undefined : num;
}

function parseActiveIngredients(raw: string | undefined): ActiveIngredient[] {
  if (!raw) return [];
  const list: ActiveIngredient[] = [];
  const parts = raw.split(/\s*,\s*/).filter(Boolean);
  for (const p of parts) {
    const m = p.match(/^\s*([^()\-]+?)\s*(?:\(([^/\)]*)\/?([^\)]*)\))?\s*-\s*\(([^\)]*)\)\s*$/);
    const name = (m?.[1] ?? p).trim();
    const pcCode = (m?.[2] ?? '').trim() || undefined;
    const casNumber = (m?.[3] ?? '').trim() || undefined;
    const percentRaw = (m?.[4] ?? '').trim();
    const activeIngPercent = normalizePercent(percentRaw);
    list.push({ activeIng: name, pcCode, casNumber, activeIngPercent });
  }
  return list;
}

function parseList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s.toUpperCase());
}

function parsePests(raw: string | undefined): string[] {
  const arr = parseList(raw);
  return arr.map((p) => (p.includes('BEDBUG') ? 'BED BUG' : p));
}

function normaliseSites(list: string[]): string[] {
  const out = new Set<string>();
  for (const s of list) {
    const up = s.toUpperCase();
    out.add(up);
    if (/INDOOR/.test(up)) out.add('INDOOR');
    if (/DOMESTIC\s+DWELLINGS/.test(up)) out.add('DOMESTIC DWELLINGS');
    if (/APARTMENT/.test(up)) out.add('APARTMENTS');
    if (/HOTEL|MOTEL/.test(up)) { out.add('HOTELS'); out.add('MOTELS'); }
    if (/UPHOLSTER/.test(up)) out.add('FURNITURE (UPHOLSTERED)');
    if (/HUMAN/.test(up) && /BEDDING/.test(up)) out.add('HUMAN BEDDING');
  }
  return Array.from(out);
}

function toProduct(row: LocalRow): Product {
  const epaRegNo = (row.REG_NUMUMBER || '').trim();
  const name = (row.PRODUCT_NAME || '').trim();
  const sites = normaliseSites(parseList(row.SITES));
  const pests = parsePests(row.PESTS);
  const activeIngredients = parseActiveIngredients(row.ACTIVE_INGREDIENTS);
  const pdfFiles: PdfFile[] = row.LABEL_PDF ? [{ pdfFile: row.LABEL_PDF, pdfFileAcceptedDate: row.MAX_LABEL_DATE }] : [];
  const formulations: string[] = row.PHYS_FORM ? [row.PHYS_FORM] : [];
  const types: string[] = row.PESTICIDE_TYPE ? [row.PESTICIDE_TYPE] : [];
  return {
    epaRegNo,
    productName: name,
    productStatus: row.STATUS,
    productStatusDate: row.STATUS_DT,
    signalWord: row.SIGNAL_WORD,
    rupYn: undefined,
    formulations,
    activeIngredients,
    sites,
    pests,
    pdfFiles,
    companyInfo: row.COMPANY_NAME ? { name: row.COMPANY_NAME } : undefined,
    companyAgentInfo: undefined,
    altBrandNames: [],
    types,
    epadistNo: null,
    sec3riNum: null,
    distributorStatus: null,
    distributorStatusDate: null,
    companyAddress: row.COMPANY_ADDRESS,
    companyContact: row.COMPANY_CONTACT,
  };
}

function* iterRows(): Generator<LocalRow> {
  for (const r of LOCAL_DB) {
    if (r && (r.REG_NUMUMBER || r.PRODUCT_NAME)) yield r;
  }
}

function includesCI(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

export async function getProductByRegistration(registration: string): Promise<Product> {
  const target = registration.trim();
  for (const row of iterRows()) {
    if ((row.REG_NUMUMBER || '').trim() === target) {
      return toProduct(row);
    }
  }
  return { epaRegNo: target, productName: '' } as Product;
}

export async function listBedBugProducts(): Promise<Product[]> {
  const out: Product[] = [];
  for (const row of iterRows()) {
    out.push(toProduct(row));
  }
  return out;
}
