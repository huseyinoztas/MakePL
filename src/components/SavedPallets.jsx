import { calculatePalletTotals } from '../utils/calculations';
import { Fragment, useState } from 'react';
import { findProductTemplate } from '../utils/productCatalog';
import { recalculateProduct } from '../utils/recalculateProduct';

function SavedPallets({
    pallets,
    onRemovePallet,
    onExportPDF,
    onExportExcel,
    onRemoveProduct,
    onUpdateProduct,
    onAddProduct,
    onUpdateDimensions,
    productCatalog
}) {
    const [editing, setEditing] = useState({ palletIndex: null, productIndex: null });
    const [editingDimensions, setEditingDimensions] = useState({ palletIndex: null });
    const [dimensionData, setDimensionData] = useState({ width: '', length: '', height: '' });
    const [editData, setEditData] = useState({
        name: '',
        boxes: '',
        piecesPerBox: '',
        netWeightPerPieceGrams: '',
        grossWeightPerPieceGrams: '',
        batchNo: '',
        expDate: ''
    });

    const [addingToPalletIndex, setAddingToPalletIndex] = useState(null);
    const [addData, setAddData] = useState({
        productName: '',
        boxes: '',
        piecesPerBox: '',
        netWeightPerPieceGrams: '',
        grossWeightPerPieceGrams: '',
        batchNo: '',
        expDate: ''
    });

    const startEdit = (palletIndex, productIndex, product) => {
        setEditing({ palletIndex, productIndex });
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
        setEditing({ palletIndex: null, productIndex: null });
    };

    const saveEdit = (palletIndex, productIndex, product) => {
        onUpdateProduct(palletIndex, productIndex, editData, product);
        setEditing({ palletIndex: null, productIndex: null });
    };

    const startAddProduct = (palletIndex) => {
        setAddingToPalletIndex(palletIndex);
        setAddData({
            productName: '',
            boxes: '',
            piecesPerBox: '',
            netWeightPerPieceGrams: '',
            grossWeightPerPieceGrams: '',
            batchNo: '',
            expDate: ''
        });
    };

    const cancelAddProduct = () => {
        setAddingToPalletIndex(null);
    };

    const startEditDimensions = (palletIndex, dimensions) => {
        setEditingDimensions({ palletIndex });
        setDimensionData({
            width: dimensions.width?.toString() || '',
            length: dimensions.length?.toString() || '',
            height: dimensions.height?.toString() || ''
        });
    };

    const cancelEditDimensions = () => {
        setEditingDimensions({ palletIndex: null });
    };

    const saveDimensions = (palletIndex) => {
        const width = parseFloat(dimensionData.width);
        const length = parseFloat(dimensionData.length);
        const height = parseFloat(dimensionData.height);

        if (!width || !length || !height || width <= 0 || length <= 0 || height <= 0) {
            alert('Lütfen geçerli ölçüler girin!');
            return;
        }

        const volume = (width * length * height) / 1000000;
        onUpdateDimensions(palletIndex, { width, length, height, volume });
        setEditingDimensions({ palletIndex: null });
    };

    const handleAddNameChange = (value) => {
        const tpl = findProductTemplate(productCatalog, value);
        setAddData(prev => {
            const next = { ...prev, productName: value };
            if (!tpl) {
                next.piecesPerBox = '';
                next.netWeightPerPieceGrams = '';
                next.grossWeightPerPieceGrams = '';
                next.batchNo = '';
                next.expDate = '';
                return next;
            }
            next.piecesPerBox = tpl.piecesPerBox?.toString?.() ?? (tpl.piecesPerBox ?? '');
            next.netWeightPerPieceGrams = tpl.netWeightPerPieceGrams?.toString?.() ?? (tpl.netWeightPerPieceGrams ?? '');
            next.grossWeightPerPieceGrams = tpl.grossWeightPerPieceGrams?.toString?.() ?? (tpl.grossWeightPerPieceGrams ?? '');
            next.batchNo = tpl.batchNo ?? '';
            next.expDate = tpl.expDate ?? '';
            return next;
        });
    };

    const saveAddProduct = (palletIndex) => {
        if (!addData.productName.trim()) {
            alert('Lütfen ürün adını girin!');
            return;
        }
        if (!addData.boxes || parseInt(addData.boxes) <= 0) {
            alert('Lütfen geçerli bir koli adedi girin!');
            return;
        }
        if (!addData.piecesPerBox || parseInt(addData.piecesPerBox) <= 0) {
            alert('Lütfen geçerli bir koli içi adet girin!');
            return;
        }
        if (!addData.netWeightPerPieceGrams || parseFloat(addData.netWeightPerPieceGrams) <= 0) {
            alert('Lütfen geçerli bir net ağırlık girin!');
            return;
        }
        if (!addData.grossWeightPerPieceGrams || parseFloat(addData.grossWeightPerPieceGrams) <= 0) {
            alert('Lütfen geçerli bir brüt ağırlık girin!');
            return;
        }

        const product = recalculateProduct({
            name: addData.productName.trim(),
            boxes: addData.boxes,
            piecesPerBox: addData.piecesPerBox,
            netWeightPerPieceGrams: addData.netWeightPerPieceGrams,
            grossWeightPerPieceGrams: addData.grossWeightPerPieceGrams,
            batchNo: addData.batchNo,
            expDate: addData.expDate
        });

        onAddProduct(palletIndex, product);
        setAddingToPalletIndex(null);
    };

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
                                {editingDimensions.palletIndex === palletIndex ? (
                                    <div style={{ marginTop: '8px', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <label style={{ fontSize: '0.85em' }}>En:</label>
                                            <input
                                                type="number"
                                                value={dimensionData.width}
                                                onChange={(e) => setDimensionData(prev => ({ ...prev, width: e.target.value }))}
                                                style={{ width: '70px', padding: '4px 8px', fontSize: '0.9em' }}
                                                placeholder="En"
                                            />
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <label style={{ fontSize: '0.85em' }}>Boy:</label>
                                            <input
                                                type="number"
                                                value={dimensionData.length}
                                                onChange={(e) => setDimensionData(prev => ({ ...prev, length: e.target.value }))}
                                                style={{ width: '70px', padding: '4px 8px', fontSize: '0.9em' }}
                                                placeholder="Boy"
                                            />
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <label style={{ fontSize: '0.85em' }}>Yükseklik:</label>
                                            <input
                                                type="number"
                                                value={dimensionData.height}
                                                onChange={(e) => setDimensionData(prev => ({ ...prev, height: e.target.value }))}
                                                style={{ width: '70px', padding: '4px 8px', fontSize: '0.9em' }}
                                                placeholder="Yükseklik"
                                            />
                                        </div>
                                        <button
                                            className="btn btn-success"
                                            onClick={() => saveDimensions(palletIndex)}
                                            style={{ padding: '4px 12px', fontSize: '0.85em' }}
                                        >
                                            Kaydet
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={cancelEditDimensions}
                                            style={{ padding: '4px 12px', fontSize: '0.85em' }}
                                        >
                                            İptal
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{ fontSize: '0.9em', color: '#666', marginTop: '4px', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span>{dims.width}x{dims.length}x{dims.height} cm ({dims.volume.toFixed(3)} m³)</span>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => startEditDimensions(palletIndex, dims)}
                                            style={{ padding: '2px 8px', fontSize: '0.75em', marginLeft: '8px' }}
                                        >
                                            Düzenle
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button
                                    className="btn btn-success"
                                    onClick={() => (addingToPalletIndex === palletIndex ? cancelAddProduct() : startAddProduct(palletIndex))}
                                >
                                    {addingToPalletIndex === palletIndex ? 'Ürün Ekleme Kapat' : 'Ürün Ekle'}
                                </button>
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
                        </div>

                        {addingToPalletIndex === palletIndex && (
                            <div style={{ background: 'white', border: '1px solid var(--gray-300)', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1rem' }}>
                                <div className="form-grid" style={{ marginBottom: '1rem' }}>
                                    <div className="form-group">
                                        <label>Ürün Adı</label>
                                        <input
                                            type="text"
                                            list={`product-suggestions-saved-${palletIndex}`}
                                            value={addData.productName}
                                            onChange={(e) => handleAddNameChange(e.target.value)}
                                            placeholder="Ürün adı"
                                        />
                                        <datalist id={`product-suggestions-saved-${palletIndex}`}>
                                            {Object.values(productCatalog || {})
                                                .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
                                                .map((p) => (
                                                    <option key={`${palletIndex}-${p.displayName}`} value={p.displayName} />
                                                ))}
                                        </datalist>
                                    </div>
                                    <div className="form-group">
                                        <label>Koli Adedi</label>
                                        <input
                                            type="number"
                                            value={addData.boxes}
                                            onChange={(e) => setAddData(prev => ({ ...prev, boxes: e.target.value }))}
                                            placeholder="Koli sayısı"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Koli İçi Adet</label>
                                        <input
                                            type="number"
                                            value={addData.piecesPerBox}
                                            onChange={(e) => setAddData(prev => ({ ...prev, piecesPerBox: e.target.value }))}
                                            placeholder="Her kolide kaç adet"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Net (gram/adet)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={addData.netWeightPerPieceGrams}
                                            onChange={(e) => setAddData(prev => ({ ...prev, netWeightPerPieceGrams: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Brüt (gram/adet)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={addData.grossWeightPerPieceGrams}
                                            onChange={(e) => setAddData(prev => ({ ...prev, grossWeightPerPieceGrams: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Batch</label>
                                        <input
                                            type="text"
                                            value={addData.batchNo}
                                            onChange={(e) => setAddData(prev => ({ ...prev, batchNo: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>EXP</label>
                                        <input
                                            type="text"
                                            value={addData.expDate}
                                            onChange={(e) => setAddData(prev => ({ ...prev, expDate: e.target.value }))}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button className="btn btn-success" onClick={() => saveAddProduct(palletIndex)}>
                                        Ürünü Palete Ekle
                                    </button>
                                    <button className="btn btn-primary" onClick={cancelAddProduct}>
                                        İptal
                                    </button>
                                </div>
                            </div>
                        )}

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
                                    {pallet.products.map((product, productIndex) => {
                                        const isEditing =
                                            editing.palletIndex === palletIndex && editing.productIndex === productIndex;
                                        const productBoxWeight = product.boxes * 0.65;
                                        const productGrossWithBox = product.totalGross + productBoxWeight;

                                        return (
                                            <Fragment key={productIndex}>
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
                                                                <button className="btn btn-success" onClick={() => saveEdit(palletIndex, productIndex, product)}>
                                                                    Kaydet
                                                                </button>
                                                                <button className="btn btn-primary" onClick={cancelEdit}>
                                                                    İptal
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                <button className="btn btn-primary" onClick={() => startEdit(palletIndex, productIndex, product)}>
                                                                    Düzenle
                                                                </button>
                                                                <button
                                                                    className="btn btn-danger"
                                                                    onClick={() => {
                                                                        if (window.confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
                                                                            onRemoveProduct(palletIndex, productIndex);
                                                                        }
                                                                    }}
                                                                >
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
