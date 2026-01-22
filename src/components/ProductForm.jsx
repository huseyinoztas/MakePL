import { useMemo, useState } from 'react';
import { findProductTemplate } from '../utils/productCatalog';

function ProductForm({ onAddProduct, onSavePallet, currentPallet, productCatalog }) {
    const [formData, setFormData] = useState({
        productName: '',
        boxes: '',
        piecesPerBox: '',
        netWeightPerBox: '',
        grossWeightPerBox: '',
        batchNo: '',
        expDate: ''
    });

    const [dimensions, setDimensions] = useState({
        width: '80',
        length: '120',
        height: ''
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const productSuggestions = useMemo(() => {
        const values = Object.values(productCatalog || {});
        values.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        return values;
    }, [productCatalog]);

    const handleProductNameChange = (value) => {
        const tpl = findProductTemplate(productCatalog, value);

        setFormData(prev => {
            const next = { ...prev, productName: value };

            // If no match, clear dependent fields so we never keep stale values
            if (!tpl) {
                next.piecesPerBox = '';
                next.netWeightPerBox = '';
                next.grossWeightPerBox = '';
                next.batchNo = '';
                next.expDate = '';
                return next;
            }

            next.piecesPerBox = tpl.piecesPerBox?.toString?.() ?? (tpl.piecesPerBox ?? '');
            next.netWeightPerBox = tpl.netWeightPerPieceGrams?.toString?.() ?? (tpl.netWeightPerPieceGrams ?? '');
            next.grossWeightPerBox = tpl.grossWeightPerPieceGrams?.toString?.() ?? (tpl.grossWeightPerPieceGrams ?? '');
            next.batchNo = tpl.batchNo ?? '';
            next.expDate = tpl.expDate ?? '';
            return next;
        });
    };

    const handleDimensionChange = (field, value) => {
        setDimensions(prev => ({ ...prev, [field]: value }));
    };

    const handleAddProduct = () => {
        if (!formData.productName.trim()) {
            alert('Lütfen ürün adını girin!');
            return;
        }

        if (!formData.boxes || parseInt(formData.boxes) <= 0) {
            alert('Lütfen geçerli bir koli adedi girin!');
            return;
        }

        if (!formData.piecesPerBox || parseInt(formData.piecesPerBox) <= 0) {
            alert('Lütfen geçerli bir koli içi adet girin!');
            return;
        }

        if (!formData.netWeightPerBox || parseFloat(formData.netWeightPerBox) <= 0) {
            alert('Lütfen geçerli bir net ağırlık girin!');
            return;
        }

        if (!formData.grossWeightPerBox || parseFloat(formData.grossWeightPerBox) <= 0) {
            alert('Lütfen geçerli bir brüt ağırlık girin!');
            return;
        }

        const boxes = parseInt(formData.boxes);
        const piecesPerBox = parseInt(formData.piecesPerBox);
        const netPerPieceGrams = parseFloat(formData.netWeightPerBox);
        const grossPerPieceGrams = parseFloat(formData.grossWeightPerBox);

        const totalPieces = boxes * piecesPerBox;
        const totalNetKg = (totalPieces * netPerPieceGrams) / 1000;
        const totalGrossKg = (totalPieces * grossPerPieceGrams) / 1000;

        const product = {
            name: formData.productName.trim(),
            boxes: boxes,
            piecesPerBox: piecesPerBox,
            netWeightPerBox: totalNetKg / boxes,
            grossWeightPerBox: totalGrossKg / boxes,
            netWeightPerPieceGrams: netPerPieceGrams,
            grossWeightPerPieceGrams: grossPerPieceGrams,
            batchNo: formData.batchNo.trim(),
            expDate: formData.expDate.trim(),
            totalPieces: totalPieces,
            totalNet: totalNetKg,
            totalGross: totalGrossKg,
            boxWeight: boxes * 0.65
        };

        onAddProduct(product);

        setFormData({
            productName: '',
            boxes: '',
            piecesPerBox: '',
            netWeightPerBox: '',
            grossWeightPerBox: '',
            batchNo: '',
            expDate: ''
        });
    };

    const handleSavePallet = () => {
        if (currentPallet.products.length === 0) {
            alert('Palete en az bir ürün ekleyin!');
            return;
        }

        if (!dimensions.width || !dimensions.length || !dimensions.height) {
            alert('Lütfen palet ölçülerini eksiksiz girin!');
            return;
        }

        const width = parseFloat(dimensions.width);
        const length = parseFloat(dimensions.length);
        const height = parseFloat(dimensions.height);
        const volume = (width * length * height) / 1000000;

        onSavePallet({ width, length, height, volume });

        setDimensions({
            width: '100',
            length: '120',
            height: ''
        });
    };

    return (
        <>
            <div className="form-grid">
                <div className="form-group">
                    <label>Ürün Adı</label>
                    <input
                        type="text"
                        list="product-suggestions"
                        value={formData.productName}
                        onChange={(e) => handleProductNameChange(e.target.value)}
                        placeholder="Ürün adı"
                    />
                    <datalist id="product-suggestions">
                        {productSuggestions.map((p) => (
                            <option key={p.displayName} value={p.displayName} />
                        ))}
                    </datalist>
                </div>
                <div className="form-group">
                    <label>Koli Adedi</label>
                    <input
                        type="number"
                        value={formData.boxes}
                        onChange={(e) => handleChange('boxes', e.target.value)}
                        placeholder="Koli sayısı"
                    />
                </div>
                <div className="form-group">
                    <label>Koli İçi Adet</label>
                    <input
                        type="number"
                        value={formData.piecesPerBox}
                        onChange={(e) => handleChange('piecesPerBox', e.target.value)}
                        placeholder="Her kolide kaç adet"
                    />
                </div>
                <div className="form-group">
                    <label>Net Ağırlık (gram/adet)</label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.netWeightPerBox}
                        onChange={(e) => handleChange('netWeightPerBox', e.target.value)}
                        placeholder="Adet başına net gram"
                    />
                </div>
                <div className="form-group">
                    <label>Brüt Ağırlık (gram/adet)</label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.grossWeightPerBox}
                        onChange={(e) => handleChange('grossWeightPerBox', e.target.value)}
                        placeholder="Adet başına brüt gram"
                    />
                </div>
                <div className="form-group">
                    <label>Batch No (Opsiyonel)</label>
                    <input
                        type="text"
                        value={formData.batchNo}
                        onChange={(e) => handleChange('batchNo', e.target.value)}
                        placeholder="Parti numarası"
                    />
                </div>
                <div className="form-group">
                    <label>Son Kullanma Tarihi (Opsiyonel)</label>
                    <input
                        type="text"
                        value={formData.expDate}
                        onChange={(e) => handleChange('expDate', e.target.value)}
                        placeholder="Örn: 12/2025"
                    />
                </div>
            </div>

            <button className="btn btn-primary" onClick={handleAddProduct}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Ürün Ekle
            </button>

            {currentPallet.products.length > 0 && (
                <>
                    <h3 className="section-title" style={{ marginTop: '20px' }}>Palet Ölçüleri (cm)</h3>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>En (Width)</label>
                            <input
                                type="number"
                                value={dimensions.width}
                                onChange={(e) => handleDimensionChange('width', e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Boy (Length)</label>
                            <input
                                type="number"
                                value={dimensions.length}
                                onChange={(e) => handleDimensionChange('length', e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Yükseklik (Height)</label>
                            <input
                                type="number"
                                value={dimensions.height}
                                onChange={(e) => handleDimensionChange('height', e.target.value)}
                                placeholder="Örn: 150"
                            />
                        </div>
                    </div>

                    <button className="btn btn-success" onClick={handleSavePallet}>
                        Paleti Kaydet ve Yeni Palet Başlat
                    </button>
                </>
            )}
        </>
    );
}

export default ProductForm;
