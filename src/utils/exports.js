import * as XLSX from 'xlsx';
import { calculateGrandTotals, calculatePalletTotals, getAllBatchInfo } from './calculations';

export const exportToPrint = (pallets, invoiceInfo) => {
    const grandTotals = calculateGrandTotals(pallets);
    const batchInfo = getAllBatchInfo(pallets);

    const totalBoxWeight = grandTotals.totalBoxes * 0.65;
    const totalPalletWeight = pallets.length * 20;

    let printContent = `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <title>Packing List</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            font-size: 11px;
            color: #000;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
        .header h2 {
            margin: 5px 0;
            font-size: 18px;
        }
        .info-section {
            margin-bottom: 15px;
        }
        .info-row {
            display: flex;
            justify-content: flex-start;
            margin: 5px 0;
        }
        .info-row strong {
            display: inline-block;
            width: 150px;
            flex-shrink: 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0;
            font-size: 10px;
        }
        th, td {
            border: 1px solid #000;
            padding: 6px;
            text-align: left;
            vertical-align: middle;
        }
        th {
            background-color: #f0f0f0;
            font-weight: bold;
        }
        .summary {
            margin-top: 30px;
        }
        .batch-section {
            margin-top: 20px;
            page-break-before: avoid;
        }
        .batch-table {
            width: 60%;
        }
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        tfoot {
            font-weight: bold;
            background-color: #f5f5f5;
        }
        .calculation-note {
            font-size: 9px;
            font-style: italic;
            padding: 4px;
            margin-top: 5px;
            color: #555;
        }
        @media print {
            body {
                margin: 0;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h2>ÇEKİ LİSTESİ / PACKING LIST</h2>
    </div>
    
    <div class="info-section">
        <div class="info-row">
            <strong>CONSIGNEE/IMPORTER:</strong>
            <span>${invoiceInfo.consignee || '-'}</span>
        </div>
        <div class="info-row">
            <strong>INVOICE NO:</strong>
            <span>${invoiceInfo.invoiceNo || '-'}</span>
        </div>
        <div class="info-row">
            <strong>DATE:</strong>
            <span>${invoiceInfo.date || '-'}</span>
        </div>
        <div class="info-row">
            <strong>TOTAL PALLETS:</strong>
            <span>${pallets.length}</span>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 60px;">Pallet No</th>
                <th>Product Description</th>
                <th class="text-center" style="width: 60px;">Boxes</th>
                <th class="text-center" style="width: 60px;">Total Pcs</th>
                <th class="text-right" style="width: 80px;">Net (kg)</th>
                <th class="text-right" style="width: 80px;">Gross (kg)</th>
                <th class="text-center" style="width: 80px;">Volume (m3)</th>
                <th class="text-center" style="width: 100px;">Dim. (cm)</th>
            </tr>
        </thead>
        <tbody>
  `;

    pallets.forEach(pallet => {
        const dimStr = pallet.dimensions
            ? `${pallet.dimensions.width}x${pallet.dimensions.length}x${pallet.dimensions.height}`
            : '-';
        const volStr = pallet.dimensions ? pallet.dimensions.volume.toFixed(3) : '-';
        const productCount = pallet.products.length;

        pallet.products.forEach((product, idx) => {
            const lineBoxWeight = product.boxes * 0.65;
            const lineGross = product.totalGross + lineBoxWeight;

            printContent += `
        <tr>
            ${idx === 0 ? `<td class="text-center" rowspan="${productCount}" style="vertical-align: middle;">${pallet.palletNo}</td>` : ''}
            <td>${product.name}</td>
            <td class="text-center">${product.boxes}</td>
            <td class="text-center">${product.totalPieces}</td>
            <td class="text-right">${product.totalNet.toFixed(2)}</td>
            <td class="text-right">${lineGross.toFixed(2)}</td>
            ${idx === 0 ? `<td class="text-center" rowspan="${productCount}" style="vertical-align: middle;">${volStr}</td>` : ''}
            ${idx === 0 ? `<td class="text-center" rowspan="${productCount}" style="vertical-align: middle;">${dimStr}</td>` : ''}
        </tr>
    `;
        });
    });

    printContent += `
        </tbody>
        <tfoot>
            <tr>
                <td colspan="2">GRAND TOTALS</td>
                <td class="text-center">${grandTotals.totalBoxes}</td>
                <td class="text-center">${grandTotals.totalPieces}</td>
                <td class="text-right">${grandTotals.totalNet.toFixed(2)}</td>
                <td class="text-right">${grandTotals.totalGross.toFixed(2)}</td>
                <td class="text-center">${grandTotals.totalVolume.toFixed(3)}</td>
                <td></td>
            </tr>
        </tfoot>
    </table>
    
    <div class="summary">
        <h3>GRAND TOTAL SUMMARY</h3>
        <table>
            <thead>
                <tr>
                    <th class="text-center">Total Packages</th>
                    <th class="text-center">Total Pieces</th>
                    <th class="text-center">Total Net Weight</th>
                    <th class="text-center">Total Gross Weight</th>
                    <th class="text-center">Total Volume</th>
                </tr>
            </thead>
            <tbody>
                <tr style="font-size: 12px; font-weight: bold;">
                    <td class="text-center">${grandTotals.totalBoxes}</td>
                    <td class="text-center">${grandTotals.totalPieces}</td>
                    <td class="text-center">${grandTotals.totalNet.toFixed(2)} kg</td>
                    <td class="text-center">${grandTotals.totalGross.toFixed(2)} kg</td>
                    <td class="text-center">${grandTotals.totalVolume.toFixed(3)} m3</td>
                </tr>
            </tbody>
        </table>
        <div class="calculation-note">
            <strong>Calculation Breakdown:</strong><br>
            Total Net Weight (${grandTotals.totalNet.toFixed(2)} kg) 
            + Box Weight (${grandTotals.totalBoxes} boxes × 0.65 kg = ${totalBoxWeight.toFixed(2)} kg) 
            + Pallet Weight (${pallets.length} pallets × 20 kg = ${totalPalletWeight.toFixed(2)} kg) 
            = <strong>${grandTotals.totalGross.toFixed(2)} kg</strong>
        </div>
    </div>
  `;

    if (batchInfo.length > 0) {
        printContent += `
    <div class="batch-section">
        <h3>BATCH & EXPIRY DATE INFORMATION</h3>
        <table class="batch-table">
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Batch No.</th>
                    <th>Expiry Date</th>
                </tr>
            </thead>
            <tbody>
    `;

        batchInfo.forEach(info => {
            printContent += `
                <tr>
                    <td>${info.name}</td>
                    <td class="text-center">${info.batchNo}</td>
                    <td class="text-center">${info.expDate}</td>
                </tr>
      `;
        });

        printContent += `
            </tbody>
        </table>
    </div>
    `;
    }

    printContent += `
</body>
</html>
  `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
};

