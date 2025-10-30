import { Product } from '../types/ppls';

/**
 * Evaluate whether a product is allowed for a given use scenario. This function
 * encapsulates the application's rule engine. It returns whether the product
 * should be allowed, an array of reasons explaining the decision, and any
 * warnings to present to the user.
 */
interface RuleResult {
  allowed: boolean;
  reasons: string[];
  warnings: string[];
}

interface RuleContext {
  site?: string;
  previousActiveIngredients?: string[];
  environment?: { infants?: boolean; pets?: boolean; asthma?: boolean };
  csvClassification?: string;
  productCompany?: string;
  isAerosol?: boolean;
}

export function evaluateRules(product: Product, context: RuleContext): RuleResult {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let allowed = true;
  // 1. Block restricted-use products for consumers
  if (product.rupYn && product.rupYn.toUpperCase() === 'Y') {
    allowed = false;
    reasons.push('Restricted-use pesticides are not allowed for consumer use');
  }
  // 2. Require site match
  if (context.site) {
    const siteMatch = product.sites?.some((s) => s.includes(context.site!.toUpperCase()));
    if (!siteMatch) {
      allowed = false;
      reasons.push(`Label does not permit use on ${context.site}`);
    }
  }
  // 3. Warn about consecutive pyrethroids
  const currentActives = product.activeIngredients?.map((ai) => ai.activeIng.toLowerCase()) ?? [];
  if (context.previousActiveIngredients) {
    const usedPyrethroidBefore = context.previousActiveIngredients.some((ing) => ing.includes('pyreth'));
    const isPyrethroid = currentActives.some((ing) => ing.includes('pyreth'));
    if (usedPyrethroidBefore && isPyrethroid) {
      warnings.push('Consecutive pyrethroid products detected. Consider rotating with desiccants, chlorfenapyr or IGRs.');
    }
  }
  // 4. Environment safety filters
  if (context.environment) {
    const cls = (context.csvClassification || '').toUpperCase();
    const isPyrethroid = cls.includes('PYRETHROID') || currentActives.some((ing) => /pyreth/i.test(ing));
    const isOrganophosphate = cls.includes('ORGANOPHOSPHATE') || currentActives.some((ing) => /dichlorvos|malathion|parathion|chlorpyrifos/i.test(ing));
    const isCarbamate = cls.includes('CARBAMATE') || currentActives.some((ing) => /carbaryl|propoxur|bendiocarb/i.test(ing));
    const isDesiccant = /DESICCANT|DIATOMACEOUS/i.test(cls) || currentActives.some((ing) => /diatomaceous|silicon dioxide|silica/i.test(ing));
    const aerosol = !!context.isAerosol;

    if (context.environment.infants) {
      if (isPyrethroid || isOrganophosphate || isCarbamate || aerosol) {
        allowed = false;
        reasons.push('Not recommended around infants: avoid pyrethroids, organophosphates, carbamates, and aerosols');
      }
    }
    if (context.environment.pets) {
      if (isOrganophosphate || aerosol || isPyrethroid) {
        allowed = false;
        reasons.push('Not recommended around pets: avoid pyrethroids, organophosphates and aerosols');
      }
    }
    if (context.environment.asthma) {
      if (aerosol || isOrganophosphate || isPyrethroid || isCarbamate|| isPyrethroid ) {
        allowed = false;
        reasons.push('Not recommended for asthma/respiratory: avoid aerosols, pyrethroids, organophosphates, and carbamates');
      }
      if (isDesiccant) {
        warnings.push('Desiccant/fine dust may irritate respiratory conditions; prefer low-dust liquids/gels.');
      }
    }
  }
  return { allowed, reasons, warnings };
}

// ---------------- Finder classification (Hard Block / Caution / Allowed) ----------------

type FinderClass = 'HARD_BLOCK' | 'CAUTION' | 'ALLOWED';

export interface FinderConditions {
  // Who is present (during application/reentry period)
  childrenInfants?: boolean;
  olderAdults?: boolean;
  asthmaCopd?: boolean;
  pets?: boolean;
  cats?: boolean;
  // Can everyone fully vacate for fogger interval?
  canFullyVacateFogger?: boolean;
  // Can everyone stay out until treated surfaces are completely dry?
  canStayOutUntilDry?: boolean;
  // Are these surfaces targeted?
  treatChildContactSurfaces?: boolean; // mattresses/sofas/nurseries/child-contact areas
  treatClosetsWardrobesBins?: boolean;
  // Is target an enclosed unoccupied space?
  isEnclosedUnoccupied?: boolean;
  // Can you ventilate exactly as directed and meet reentry timing?
  canVentilateAndMeetReentry?: boolean;
}

