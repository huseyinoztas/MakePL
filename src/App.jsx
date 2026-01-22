import { useState } from 'react';
import Header from './components/Header';
import ProductForm from './components/ProductForm';
import CurrentPallet from './components/CurrentPallet';
import SavedPallets from './components/SavedPallets';
import GrandTotals from './components/GrandTotals';
import { exportToPrint, exportToExcel } from './utils/exports';
import { loadProductCatalog, saveProductCatalog, upsertProductTemplate } from './utils/productCatalog';
import './App.css';

function App() {
    const [invoiceInfo, setInvoiceInfo] = useState({
        consignee: '',
        invoiceNo: '',
        date: new Date().toISOString().split('T')[0]
    });

    const [currentPallet, setCurrentPallet] = useState({
        palletNo: 1,
        products: [],
        dimensions: null
    });

    const [pallets, setPallets] = useState([]);
    const [productCatalog, setProductCatalog] = useState(() => loadProductCatalog());

    const handleInvoiceInfoChange = (field, value) => {
        setInvoiceInfo(prev => ({ ...prev, [field]: value }));
    };

    const addProductToPallet = (product) => {
        setCurrentPallet(prev => ({
            ...prev,
            products: [...prev.products, product]
        }));

        setProductCatalog(prev => {
            const next = upsertProductTemplate(prev, product);
            saveProductCatalog(next);
            return next;
        });
    };

    const removeProductFromPallet = (index) => {
        setCurrentPallet(prev => ({
            ...prev,
            products: prev.products.filter((_, i) => i !== index)
        }));
    };

    const savePallet = (dimensions) => {
        const palletToSave = {
            ...currentPallet,
            dimensions
        };

        setPallets(prev => [...prev, palletToSave]);
        setCurrentPallet({
            palletNo: currentPallet.palletNo + 1,
            products: [],
            dimensions: null
        });
    };

    const removePallet = (index) => {
        setPallets(prev => prev.filter((_, i) => i !== index));
    };

    const handleExportPDF = () => {
        exportToPrint(pallets, invoiceInfo);
    };

    const handleExportExcel = () => {
        exportToExcel(pallets, invoiceInfo);
    };

    return (
        <div className="container">
            <Header
                invoiceInfo={invoiceInfo}
                onInvoiceInfoChange={handleInvoiceInfoChange}
            />

            <div className="card">
                <h2 className="card-title">
                    Palet {currentPallet.palletNo} - Ürün Ekle
                </h2>

                <ProductForm
                    onAddProduct={addProductToPallet}
                    onSavePallet={savePallet}
                    currentPallet={currentPallet}
                    productCatalog={productCatalog}
                />

                {currentPallet.products.length > 0 && (
                    <CurrentPallet
                        pallet={currentPallet}
                        onRemoveProduct={removeProductFromPallet}
                    />
                )}
            </div>

            {pallets.length > 0 && (
                <>
                    <SavedPallets
                        pallets={pallets}
                        onRemovePallet={removePallet}
                        onExportPDF={handleExportPDF}
                        onExportExcel={handleExportExcel}
                    />

                    <GrandTotals pallets={pallets} />
                </>
            )}
        </div>
    );
}

export default App;
