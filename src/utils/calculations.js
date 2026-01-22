// Calculation utilities
export const calculatePalletTotals = (pallet) => {
    const totalNet = pallet.products.reduce((sum, p) => sum + p.totalNet, 0);
    const totalProductGross = pallet.products.reduce((sum, p) => sum + p.totalGross, 0);
    const totalBoxWeight = pallet.products.reduce((sum, p) => sum + p.boxWeight, 0);
    const palletWeight = 25;
    const totalGross = totalProductGross + totalBoxWeight + palletWeight;
    const totalBoxes = pallet.products.reduce((sum, p) => sum + p.boxes, 0);
    const totalPieces = pallet.products.reduce((sum, p) => sum + p.totalPieces, 0);

    return { totalNet, totalGross, totalBoxes, totalPieces, totalBoxWeight, palletWeight };
};

export const calculateGrandTotals = (pallets) => {
    let totalNet = 0;
    let totalGross = 0;
    let totalBoxes = 0;
    let totalPieces = 0;
    let totalVolume = 0;

    pallets.forEach(pallet => {
        const totals = calculatePalletTotals(pallet);
        totalNet += totals.totalNet;
        totalGross += totals.totalGross;
        totalBoxes += totals.totalBoxes;
        totalPieces += totals.totalPieces;
        if (pallet.dimensions) {
            totalVolume += pallet.dimensions.volume;
        }
    });

    return { totalNet, totalGross, totalBoxes, totalPieces, totalVolume };
};

export const getAllBatchInfo = (pallets) => {
    const batchMap = new Map();

    pallets.forEach(pallet => {
        pallet.products.forEach(product => {
            if (product.batchNo) {
                const key = `${product.name}-${product.batchNo}`;
                if (!batchMap.has(key)) {
                    batchMap.set(key, {
                        name: product.name,
                        batchNo: product.batchNo,
                        expDate: product.expDate
                    });
                }
            }
        });
    });

    return Array.from(batchMap.values());
};
