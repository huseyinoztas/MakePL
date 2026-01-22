import { useState } from 'react';
import Header from './components/Header';
import ProductForm from './components/ProductForm';
import CurrentPallet from './components/CurrentPallet';
import SavedPallets from './components/SavedPallets';
import GrandTotals from './components/GrandTotals';
import { exportToPrint, exportToExcel } from './utils/exports';
import { loadProductCatalog, saveProductCatalog, upsertProductTemplate } from './utils/productCatalog';
import { recalculateProduct } from './utils/recalculateProduct';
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

    const updateProductInCurrentPallet = (index, updates, existingProduct) => {
        const nextProduct = recalculateProduct({ ...(existingProduct || {}), ...updates });

        setCurrentPallet(prev => ({
            ...prev,
            products: prev.products.map((p, i) => (i === index ? nextProduct : p))
        }));

        // update catalog as well (so future pallets remember corrections)
        setProductCatalog(prev => {
            const nextCatalog = upsertProductTemplate(prev, nextProduct);
            saveProductCatalog(nextCatalog);
            return nextCatalog;
        });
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

    const updatePalletDimensions = (palletIndex, dimensions) => {
        setPallets(prev =>
            prev.map((p, i) => {
                if (i !== palletIndex) return p;
                return { ...p, dimensions };
            })
        );
    };

    const removeProductFromSavedPallet = (palletIndex, productIndex) => {
        setPallets(prev =>
            prev.map((p, i) => {
                if (i !== palletIndex) return p;
                return { ...p, products: p.products.filter((_, j) => j !== productIndex) };
            })
        );
    };

    const addProductToSavedPallet = (palletIndex, product) => {
        setPallets(prev =>
            prev.map((p, i) => {
                if (i !== palletIndex) return p;
                return { ...p, products: [...p.products, product] };
            })
        );

        setProductCatalog(prev => {
            const nextCatalog = upsertProductTemplate(prev, product);
            saveProductCatalog(nextCatalog);
            return nextCatalog;
        });
    };

    const updateProductInSavedPallet = (palletIndex, productIndex, updates, existingProduct) => {
        const nextProduct = recalculateProduct({ ...(existingProduct || {}), ...updates });

        setPallets(prev =>
            prev.map((p, i) => {
                if (i !== palletIndex) return p;
                return {
                    ...p,
                    products: p.products.map((prod, j) => (j === productIndex ? nextProduct : prod))
                };
            })
        );

        setProductCatalog(prev => {
            const nextCatalog = upsertProductTemplate(prev, nextProduct);
            saveProductCatalog(nextCatalog);
            return nextCatalog;
        });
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
                        onUpdateProduct={updateProductInCurrentPallet}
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
                        onRemoveProduct={removeProductFromSavedPallet}
                        onUpdateProduct={updateProductInSavedPallet}
                        onAddProduct={addProductToSavedPallet}
                        onUpdateDimensions={updatePalletDimensions}
                        productCatalog={productCatalog}
                    />

                    <GrandTotals pallets={pallets} />
                </>
            )}
        </div>
    );
}

export default App;
