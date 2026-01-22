import { calculatePalletTotals } from '../utils/calculations';
import { Fragment, useState } from 'react';

function CurrentPallet({ pallet, onRemoveProduct, onUpdateProduct }) {
    const totals = calculatePalletTotals(pallet);
    const [editingIndex, setEditingIndex] = useState(null);
    const [editData, setEditData] = useState({
        name: '',
        boxes: '',
        piecesPerBox: '',
        netWeightPerPieceGrams: '',
        grossWeightPerPieceGrams: '',
        batchNo: '',
        expDate: ''
    });

    const startEdit = (index, product) => {
        setEditingIndex(index);
        setEditData({
            name: product.name ?? '',
            boxes: product.boxes ?? '',
            piecesPerBox: product.piecesPerBox ?? '',
            netWeightPerPieceGrams: product.netWeightPerPieceGrams ?? '',
            grossWeightPerPieceGrams: product.grossWeightPerPieceGrams ?? '',
            batchNo: product.batchNo ?? '',
            expDate: product.expDate ?? ''
        });
    };

    const cancelEdit = () => {
        setEditingIndex(null);
    };

    const saveEdit = (index, product) => {
        onUpdateProduct(index, editData, product);
        setEditingIndex(null);
    };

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

                            const isEditing = editingIndex === index;

                            return (
                                <Fragment key={index}>
                                    <tr>
                                        <td>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={editData.name}
                                                    onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                                                />
                                            ) : (
                                                product.name
                                            )}
                                        </td>
                                        <td>
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={editData.boxes}
                                                    onChange={(e) => setEditData(prev => ({ ...prev, boxes: e.target.value }))}
                                                />
                                            ) : (
                                                product.boxes
                                            )}
                                        </td>
                                        <td>
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={editData.piecesPerBox}
                                                    onChange={(e) => setEditData(prev => ({ ...prev, piecesPerBox: e.target.value }))}
                                                />
                                            ) : (
                                                product.piecesPerBox
                                            )}
                                        </td>
                                        <td>{product.totalPieces}</td>
                                        <td>{product.totalNet.toFixed(2)}</td>
                                        <td>{productGrossWithBox.toFixed(2)}</td>
                                        <td>
                                            {isEditing ? (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button className="btn btn-success" onClick={() => saveEdit(index, product)}>
                                                        Kaydet
                                                    </button>
                                                    <button className="btn btn-primary" onClick={cancelEdit}>
                                                        İptal
                                                    </button>
                                                </div>
                                            ) : (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button className="btn btn-primary" onClick={() => startEdit(index, product)}>
                                                        Düzenle
                                                    </button>
                                                    <button className="btn btn-danger" onClick={() => onRemoveProduct(index)}>
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                        </svg>
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                    {isEditing && (
                                        <tr>
                                            <td colSpan={7}>
                                                <div className="form-grid" style={{ marginBottom: 0 }}>
                                                    <div className="form-group">
                                                        <label>Net (gram/adet)</label>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={editData.netWeightPerPieceGrams}
                                                            onChange={(e) => setEditData(prev => ({ ...prev, netWeightPerPieceGrams: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Brüt (gram/adet)</label>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={editData.grossWeightPerPieceGrams}
                                                            onChange={(e) => setEditData(prev => ({ ...prev, grossWeightPerPieceGrams: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Batch</label>
                                                        <input
                                                            type="text"
                                                            value={editData.batchNo}
                                                            onChange={(e) => setEditData(prev => ({ ...prev, batchNo: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>EXP</label>
                                                        <input
                                                            type="text"
                                                            value={editData.expDate}
                                                            onChange={(e) => setEditData(prev => ({ ...prev, expDate: e.target.value }))}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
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