export const exportToExcel = (pallets, invoiceInfo) => {
    const grandTotals = calculateGrandTotals(pallets);
    const batchInfo = getAllBatchInfo(pallets);

    const totalBoxWeight = grandTotals.totalBoxes * 0.65;
    const totalPalletWeight = pallets.length * 20;

    const wb = XLSX.utils.book_new();
    const data = [];

    data.push(['ÇEKİ LİSTESİ / PACKING LIST']);
    data.push([]);
    data.push(['CONSIGNEE/IMPORTER:', invoiceInfo.consignee || '-']);
    data.push(['INVOICE NO:', invoiceInfo.invoiceNo || '-']);
    data.push(['DATE:', invoiceInfo.date || '-']);
    data.push(['TOTAL PALLETS:', pallets.length]);
    data.push(['TOTAL VOLUME:', grandTotals.totalVolume.toFixed(3) + ' m3']);
    data.push([]);

    data.push([
        'Pallet No',
        'Product Name',
        'Boxes',
        'Pcs/Box',
        'Total Pcs',
        'Net (kg)',
        'Gross (kg)',
        'Volume (m3)',
        'Dim. (cm)'
    ]);

    const merges = [];

    pallets.forEach(pallet => {
        const dimStr = pallet.dimensions ?
            `${pallet.dimensions.width}x${pallet.dimensions.length}x${pallet.dimensions.height}` : '-';
        const volStr = pallet.dimensions ? pallet.dimensions.volume.toFixed(3) : '-';
        const productCount = pallet.products.length;
        // Use current data length as the starting row index (0-based)
        const firstRowIndex = data.length;

        pallet.products.forEach((product, idx) => {
            const lineBoxWeight = product.boxes * 0.65;
            const lineGross = product.totalGross + lineBoxWeight;

            data.push([
                idx === 0 ? pallet.palletNo : '',
                product.name,
                product.boxes,
                product.piecesPerBox,
                product.totalPieces,
                parseFloat(product.totalNet.toFixed(2)),
                parseFloat(lineGross.toFixed(2)),
                idx === 0 ? parseFloat(volStr) : '',
                idx === 0 ? dimStr : ''
            ]);
        });

        // Add merges for pallet-specific columns
        if (productCount > 1) {
            // Merge Pallet No (column A)
            merges.push({ s: { r: firstRowIndex, c: 0 }, e: { r: firstRowIndex + productCount - 1, c: 0 } });
            // Merge Volume (column H)
            merges.push({ s: { r: firstRowIndex, c: 7 }, e: { r: firstRowIndex + productCount - 1, c: 7 } });
            // Merge Dim (column I)
            merges.push({ s: { r: firstRowIndex, c: 8 }, e: { r: firstRowIndex + productCount - 1, c: 8 } });
        }
    });

    data.push([
        'GRAND TOTALS',
        '',
        grandTotals.totalBoxes,
        '',
        grandTotals.totalPieces,
        parseFloat(grandTotals.totalNet.toFixed(2)),
        parseFloat((grandTotals.totalGross - totalPalletWeight).toFixed(2)),
        parseFloat(grandTotals.totalVolume.toFixed(3)),
        ''
    ]);

    data.push([]);
    data.push(['WEIGHT BREAKDOWN']);
    data.push([
        `Total Net (${grandTotals.totalNet.toFixed(2)}) + Box Weight (${grandTotals.totalBoxes} x 0.65 = ${totalBoxWeight.toFixed(2)}) + Pallet Weight (${pallets.length} x 20 = ${totalPalletWeight.toFixed(2)}) = GRAND TOTAL GROSS: ${grandTotals.totalGross.toFixed(2)} kg`
    ]);

    if (batchInfo.length > 0) {
        data.push([]);
        data.push([]);
        data.push(['BATCH & EXPIRY DATE INFORMATION']);
        data.push(['Product Name', 'Batch No.', 'Expiry Date']);
        batchInfo.forEach(info => {
            data.push([info.name, info.batchNo, info.expDate]);
        });
    }

    const ws = XLSX.utils.aoa_to_sheet(data);

    // Apply merges if any and set alignment
    if (merges.length > 0) {
        ws['!merges'] = merges;
        
        // Set center alignment for merged cells
        merges.forEach(merge => {
            const cellAddress = XLSX.utils.encode_cell({ r: merge.s.r, c: merge.s.c });
            if (!ws[cellAddress]) ws[cellAddress] = {};
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            ws[cellAddress].s.alignment = { horizontal: 'center', vertical: 'center' };
        });
    }

    ws['!cols'] = [
        { wch: 10 },
        { wch: 40 },
        { wch: 10 },
        { wch: 10 },
        { wch: 12 },
        { wch: 15 },
        { wch: 15 },
        { wch: 12 },
        { wch: 15 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Packing List');

    const date = invoiceInfo.date || new Date().toISOString().split('T')[0];
    const filename = `Packing_List_${date}.xlsx`;

    XLSX.writeFile(wb, filename);
};
