# review-desk

Stops wrong invoice data reaching your accounting system: every value read by OCR or AI is checked, and anything doubtful goes to a person.

**Live demo:** https://hive-systems-labs.github.io/review-desk/

![review-desk screenshot](docs/screenshot.png)

Reading an invoice with OCR or a language model is the easy half. The expensive mistakes happen afterwards, when a misread digit in a tax ID or a total goes straight into the accounting system. review-desk is the step in between: every extracted value is checked with rules that do not guess, and anything that fails goes to a person.

## What it checks

| Check | How |
|---|---|
| Required fields | Supplier, tax ID, number, issue date and total are present; amounts are numbers; VAT rate is 0, 4, 10 or 21 |
| Spanish tax ID (NIF, NIE, CIF) | Check letter or control digit, including which CIF types take a letter |
| IBAN | ISO 13616 mod-97 checksum and the length for 37 SEPA countries (24 for Spain) |
| Line arithmetic | Quantity x unit price = line amount |
| Totals | Lines = base, base x VAT rate = VAT, base + VAT = total |
| Duplicates | Same supplier and invoice number already in the batch, ignoring case and the separator used |
| Dates | Real dates, not in the future, due date not before issue date |
| Supplier list | Tax ID is known, and the name matches the one on file |
| Reader confidence | Values the reader was unsure about are flagged even if they pass |

Errors must be corrected before an invoice can be approved. Warnings can be corrected or confirmed by the reviewer. Every correction, confirmation, approval and rejection is written to the run log, and only approved invoices are exported.

## Try it

Open the live demo, or clone the repository and open `index.html`. There is nothing to install and no build step. The demo loads seven synthetic invoices. One is clean and six need a person: a misread CIF, a total that does not add up, the same invoice received twice (two documents), an invoice whose supplier name does not match the list and whose number the reader was unsure about, and a receipt with a future date, a due date before its issue date, a broken IBAN and a name that differs from the list. The demo date is fixed at 6 December 2026.

Everything runs in the browser. No data is uploaded anywhere. Works in current Chrome, Edge, Firefox and Safari.

## Use the rules in your own pipeline

`checks.js` has no dependencies and works in a browser or in Node:

```js
const { checkInvoice } = require('./checks.js');

const issues = checkInvoice(invoice, {
  today: '2026-12-06',
  suppliers: [{ taxId: 'B00000018', name: 'Tornillos del Valles SL' }],
  others: batch,          // used for duplicate detection
  minConfidence: 0.85
});
// [{ field: 'supplierTaxId', level: 'error', message: '...' }, ...]
```

The invoice shape is the one in `sample-data.js`.

## Tests

Open `test.html` in a browser: 67 checks on the rules and the sample data (it should end with `0 failed of 67`). Opened from disk, `index.html#smoke` runs a scripted review (fix a tax ID, approve, reject a duplicate, export, number entry, mouse and keyboard focus) and writes the result to the page title.

## What this is not

It does not read documents. It starts where the reader ends, with the extracted fields and a confidence per field. The reading step is shown in [invoice-reader](https://github.com/hive-systems-labs/invoice-reader), which produces invoices in this shape. The sample data is invented: the suppliers, tax IDs and bank accounts are not real, and the IDs are only arithmetically valid. The CSV export uses semicolons, decimal commas and a UTF-8 BOM so it opens correctly in Excel with Spanish regional settings; a production version would write to the ERP instead. Excel may still reformat text that looks like a number, such as an invoice number with leading zeros, unless the column is imported as text.

## Need this on your own documents?

This repository is a demo with synthetic data. Hive Systems Labs builds the production version: connected to your ERP, with your rules and your review steps. [Get in touch](https://hivesystemslabs.com/#contacto) or write to hello@hivesystemslabs.com.

## License

MIT. Built at [Hive Systems Labs](https://github.com/hive-systems-labs).
