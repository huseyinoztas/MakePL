import { calculatePalletTotals } from '../utils/calculations';

function CurrentPallet({ pallet, onRemoveProduct }) {
    const totals = calculatePalletTotals(pallet);

    return (
        <>
            <h3 className="section-title">Mevcut Palet Ürünleri</h3>
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ürün</th>
                            <th>Koli</th>
                            <th>Adet/Koli</th>
                            <th>Toplam Adet</th>
                            <th>Net (kg)</th>
                            <th>Brüt (kg)</th>
                            <th>İşlem</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pallet.products.map((product, index) => {
                            const productBoxWeight = product.boxes * 0.65;
                            const productGrossWithBox = product.totalGross + productBoxWeight;

                            return (
                                <tr key={index}>
                                    <td>{product.name}</td>
                                    <td>{product.boxes}</td>
                                    <td>{product.piecesPerBox}</td>
                                    <td>{product.totalPieces}</td>
                                    <td>{product.totalNet.toFixed(2)}</td>
                                    <td>{productGrossWithBox.toFixed(2)}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => onRemoveProduct(index)}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            </svg>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="summary-box">
                <div className="summary-grid">
                    <div className="summary-item">
                        <span className="summary-label">Toplam Koli:</span>
                        <span className="summary-value">{totals.totalBoxes}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Toplam Adet:</span>
                        <span className="summary-value">{totals.totalPieces}</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Net Ağırlık:</span>
                        <span className="summary-value">{totals.totalNet.toFixed(2)} kg</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Brüt Ağırlık:</span>
                        <span className="summary-value highlight">{totals.totalGross.toFixed(2)} kg</span>
                    </div>
                </div>
                <div className="calculation-note">
                    * Brüt = Net + Kutu Ağırlığı ({totals.totalBoxes} × 0.65 = {totals.totalBoxWeight.toFixed(2)} kg) + Palet (25 kg)
                </div>
            </div>
        </>
    );
}

export default CurrentPallet;
