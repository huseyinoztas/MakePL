export function recalculateProduct(input) {
  const name = (input?.name || '').trim();

  const boxes = Number(input?.boxes || 0);
  const piecesPerBox = Number(input?.piecesPerBox || 0);
  const netWeightPerPieceGrams = Number(input?.netWeightPerPieceGrams || 0);
  const grossWeightPerPieceGrams = Number(input?.grossWeightPerPieceGrams || 0);

  const safeBoxes = Number.isFinite(boxes) ? boxes : 0;
  const safePiecesPerBox = Number.isFinite(piecesPerBox) ? piecesPerBox : 0;
  const safeNetG = Number.isFinite(netWeightPerPieceGrams) ? netWeightPerPieceGrams : 0;
  const safeGrossG = Number.isFinite(grossWeightPerPieceGrams) ? grossWeightPerPieceGrams : 0;

  const totalPieces = safeBoxes * safePiecesPerBox;
  const totalNetKg = (totalPieces * safeNetG) / 1000;
  const totalGrossKg = (totalPieces * safeGrossG) / 1000;

  return {
    name,
    boxes: safeBoxes,
    piecesPerBox: safePiecesPerBox,
    netWeightPerBox: safeBoxes > 0 ? totalNetKg / safeBoxes : 0,
    grossWeightPerBox: safeBoxes > 0 ? totalGrossKg / safeBoxes : 0,
    netWeightPerPieceGrams: safeNetG,
    grossWeightPerPieceGrams: safeGrossG,
    batchNo: (input?.batchNo || '').trim(),
    expDate: (input?.expDate || '').trim(),
    totalPieces,
    totalNet: totalNetKg,
    totalGross: totalGrossKg,
    boxWeight: safeBoxes * 0.65
  };
}


