// Synthetic data. Suppliers, tax IDs and bank accounts are invented for the demo;
// the IDs are only arithmetically valid (or deliberately invalid).
window.SAMPLE = {
  today: '2026-12-06',
  suppliers: [
    { taxId: 'B00000018', name: 'Tornillos del Valles SL' },
    { taxId: 'A00000026', name: 'Embalajes Montseny SA' },
    { taxId: 'B00000034', name: 'Transportes Tres Torres SL' },
    { taxId: '12345678Z', name: 'Marta Ejemplo Ficticia' }
  ],
  invoices: [
    { id: 1, source: 'email: factura_2611.pdf', supplierName: 'Tornillos del Valles SL', supplierTaxId: 'B00000018', invoiceNumber: 'F-2026-0412', issueDate: '2026-11-26', dueDate: '2026-12-26', iban: 'ES6300000001000000000001', currency: 'EUR',
      lines: [{ description: 'Tornillo M8x40 DIN 933 (caja 200)', qty: 12, unitPrice: 18.4, amount: 220.8 }, { description: 'Arandela M8 DIN 125 (caja 500)', qty: 4, unitPrice: 9.75, amount: 39 }],
      base: 259.8, vatRate: 21, vat: 54.56, total: 314.36, confidence: { supplierTaxId: 0.99, invoiceNumber: 0.98, total: 0.99 } },
    { id: 2, source: 'scan: albaran_factura_0031.jpg', supplierName: 'Embalajes Montseny SA', supplierTaxId: 'A00000020', invoiceNumber: 'EM/8841', issueDate: '2026-11-30', dueDate: '2026-12-30', iban: 'ES4400000002000000000002', currency: 'EUR',
      lines: [{ description: 'Caja carton 60x40x40', qty: 300, unitPrice: 1.12, amount: 336 }, { description: 'Film estirable 23 micras', qty: 20, unitPrice: 6.9, amount: 138 }],
      base: 474, vatRate: 21, vat: 99.54, total: 573.54, confidence: { supplierTaxId: 0.61, invoiceNumber: 0.93, total: 0.97 } },
    { id: 3, source: 'email: TTT_dic.pdf', supplierName: 'Transportes Tres Torres SL', supplierTaxId: 'B00000034', invoiceNumber: '2026/1187', issueDate: '2026-12-01', dueDate: '2026-12-31', iban: 'ES2500000003000000000003', currency: 'EUR',
      lines: [{ description: 'Porte Granollers - Zaragoza', qty: 2, unitPrice: 310, amount: 620 }, { description: 'Recargo combustible', qty: 1, unitPrice: 37.2, amount: 37.2 }],
      base: 657.2, vatRate: 21, vat: 138.01, total: 759.21, confidence: { total: 0.72, invoiceNumber: 0.96 } },
    { id: 4, source: 'email: factura_2611_copia.pdf', supplierName: 'Tornillos del Valles SL', supplierTaxId: 'B00000018', invoiceNumber: 'F-2026-0412', issueDate: '2026-11-26', dueDate: '2026-12-26', iban: 'ES6300000001000000000001', currency: 'EUR',
      lines: [{ description: 'Tornillo M8x40 DIN 933 (caja 200)', qty: 12, unitPrice: 18.4, amount: 220.8 }, { description: 'Arandela M8 DIN 125 (caja 500)', qty: 4, unitPrice: 9.75, amount: 39 }],
      base: 259.8, vatRate: 21, vat: 54.56, total: 314.36, confidence: { total: 0.99 } },
    { id: 5, source: 'scan: recibo_autonoma.png', supplierName: 'Marta Ejemplo', supplierTaxId: '12345678Z', invoiceNumber: '26-044', issueDate: '2026-12-16', dueDate: '2026-12-10', iban: 'ES0600000004000000000005', currency: 'EUR',
      lines: [{ description: 'Mantenimiento prensa hidraulica (h)', qty: 6, unitPrice: 45, amount: 270 }],
      base: 270, vatRate: 21, vat: 56.7, total: 326.7, confidence: { issueDate: 0.58, iban: 0.66 } },
    { id: 6, source: 'email: pedido_quimicos.pdf', supplierName: 'Quimicas Besos SL', supplierTaxId: 'B00000034', invoiceNumber: 'QB-7730', issueDate: '2026-12-02', dueDate: '2027-01-01', iban: 'ES8400000005000000000005', currency: 'EUR',
      lines: [{ description: 'Desengrasante industrial 25 L', qty: 8, unitPrice: 41.5, amount: 332 }, { description: 'Guantes nitrilo (caja 100)', qty: 10, unitPrice: 7.2, amount: 72 }],
      base: 404, vatRate: 21, vat: 84.84, total: 488.84, confidence: { invoiceNumber: 0.7 } },
    { id: 7, source: 'email: EM_8852.pdf', supplierName: 'Embalajes Montseny SA', supplierTaxId: 'A00000026', invoiceNumber: 'EM/8852', issueDate: '2026-12-03', dueDate: '2027-01-02', iban: 'ES4400000002000000000002', currency: 'EUR',
      lines: [{ description: 'Palet europeo reutilizado', qty: 40, unitPrice: 6.5, amount: 260 }],
      base: 260, vatRate: 21, vat: 54.6, total: 314.6, confidence: { total: 0.98 } }
  ]
};
