const STORAGE_KEY = 'productCatalog_v1';

function normalizeName(name) {
  return (name || '').trim().toLocaleLowerCase('tr-TR');
}

export function loadProductCatalog() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

export function saveProductCatalog(catalog) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog || {}));
  } catch {
    // ignore quota / serialization errors
  }
}

export function findProductTemplate(catalog, productName) {
  const key = normalizeName(productName);
  if (!key) return null;
  const direct = catalog?.[key] || null;
  if (direct) return direct;

  // Fallback: match by stored displayName (helps if catalog keys or input differ in spacing/case)
  const values = Object.values(catalog || {});
  const found = values.find(v => normalizeName(v?.displayName) === key);
  return found || null;
}

export function upsertProductTemplate(catalog, product) {
  const key = normalizeName(product?.name);
  if (!key) return catalog || {};

  const next = { ...(catalog || {}) };
  next[key] = {
    displayName: product.name?.trim() || key,
    piecesPerBox: product.piecesPerBox,
    netWeightPerPieceGrams: product.netWeightPerPieceGrams,
    grossWeightPerPieceGrams: product.grossWeightPerPieceGrams,
    batchNo: product.batchNo || '',
    expDate: product.expDate || '',
    updatedAt: Date.now()
  };
  return next;
}


