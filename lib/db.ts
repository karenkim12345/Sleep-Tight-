import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import type { ActiveIngredient, PdfFile, Product } from '../types/ppls';
import { withDbLock } from './dbLock';

let dbInstance: SQLiteDatabase | null = null;
function getDb(): SQLiteDatabase {
  if (!dbInstance) dbInstance = openDatabaseSync('sleeptight.db');
  return dbInstance;
}

export async function initializeDatabase(): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        epaRegNo TEXT PRIMARY KEY,
        name TEXT,
        status TEXT,
        signalWord TEXT,
        rupYn TEXT,
        fetchedAt INTEGER
      );
      CREATE TABLE IF NOT EXISTS csv_products (
        epaRegNo TEXT PRIMARY KEY,
        name TEXT,
        ingredients TEXT,
        sites TEXT,
        labelUrl TEXT,
        classification TEXT,
        company TEXT
      );
      CREATE TABLE IF NOT EXISTS favorites (
        epaRegNo TEXT PRIMARY KEY,
        addedAt INTEGER
      );
      CREATE TABLE IF NOT EXISTS inspections (
        id TEXT PRIMARY KEY,
        occurredAt INTEGER,
        room TEXT,
        score INTEGER,
        notes TEXT
      );
      CREATE TABLE IF NOT EXISTS interceptor_logs (
        id TEXT PRIMARY KEY,
        occurredAt INTEGER,
        location TEXT,
        count INTEGER
      );
      CREATE TABLE IF NOT EXISTS actives (
        productRegNo TEXT,
        name TEXT,
        pcCode TEXT,
        cas TEXT,
        percent REAL
      );
      CREATE TABLE IF NOT EXISTS sites (
        productRegNo TEXT,
        siteName TEXT
      );
      CREATE TABLE IF NOT EXISTS pests (
        productRegNo TEXT,
        pestName TEXT
      );
      CREATE TABLE IF NOT EXISTS pdfs (
        productRegNo TEXT,
        url TEXT,
        acceptedDate INTEGER,
        localPath TEXT
      );
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      -- Performance indexes for foreign key lookups (critical!)
      CREATE INDEX IF NOT EXISTS idx_actives_reg ON actives(productRegNo);
      CREATE INDEX IF NOT EXISTS idx_sites_reg ON sites(productRegNo);
      CREATE INDEX IF NOT EXISTS idx_pests_reg ON pests(productRegNo);
      CREATE INDEX IF NOT EXISTS idx_pdfs_reg ON pdfs(productRegNo);

      -- Search indexes for LIKE queries (critical!)
      CREATE INDEX IF NOT EXISTS idx_csv_name ON csv_products(name COLLATE NOCASE);
      CREATE INDEX IF NOT EXISTS idx_csv_ingredients ON csv_products(ingredients COLLATE NOCASE);
      CREATE INDEX IF NOT EXISTS idx_products_name ON products(name COLLATE NOCASE);

      -- Sort indexes for ORDER BY queries
      CREATE INDEX IF NOT EXISTS idx_favorites_added ON favorites(addedAt DESC);
      CREATE INDEX IF NOT EXISTS idx_inspections_time ON inspections(occurredAt DESC);
      CREATE INDEX IF NOT EXISTS idx_interceptor_time ON interceptor_logs(occurredAt DESC);
    `);
    await ensureCsvTableColumns();
  });
}

export async function saveProduct(product: Product): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    const now = Date.now();
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.runAsync(
        'INSERT OR REPLACE INTO products (epaRegNo, name, status, signalWord, rupYn, fetchedAt) VALUES (?, ?, ?, ?, ?, ?)',
        [
          product.epaRegNo,
          product.productName,
          product.productStatus ?? null,
          product.signalWord ?? null,
          product.rupYn ?? null,
          now,
        ]
      );
      await tx.runAsync('DELETE FROM actives WHERE productRegNo = ?', [product.epaRegNo]);
      for (const ai of product.activeIngredients ?? []) {
        await tx.runAsync(
          'INSERT INTO actives (productRegNo, name, pcCode, cas, percent) VALUES (?, ?, ?, ?, ?)',
          [product.epaRegNo, ai.activeIng, ai.pcCode ?? null, ai.casNumber ?? null, ai.activeIngPercent ?? null]
        );
      }
      await tx.runAsync('DELETE FROM sites WHERE productRegNo = ?', [product.epaRegNo]);
      for (const site of product.sites ?? []) {
        await tx.runAsync('INSERT INTO sites (productRegNo, siteName) VALUES (?, ?)', [product.epaRegNo, site]);
      }
      await tx.runAsync('DELETE FROM pests WHERE productRegNo = ?', [product.epaRegNo]);
      for (const pest of product.pests ?? []) {
        await tx.runAsync('INSERT INTO pests (productRegNo, pestName) VALUES (?, ?)', [product.epaRegNo, pest]);
      }
      await tx.runAsync('DELETE FROM pdfs WHERE productRegNo = ?', [product.epaRegNo]);
      for (const pdf of product.pdfFiles ?? []) {
        await tx.runAsync(
          'INSERT INTO pdfs (productRegNo, url, acceptedDate, localPath) VALUES (?, ?, ?, ?)',
          [
            product.epaRegNo,
            pdf.pdfFile,
            pdf.pdfFileAcceptedDate ? new Date(pdf.pdfFileAcceptedDate).getTime() : null,
            pdf.localPath ?? null,
          ]
        );
      }
    });
  });
}

export async function loadProduct(epaRegNo: string): Promise<Product | undefined> {
  return withDbLock(async () => {
    const db = getDb();

    const row = await db.getFirstAsync<{
      epaRegNo: string;
      name: string;
      status: string | null;
      signalWord: string | null;
      rupYn: string | null;
    }>('SELECT * FROM products WHERE epaRegNo = ?', [epaRegNo]);

    if (!row) return undefined;

    const [actives, pests, sites, pdfs] = await Promise.all([
      db.getAllAsync<{
        name: string; pcCode: string | null; cas: string | null; percent: number | null;
      }>('SELECT * FROM actives WHERE productRegNo = ?', [epaRegNo]),

      db.getAllAsync<{ pestName: string }>(
        'SELECT pestName FROM pests WHERE productRegNo = ?',
        [epaRegNo]
      ),

      db.getAllAsync<{ siteName: string }>(
        'SELECT siteName FROM sites WHERE productRegNo = ?',
        [epaRegNo]
      ),

      db.getAllAsync<{ url: string; acceptedDate: number | null; localPath: string | null }>(
        'SELECT url, acceptedDate, localPath FROM pdfs WHERE productRegNo = ?',
        [epaRegNo]
      ),
    ]);

    const product: Product = {
      epaRegNo: row.epaRegNo,
      productName: row.name,
      productStatus: row.status ?? undefined,
      signalWord: row.signalWord ?? undefined,
      rupYn: row.rupYn ?? undefined,
      activeIngredients: actives.map((ai) => ({
        activeIng: ai.name,
        pcCode: ai.pcCode ?? undefined,
        casNumber: ai.cas ?? undefined,
        activeIngPercent: ai.percent ?? undefined,
      } as ActiveIngredient)),
      pests: pests.map((p) => p.pestName),
      sites: sites.map((s) => s.siteName),
      pdfFiles: pdfs.map((pdf) => ({
        pdfFile: pdf.url,
        pdfFileAcceptedDate: pdf.acceptedDate ? new Date(pdf.acceptedDate).toISOString() : undefined,
        localPath: pdf.localPath ?? undefined,
      } as PdfFile)),
    } as Product;

    return product;
  });
}

export async function getProductFetchedAt(epaRegNo: string): Promise<number | undefined> {
  const db = getDb();
  const row = await db.getFirstAsync<{ fetchedAt: number }>('SELECT fetchedAt FROM products WHERE epaRegNo = ?', [epaRegNo]);
  return row?.fetchedAt ?? undefined;
}

export async function clearAllData(): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.execAsync(`
      DELETE FROM favorites;
      DELETE FROM actives;
      DELETE FROM pests;
      DELETE FROM sites;
      DELETE FROM pdfs;
      DELETE FROM products;
      DELETE FROM csv_products;
    `);
  });
}

export async function addFavorite(epaRegNo: string): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('INSERT OR REPLACE INTO favorites (epaRegNo, addedAt) VALUES (?, ?)', [epaRegNo, Date.now()]);
  });
}

export async function removeFavorite(epaRegNo: string): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('DELETE FROM favorites WHERE epaRegNo = ?', [epaRegNo]);
  });
}

export async function isFavorite(epaRegNo: string): Promise<boolean> {
  const db = getDb();
  const row = await db.getFirstAsync<{ epaRegNo: string }>('SELECT epaRegNo FROM favorites WHERE epaRegNo = ?', [epaRegNo]);
  return !!row;
}

export async function getFavorites(): Promise<Product[]> {
  const db = getDb();
  const favs = await db.getAllAsync<{ epaRegNo: string }>('SELECT epaRegNo FROM favorites ORDER BY addedAt DESC', []);
  const results: Product[] = [];
  for (const f of favs) {
    const p = await loadProduct(f.epaRegNo);
    if (p) results.push(p);
  }
  return results;
}

export type CsvProductRow = {
  epaRegNo: string;
  name: string;
  ingredients?: string | null;
  sites?: string | null;
  labelUrl?: string | null;
  classification?: string | null;
  company?: string | null;
};

export async function clearCsvProducts(): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.execAsync('DELETE FROM csv_products;');
  });
}

export async function importCsvProducts(rows: CsvProductRow[]): Promise<number> {
  if (!rows || rows.length === 0) return 0;
  await withDbLock(async () => {
    const db = getDb();
    await db.withExclusiveTransactionAsync(async (tx) => {
      for (const r of rows) {
        if (!r.epaRegNo || !r.name) continue;
        await tx.runAsync(
          'INSERT OR REPLACE INTO csv_products (epaRegNo, name, ingredients, sites, labelUrl, classification, company) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [r.epaRegNo, r.name, r.ingredients ?? null, r.sites ?? null, r.labelUrl ?? null, r.classification ?? null, r.company ?? null]
        );
      }
    });
  });
  return rows.length;
}

export async function getCsvProduct(epaRegNo: string): Promise<CsvProductRow | undefined> {
  const db = getDb();
  const row = await db.getFirstAsync<CsvProductRow>('SELECT epaRegNo, name, ingredients, sites, labelUrl, classification, company FROM csv_products WHERE epaRegNo = ?', [epaRegNo]);
  return row ?? undefined;
}

async function ensureCsvTableColumns() {
  const db = getDb();
  try {
    const cols = await db.getAllAsync<any>('PRAGMA table_info(csv_products)', []);
    const names = new Set((cols || []).map((c: any) => c.name));
    if (!names.has('classification')) await db.execAsync('ALTER TABLE csv_products ADD COLUMN classification TEXT;');
    if (!names.has('company')) await db.execAsync('ALTER TABLE csv_products ADD COLUMN company TEXT;');
  } catch {}
}

export async function hasCsvProducts(): Promise<boolean> {
  const db = getDb();
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(1) as c FROM csv_products', []);
  return (row?.c ?? 0) > 0;
}

export async function searchCsvProductsByName(partial: string, limit = 30): Promise<{ epaRegNo: string; name: string }[]> {
  const like = `%${partial.replace(/[%_]/g, '$&')}%`;
  const db = getDb();
  return await db.getAllAsync<{ epaRegNo: string; name: string }>(
    'SELECT epaRegNo, name FROM csv_products WHERE name LIKE ? COLLATE NOCASE LIMIT ?', [like, limit]
  );
}

export async function searchCsvProductsByIngredient(partial: string, limit = 30): Promise<{ epaRegNo: string; name: string }[]> {
  const like = `%${partial.replace(/[%_]/g, '$&')}%`;
  const db = getDb();
  return await db.getAllAsync<{ epaRegNo: string; name: string }>(
    'SELECT epaRegNo, name FROM csv_products WHERE ingredients LIKE ? COLLATE NOCASE LIMIT ?', [like, limit]
  );
}

export async function searchCsvProductsByReg(partial: string, limit = 30): Promise<{ epaRegNo: string; name: string }[]> {
  const like = `%${partial.replace(/[%_]/g, '$&')}%`;
  const db = getDb();
  return await db.getAllAsync<{ epaRegNo: string; name: string }>(
    'SELECT epaRegNo, name FROM csv_products WHERE epaRegNo LIKE ? LIMIT ?', [like, limit]
  );
}

/**
 * Count site matches in the curated CSV for a given partial query and mode.
 * Useful for rendering dynamic filter counts/badges without heavy network calls.
 */
export async function countCsvSiteMatches(
  partial: string,
  mode: 'name' | 'ingredient' | 'reg'
): Promise<{ total: number; mattress: number; room: number; home: number; crack: number }> {
  const like = `%${(partial || '').replace(/[%_]/g, '$&')}%`;
  const db = getDb();
  let field = 'name';
  if (mode === 'ingredient') field = 'ingredients';
  if (mode === 'reg') field = 'epaRegNo';
  const sql = `
    SELECT
      COUNT(1) as total,
      SUM(CASE WHEN sites LIKE '%MATTRESS%' THEN 1 ELSE 0 END) as mattress,
      SUM(CASE WHEN sites LIKE '%INDOOR%' THEN 1 ELSE 0 END) as room,
      SUM(CASE WHEN (sites LIKE '%INDOOR RESIDENTIAL%' OR sites LIKE '%RESIDENTIAL%') THEN 1 ELSE 0 END) as home,
      SUM(CASE WHEN (sites LIKE '%CRACK%' OR sites LIKE '%CREVICE%' OR sites LIKE '%SURFACE%' OR sites LIKE '%VOID%') THEN 1 ELSE 0 END) as crack
    FROM csv_products
    WHERE ${field} LIKE ? COLLATE NOCASE
  `;
  const row = await db.getFirstAsync<any>(sql, [like]);
  return {
    total: Number(row?.total ?? 0),
    mattress: Number(row?.mattress ?? 0),
    room: Number(row?.room ?? 0),
    home: Number(row?.home ?? 0),
    crack: Number(row?.crack ?? 0),
  };
}

/**
 * Count classification buckets from CSV for the given partial query.
 */
export async function countCsvClassificationMatches(
  partial: string,
  mode: 'name' | 'ingredient' | 'reg'
): Promise<{ pyrethroid: number; desiccant: number; igr: number; chlorfenapyr: number; total: number }> {
  const like = `%${(partial || '').replace(/[%_]/g, '$&')}%`;
  const db = getDb();
  let field = 'name';
  if (mode === 'ingredient') field = 'ingredients';
  if (mode === 'reg') field = 'epaRegNo';
  const sql = `
    SELECT
      COUNT(1) as total,
      SUM(CASE WHEN UPPER(classification) LIKE '%PYRETH%' THEN 1 ELSE 0 END) as pyrethroid,
      SUM(CASE WHEN UPPER(classification) LIKE '%DESICC%' OR UPPER(classification) LIKE '%DIATOMACEOUS%' THEN 1 ELSE 0 END) as desiccant,
      SUM(CASE WHEN UPPER(classification) LIKE '%IGR%' OR UPPER(classification) LIKE '%GROWTH%' THEN 1 ELSE 0 END) as igr,
      SUM(CASE WHEN UPPER(classification) LIKE '%CHLORFENAPYR%' OR UPPER(classification) LIKE '%PYRROLE%' THEN 1 ELSE 0 END) as chlorfenapyr
    FROM csv_products
    WHERE ${field} LIKE ? COLLATE NOCASE
  `;
  const row = await db.getFirstAsync<any>(sql, [like]);
  return {
    total: Number(row?.total ?? 0),
    pyrethroid: Number(row?.pyrethroid ?? 0),
    desiccant: Number(row?.desiccant ?? 0),
    igr: Number(row?.igr ?? 0),
    chlorfenapyr: Number(row?.chlorfenapyr ?? 0),
  };
}

/**
 * Get classification strings for a set of registration numbers as a map.
 */
export async function getCsvClassificationsFor(regNos: string[]): Promise<Record<string, string | null>> {
  if (!regNos || regNos.length === 0) return {};
  const db = getDb();
  const placeholders = regNos.map(() => '?').join(',');
  const sql = `SELECT epaRegNo, classification FROM csv_products WHERE epaRegNo IN (${placeholders})`;
  const rows = await db.getAllAsync<{ epaRegNo: string; classification: string | null }>(sql, regNos);
  const map: Record<string, string | null> = {};
  for (const r of rows || []) map[r.epaRegNo] = r.classification ?? null;
  return map;
}

export type Inspection = { id: string; occurredAt: number; room: string; score: number; notes?: string };
export async function addInspection(i: Inspection): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('INSERT OR REPLACE INTO inspections (id, occurredAt, room, score, notes) VALUES (?, ?, ?, ?, ?)', [i.id, i.occurredAt, i.room, i.score, i.notes ?? null]);
  });
}
export async function listInspections(): Promise<Inspection[]> {
  const db = getDb();
  return await db.getAllAsync<Inspection>('SELECT id, occurredAt, room, score, notes FROM inspections ORDER BY occurredAt DESC', []);
}

export async function deleteInspection(id: string): Promise<void> {
  if (!id) return;
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('DELETE FROM inspections WHERE id = ?', [id]);
  });
}

export type InterceptorLog = { id: string; occurredAt: number; location: string; count: number };
export async function addInterceptorLog(log: InterceptorLog): Promise<void> {
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('INSERT OR REPLACE INTO interceptor_logs (id, occurredAt, location, count) VALUES (?, ?, ?, ?)', [log.id, log.occurredAt, log.location, log.count]);
  });
}
export async function listInterceptorLogs(): Promise<InterceptorLog[]> {
  const db = getDb();
  return await db.getAllAsync<InterceptorLog>('SELECT id, occurredAt, location, count FROM interceptor_logs ORDER BY occurredAt DESC', []);
}

export async function deleteInterceptorLog(id: string): Promise<void> {
  if (!id) return;
  await withDbLock(async () => {
    const db = getDb();
    await db.runAsync('DELETE FROM interceptor_logs WHERE id = ?', [id]);
  });
}

export async function getMeta(key: string): Promise<string | undefined> {
  const db = getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', [key]);
  return row?.value;
}

export async function setMeta(key: string, value: string): Promise<void> {
  const db = getDb();
  await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [key, value]);
}