function normUpper(list: string[] | undefined): string[] {
  return (list || []).map((s) => (s || '').toUpperCase());
}

// Minimal, pragmatic site-name synonyms used in EPA data.
const SITE_SYNONYMS: Record<string, (string | RegExp)[]> = {
  'MATTRESS': ['MATTRESS'],
  'HUMAN BEDDING': ['BEDDING (HUMAN)', /HUMAN.*BEDDING/, /BEDDING.*HUMAN/],
  'FURNITURE (UPHOLSTERED)': ['FURNITURE (UPHOLSTERY)', /UPHOLSTER/],
  'INDOOR': ['INTERIOR', 'ROOM', 'DOMESTIC DWELLINGS', 'APARTMENTS', 'HOTELS', 'MOTELS', 'HOUSEHOLD', 'RESIDENTIAL'],
  'DOMESTIC DWELLINGS': ['RESIDENTIAL', 'HOUSEHOLD', 'HOMES', 'HOUSES', 'APARTMENTS'],
  'FOGGER': ['TOTAL RELEASE', 'TRF'],
  'TOTAL RELEASE': ['FOGGER', 'TRF'],
};

function siteMatches(site: string, token: string): boolean {
  const up = site.toUpperCase();
  if (up.includes(token)) return true;
  const alts = SITE_SYNONYMS[token];
  if (!alts) return false;
  for (const a of alts) {
    if (typeof a === 'string') {
      if (up.includes(a)) return true;
    } else {
      if (a.test(up)) return true;
    }
  }
  return false;
}

function hasSite(product: Product, token: string): boolean {
  const sites = normUpper(product.sites);
  return (product.sites || []).some((s) => siteMatches(s || '', token));
}

function nameHas(product: Product, re: RegExp): boolean {
  return re.test(product.productName || '');
}

function hasActive(product: Product, re: RegExp): boolean {
  return (product.activeIngredients || []).some((ai) => re.test(ai.activeIng || ''));
}

function isFogger(product: Product): boolean {
  return (
    nameHas(product, /FOGGER|TOTAL\s*-?RELEASE|TRF/i) ||
    hasSite(product, 'FOGGER') ||
    hasSite(product, 'TOTAL RELEASE')
  );
}

function isAerosol(product: Product): boolean {
  const forms = normUpper(product.formulations);
  const types = normUpper(product.types);
  return (
    forms.some((f) => /AEROSOL|PRESSURIZED|PRESSURISED|PRESSURIZED LIQUID/.test(f)) ||
    types.some((t) => /AEROSOL/.test(t)) ||
    nameHas(product, /AEROSOL/i)
  );
}

function isPestStrip(product: Product): boolean {
  return (
    nameHas(product, /STRIP/i) ||
    hasActive(product, /DICHLORVOS|\bDDVP\b/i)
  );
}

function allowsChildContactSurfaces(product: Product): boolean {
  // Child-contact surfaces include mattresses, bedding, and upholstered furniture
  // where children may have prolonged skin contact
  return (
    hasSite(product, 'MATTRESS') ||
    hasSite(product, 'HUMAN BEDDING') ||
    hasSite(product, 'FURNITURE (UPHOLSTERED)')
  );
}

function isPermethrin(product: Product): boolean {
  return hasActive(product, /PERMETHRIN/i);
}

function hasPBO(product: Product): boolean {
  return hasActive(product, /PIPERONYL\s+BUTOXIDE|\bPBO\b/i);
}

export interface FinderResult {
  classification: FinderClass;
  reasons: string[];
}

