---
title: Document pipelines for customs, invoices and OCR
short: Document intelligence
featured: true
order: 4
role: Designed and built it
when: Oct 2025 to now
stat: "~15K documents"
flow: [Email, OCR, Check, Store, Export]
outcome: Scanned PDFs, read.
plain: "When goods enter India, customs issues a form showing the duty paid, and finance needs it per shipment. These pipelines read those forms and purchase invoices from email, even scanned copies, and turn them into clean data. Anything missing is shown with the team that must fix it."
summary: "Three pipelines that turn email attachments and PDFs, including scanned ones, into data finance can use. They cover customs Bills of Entry, GST purchase invoices into Zoho India, and invoice collection from Gmail to S3."
stack: [Python, FastAPI, pdfplumber, Tesseract OCR, OpenAI, Gemini, AWS S3, Gmail API, Zoho Books API]
metrics:
  - { value: "~15K", label: "customs documents processed" }
  - { value: "2.1K+", label: "invoices generated" }
  - { value: "4K+", label: "GST invoices parsed into Zoho India" }
  - { value: "100K+", label: "vendor invoices collected from Gmail" }
  - { value: "OCR", label: "fallback for scanned PDFs" }
diagram: [Email + attachments, Text or OCR?, Parse + validate, Store per shipment (S3), Generate invoice, Finance export]
card:
  title: "Customs papers read automatically"
  before: "Stuck in emailed PDFs"
  after: "Read automatically, scans too"
  nums: [["~15K", "documents"], ["2.1K+", "invoices made"]]
tldr:
  - ["Built", "Three pipelines: customs forms, GST purchase invoices, and invoice collection from Gmail to S3."]
  - ["Result", "~15K customs documents became data; 2.1K+ invoices generated; 4K+ GST invoices parsed; 100K+ vendor invoices collected from Gmail."]
  - ["Limit", "815 Amazon India invoices failed to parse and still need a look."]
usedBy: "Finance"
constraint: "Scanned PDFs and several form layouts"
---

## The problem
Finance needed customs and invoice numbers that only existed inside emailed PDFs.

Goods ship from the US to India. For each shipment, Indian customs issues a Bill of Entry (BOE). It is the customs form that lists the goods' value, the exchange rate and each duty paid. Finance needed these numbers per shipment and per item, plus matching invoices.

The forms arrive as attachments from customs brokers, and some are scanned paper. Separately, purchase invoices from Amazon India had to reach Zoho India with the right GST (India's sales tax) treatment.

## How it works
Each document is read, checked, stored and only then used.

### Customs Bills of Entry
1. **Collect.** Brokers email PDFs, multi-sheet Excel files, ZIPs and Drive links.
2. **Read the text, or scan it.** pdfplumber reads the text layer. A page with little text and some images is treated as scanned. It is rendered at ~300 DPI and read by Tesseract, which turns an image into text (OCR). Parsing tolerates OCR noise and more than one form layout.
3. **Sort each shipment.** Each parcel's waybill (HAWB) is new, updatable (not cleared by customs yet) or complete. Per-shipment PDF and Excel files go to S3.
4. **Make invoices only when the data is right.** The tracking number must be present and not duplicated. The declared value must be within $1 of the invoice. Orders filed under a second tracking number are found too.
5. **Export for finance.** Exports split the duty per shipment, by ratio. They are streamed, so a big Excel file stays under ~100 MB of memory. Links are written as formulas, to get past Excel's cap of about 65K links.

Each product also gets its tax category code (HS code) from an LLM, GPT-4o mini or Gemini Flash-Lite. AI cost is tracked per team.

### GST purchase invoices into Zoho India
- **Fetch.** A scraper service fetches invoice PDFs. Only one run can claim the work at a time.
- **Retry later.** Orders with no invoice yet are marked and retried. Finished rows are never overwritten.
- **Parse.** The parser reads the seller's GST number (GSTIN), tax ID (PAN), state and place of supply. It also reads product codes (HSN), lines, shipping, taxes and reverse-charge flags.
- **Book.** A GST-registered seller gets a GST bill. An unregistered seller gets an invoice with no GST (Bill of Supply).

### Invoice collection (Gmail to S3)
- Vendors email purchase invoices to set Gmail accounts. They are collected automatically through the Gmail API.
- Key details are read from the attachments.
- Files are stored on S3 under a clear naming scheme, so finance can find any invoice without searching inboxes.
- Over 100K invoices have been handled so far.

## Decisions and trade-offs
I chose to show missing data rather than guess it.

- **Scan only when needed.** OCR is slower and noisier, so it runs only on pages that look scanned.
- **Fill blanks, never overwrite.** A re-sent email fills a blank master waybill, duty payment date (challan) or clearance date. It never overwrites or empties a value. The newest status email wins, and a cleared shipment never goes back.
- **Replace files safely.** An old file is removed only after the new one is stored.
- **Hold back, do not block.** A record that fails the invoice checks is held back, so the queue keeps moving. A duplicate tracking number counts as a fault.
- **Show every gap with its owner.** A Gaps & Issues tab lists every record missing something. Each of 12 gap types says what it blocks, how it clears, and which team fixes it. I built it in two days.

## What broke, and how I fixed it
Two problems were found and fixed in December 2026.

- **Records were skipped as "no order".** 24 records had their orders under a second tracking number. They are now found. On production, 0 records lost eligibility and 25 gained it.
- **The tracking-number job lost its last records.** MySQL dropped its idle connection mid-run. It now reconnects before saving.

## Known limits
Some gaps are owned outside IT. The tab makes them visible, but cannot fix them.

- **42 records fail the $1 value check every run.** They are held back on purpose.
- **261 records have no duty payment date.** Other teams own that data, and the Gaps tab shows each one.
- **815 Amazon India invoices failed to parse.** They still need a closer look.

## Result
Finance gets customs and invoice data without anyone typing it.

~15K customs documents became structured data, and 2.1K+ invoices were generated. 4K+ GST invoices were parsed for Zoho India. At go-live on 3 Dec, invoice-ready records went from 40 to 65. 23 invoices were made in the first run. The customs work earned an Ownership award.
