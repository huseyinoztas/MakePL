import { calculateGrandTotals } from '../utils/calculations';

function GrandTotals({ pallets }) {
    const grandTotals = calculateGrandTotals(pallets);

    return (
        <div className="card">
            <h2 className="card-title">Genel Toplam</h2>
            <div className="grand-summary">
                <div className="grand-summary-grid">
                    <div className="summary-card">
                        <div className="summary-card-label">Toplam Palet</div>
                        <div className="summary-card-value">{pallets.length}</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-card-label">Toplam Koli</div>
                        <div className="summary-card-value">{grandTotals.totalBoxes}</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-card-label">Toplam Adet</div>
                        <div className="summary-card-value">{grandTotals.totalPieces}</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-card-label">Toplam Net (kg)</div>
                        <div className="summary-card-value">{grandTotals.totalNet.toFixed(2)}</div>
                    </div>
                    <div className="summary-card highlight">
                        <div className="summary-card-label">Toplam Brüt (kg)</div>
                        <div className="summary-card-value">{grandTotals.totalGross.toFixed(2)}</div>
                    </div>
                    <div className="summary-card">
                        <div className="summary-card-label">Toplam Hacim (m³)</div>
                        <div className="summary-card-value">{grandTotals.totalVolume.toFixed(3)}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GrandTotals;
