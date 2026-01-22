import { calculatePalletTotals } from '../utils/calculations';

function SavedPallets({ pallets, onRemovePallet, onExportPDF, onExportExcel }) {
    return (
        <div className="card">
            <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Kaydedilen Paletler ({pallets.length})</span>
                <div id="exportButtons" style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary" onClick={onExportPDF}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        Yazdır
                    </button>
                    <button className="btn btn-success" onClick={onExportExcel}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        Excel İndir
                    </button>
                </div>
            </div>

            {pallets.map((pallet, palletIndex) => {
                const totals = calculatePalletTotals(pallet);
                const dims = pallet.dimensions || { width: 0, length: 0, height: 0, volume: 0 };

                return (
                    <div key={palletIndex} className="pallet-card">
                        <div className="pallet-header">
                            <div>
                                <h3 className="pallet-title">Palet {pallet.palletNo}</h3>
                                <div style={{ fontSize: '0.9em', color: '#666', marginTop: '4px' }}>
                                    {dims.width}x{dims.length}x{dims.height} cm ({dims.volume.toFixed(3)} m³)
                                </div>
                            </div>
                            <button
                                className="btn btn-danger"
                                onClick={() => {
                                    if (window.confirm(`Palet ${pallet.palletNo}'i silmek istediğinizden emin misiniz?`)) {
                                        onRemovePallet(palletIndex);
                                    }
                                }}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                                Sil
                            </button>
                        </div>

                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Ürün</th>
                                        <th>Koli</th>
                                        <th>Adet/Koli</th>
                                        <th>Toplam Adet</th>
                                        <th>Net (kg)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pallet.products.map((product, productIndex) => (
                                        <tr key={productIndex}>
                                            <td>{product.name}</td>
                                            <td>{product.boxes}</td>
                                            <td>{product.piecesPerBox}</td>
                                            <td>{product.totalPieces}</td>
                                            <td>{product.totalNet.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="pallet-summary">
                            <div className="pallet-summary-grid">
                                <div className="pallet-summary-item">
                                    <span className="pallet-summary-label">Koli:</span>
                                    <span className="pallet-summary-value">{totals.totalBoxes}</span>
                                </div>
                                <div className="pallet-summary-item">
                                    <span className="pallet-summary-label">Adet:</span>
                                    <span className="pallet-summary-value">{totals.totalPieces}</span>
                                </div>
                                <div className="pallet-summary-item">
                                    <span className="pallet-summary-label">Net:</span>
                                    <span className="pallet-summary-value">{totals.totalNet.toFixed(2)} kg</span>
                                </div>
                                <div className="pallet-summary-item">
                                    <span className="pallet-summary-label">Brüt:</span>
                                    <span className="pallet-summary-value" style={{ color: 'var(--success)' }}>
                                        {totals.totalGross.toFixed(2)} kg
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default SavedPallets;
