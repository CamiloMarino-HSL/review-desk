// review-desk: validation rules for extracted invoice data.
// Pure functions, no dependencies. Each check returns a list of issues:
// { field, level: 'error' | 'warn', message }
(function (root) {
  'use strict';
  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const near = (a, b, tol = 0.01) => Math.abs(round2(a) - round2(b)) <= tol + 1e-9;

  // Spanish tax IDs: NIF (DNI + letter), NIE (X/Y/Z + 7 digits + letter), CIF (letter + 7 digits + control).
  function validSpanishTaxId(raw) {
    const id = String(raw || '').toUpperCase().replace(/[\s.-]/g, '').replace(/^ES/, '');
    const letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
    if (/^\d{8}[A-Z]$/.test(id)) return letters[parseInt(id.slice(0, 8), 10) % 23] === id[8];
    if (/^[XYZ]\d{7}[A-Z]$/.test(id)) {
      const n = parseInt('XYZ'.indexOf(id[0]) + id.slice(1, 8), 10);
      return letters[n % 23] === id[8];
    }
    if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(id)) {
      const d = id.slice(1, 8).split('').map(Number);
      let sum = 0;
      d.forEach((x, i) => {
        if (i % 2 === 0) { const y = x * 2; sum += Math.floor(y / 10) + (y % 10); } else sum += x;
      });
      const c = (10 - (sum % 10)) % 10;
      const last = id[8];
      return last === String(c) || last === 'JABCDEFGHI'[c];
    }
    return false;
  }

  // IBAN, ISO 13616 mod-97.
  function validIban(raw) {
    const iban = String(raw || '').toUpperCase().replace(/\s/g, '');
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
    if (iban.startsWith('ES') && iban.length !== 24) return false;
    const moved = iban.slice(4) + iban.slice(0, 4);
    let rem = 0;
    for (const ch of moved) {
      const v = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
      for (const digit of v) rem = (rem * 10 + Number(digit)) % 97;
    }
    return rem === 1;
  }

  const parseDate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
  };

  // ctx: { today: 'YYYY-MM-DD', suppliers: [{taxId, name}], others: [invoice...], minConfidence }
  function checkInvoice(inv, ctx) {
    const issues = [];
    const add = (field, level, message) => issues.push({ field, level, message });
    const min = ctx.minConfidence ?? 0.85;

    for (const f of ['supplierName', 'supplierTaxId', 'invoiceNumber', 'issueDate', 'total']) {
      if (inv[f] === undefined || inv[f] === null || String(inv[f]).trim() === '') add(f, 'error', 'Missing value');
    }
    if (inv.supplierTaxId && !validSpanishTaxId(inv.supplierTaxId)) {
      add('supplierTaxId', 'error', 'Tax ID fails its check digit: one character was probably misread');
    } else if (inv.supplierTaxId) {
      const known = (ctx.suppliers || []).find((s) => s.taxId === String(inv.supplierTaxId).toUpperCase());
      if (!known) add('supplierTaxId', 'warn', 'Supplier is not in your supplier list');
      else if (inv.supplierName && known.name.toLowerCase() !== String(inv.supplierName).toLowerCase())
        add('supplierName', 'warn', 'Name differs from your supplier list: "' + known.name + '"');
    }
    if (inv.iban && !validIban(inv.iban)) add('iban', 'error', 'IBAN fails its checksum');

    const issue = parseDate(inv.issueDate), due = parseDate(inv.dueDate), today = parseDate(ctx.today);
    if (inv.issueDate && !issue) add('issueDate', 'error', 'Not a real date');
    if (issue && today && issue > today) add('issueDate', 'error', 'Issue date is in the future');
    if (inv.dueDate && !due) add('dueDate', 'error', 'Not a real date');
    if (issue && due && due < issue) add('dueDate', 'error', 'Due date is before the issue date');

    const lines = inv.lines || [];
    lines.forEach((l, i) => {
      if (!near(l.qty * l.unitPrice, l.amount)) add('lines.' + i, 'error',
        'Line ' + (i + 1) + ': ' + l.qty + ' x ' + l.unitPrice + ' is ' + round2(l.qty * l.unitPrice).toFixed(2) + ', not ' + Number(l.amount).toFixed(2));
    });
    if (lines.length) {
      const sum = round2(lines.reduce((a, l) => a + Number(l.amount), 0));
      if (!near(sum, inv.base)) add('base', 'error', 'Lines add up to ' + sum.toFixed(2) + ', not ' + Number(inv.base).toFixed(2));
    }
    if (inv.base != null && inv.vatRate != null && inv.vat != null) {
      const expected = round2(inv.base * inv.vatRate / 100);
      if (!near(expected, inv.vat, 0.02)) add('vat', 'error', inv.vatRate + '% of ' + Number(inv.base).toFixed(2) + ' is ' + expected.toFixed(2) + ', not ' + Number(inv.vat).toFixed(2));
    }
    if (inv.vatRate != null && ![0, 4, 10, 21].includes(Number(inv.vatRate))) add('vatRate', 'warn', 'Unusual VAT rate for Spain');
    if (inv.base != null && inv.vat != null && inv.total != null && !near(Number(inv.base) + Number(inv.vat), inv.total))
      add('total', 'error', 'Base + VAT is ' + round2(Number(inv.base) + Number(inv.vat)).toFixed(2) + ', not ' + Number(inv.total).toFixed(2));

    const dup = (ctx.others || []).find((o) => o.id !== inv.id && o.supplierTaxId === inv.supplierTaxId && o.invoiceNumber === inv.invoiceNumber);
    if (dup) add('invoiceNumber', 'error', 'Duplicate: same supplier and number as ' + dup.source);

    for (const [field, c] of Object.entries(inv.confidence || {})) {
      if (c < min && !issues.some((x) => x.field === field)) add(field, 'warn', 'The reader was unsure about this value (' + Math.round(c * 100) + '%)');
    }
    return issues;
  }

  const api = { validSpanishTaxId, validIban, checkInvoice, round2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReviewChecks = api;
})(typeof window !== 'undefined' ? window : globalThis);
