function Header({ invoiceInfo, onInvoiceInfoChange }) {
    return (
        <div className="app-header">
            <div className="header-content">
                <div className="header-left">
                    <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                    </svg>
                    <h1>Packing List Hazırlama</h1>
                </div>
            </div>

            <div className="company-info-section">
                <div className="form-grid centered-form">
                    <div className="form-group">
                        <label>Consignee/Importer</label>
                        <input
                            type="text"
                            value={invoiceInfo.consignee}
                            onChange={(e) => onInvoiceInfoChange('consignee', e.target.value)}
                            placeholder="Firma adı"
                        />
                    </div>
                    <div className="form-group">
                        <label>Invoice No</label>
                        <input
                            type="text"
                            value={invoiceInfo.invoiceNo}
                            onChange={(e) => onInvoiceInfoChange('invoiceNo', e.target.value)}
                            placeholder="Fatura numarası"
                        />
                    </div>
                    <div className="form-group">
                        <label>Tarih</label>
                        <input
                            type="date"
                            value={invoiceInfo.date}
                            onChange={(e) => onInvoiceInfoChange('date', e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Header;