export function evaluateFinder(product: Product, c: FinderConditions): FinderResult {
  const reasons: string[] = [];
  let cls: FinderClass = 'ALLOWED';

  // Pre-check: everyone removed until dry/reentry
  if (c.childrenInfants || c.olderAdults || c.pets || c.asthmaCopd) {
    if (c.canStayOutUntilDry === false) {
      cls = 'HARD_BLOCK';
      reasons.push('All people and pets must be kept out until completely dry or reentry time');
    }
  }

  // Fogger hard block if cannot fully vacate
  if (isFogger(product)) {
    if (c.canFullyVacateFogger === false) {
      cls = 'HARD_BLOCK';
      reasons.push('Foggers require full vacancy for the entire label interval');
    }
    if (c.canVentilateAndMeetReentry === false) {
      cls = 'HARD_BLOCK';
      reasons.push('Foggers require ventilation and waiting full reentry time');
    }
  }

  // Pest strips only in enclosed, unoccupied spaces
  if (isPestStrip(product)) {
    if (c.treatClosetsWardrobesBins) {
      if (!c.isEnclosedUnoccupied) {
        cls = 'HARD_BLOCK';
        reasons.push('Pest strips allowed only in enclosed, unoccupied spaces for full label interval');
      }
    } else {
      // Pest strips in occupied areas are not allowed
      cls = 'HARD_BLOCK';
      reasons.push('Pest strips are not for occupied living areas');
    }
  }

  // Child-contact surfaces (mattresses/sofas/nurseries/upholstered furniture)
  if (c.treatChildContactSurfaces) {
    if (!allowsChildContactSurfaces(product)) {
      cls = 'HARD_BLOCK';
      reasons.push('Label does not explicitly allow mattresses, bedding, or upholstered furniture where children may have skin contact');
    }
    // Extra precaution: when infants/children are present, avoid spraying mattresses or child-occupied areas
    if (c.childrenInfants) {
      cls = 'HARD_BLOCK';
      reasons.push('Avoid spraying mattresses or child-occupied areas when children/infants are present');
    }
  }

  // Asthma/COPD: avoid foggers and aerosols; require vacancy/reentry windows
  if (c.asthmaCopd) {
    if (isFogger(product)) {
      cls = 'HARD_BLOCK';
      reasons.push('Avoid foggers for asthma/COPD');
    } else if (isAerosol(product)) {
      // Not outright illegal if removed until dry & reentry, but use caution
      if (cls !== 'HARD_BLOCK') cls = 'CAUTION';
      reasons.push('Aerosols can aggravate respiratory symptoms; ensure vacancy and full reentry time');
    }
    if (hasPBO(product)) {
      // Pyrethrins with PBO synergist: escalate
      cls = 'HARD_BLOCK';
      reasons.push('Products with PBO synergist are not recommended for asthma/COPD');
    }
  }

  // Older adults: ensure vacancy & reentry
  if (c.olderAdults) {
    if (c.canVentilateAndMeetReentry === false) {
      cls = 'HARD_BLOCK';
      reasons.push('Older adults must be out for application and reentry period');
    } else if (isAerosol(product) && cls !== 'HARD_BLOCK') {
      cls = 'CAUTION';
      reasons.push('Use caution with aerosols; ensure reentry timing is met');
    }
    if (isPestStrip(product) && c.treatClosetsWardrobesBins && !c.isEnclosedUnoccupied) {
      cls = 'HARD_BLOCK';
      reasons.push('Do not use pest strips where sick or aged are present for extended periods');
    }
  }

  // Pets/cats: avoid scenarios exposing cats to permethrin products or wet residues
  if (c.cats && isPermethrin(product)) {
    cls = 'HARD_BLOCK';
    reasons.push('Avoid cat exposure to permethrin products and wet residues');
  }
  if (c.pets && isAerosol(product) && c.canStayOutUntilDry === false) {
    cls = 'HARD_BLOCK';
    reasons.push('Keep pets out until completely dry');
  }
  if (c.pets && isPestStrip(product) && (!c.treatClosetsWardrobesBins || !c.isEnclosedUnoccupied)) {
    cls = 'HARD_BLOCK';
    reasons.push('Pest strips are not for rooms where pets will be present for extended periods');
  }

  // Ventilation/reentry needed for most indoor sprays/aerosols
  if (!isFogger(product) && (isAerosol(product) || hasSite(product, 'INDOOR') || hasSite(product, 'DOMESTIC DWELLINGS'))) {
    if (c.canVentilateAndMeetReentry === false) {
      cls = 'HARD_BLOCK';
      reasons.push('Must ventilate exactly as directed and wait reentry time before returning');
    } else if ((c.childrenInfants || c.pets || c.olderAdults) && cls !== 'HARD_BLOCK') {
      // If vulnerable groups, elevate to caution unless all conditions clearly met
      cls = 'CAUTION';
      reasons.push('Ensure removal during application and reentry timing for vulnerable groups');
    }
  }

  return { classification: cls, reasons };
}
