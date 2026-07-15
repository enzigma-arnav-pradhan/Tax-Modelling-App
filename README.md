# India Tax Modelling App

The **India Tax Modelling App** is a production-quality, responsive standalone frontend application built using Angular 15.2 and styled with the Salesforce Lightning Design System (SLDS). 

It models, calculates, compares, and explains Indian income tax liabilities for **Financial Year 2025–26 (Assessment Year 2026–27)** under both standard and concessional tax regimes, supporting a wide range of taxpayers: individuals, sole proprietors, firms, LLPs, and companies.

---

## 1. Supported Taxpayer Types

1. **Salaried Individuals & Pensioners**
   - Slab rates under Section 115BAC (New Regime) and Old Regime.
   - Standard Deduction (₹75,000 New Regime / ₹50,000 Old Regime).
   - Section 87A rebate (New limit ₹12L, max rebate ₹60,000; Old limit ₹5L, max rebate ₹12,500) and 87A marginal relief.
   - Surcharge with marginal relief.

2. **Sole Proprietors & Self-Employed Professionals**
   - Business profits computed from gross receipts, minus allowable operating expenses, depreciation, adjustments, and offset losses.
   - Net business profit taxed in the owner's hands at progressive individual slab rates.

3. **Partnership Firms & LLPs**
   - Flat 30% base tax rate on taxable profit.
   - 12% surcharge for income exceeding ₹1 Crore (with marginal relief).
   - Alternative Minimum Tax (AMT) comparison @ 18.5% of adjusted book profits.

4. **Domestic Companies**
   - Selectable regimes: Regular corporate tax (30% or 25% based on turnover <= ₹400 Cr), Section 115BA (25%), Section 115BAA (concessional 22%), or Section 115BAB (concessional 15% for new manufacturing).
   - Exemption from Minimum Alternate Tax (MAT) for Section 115BAA/BAB companies.
   - Dynamic comparison with MAT (15%) for standard corporate structures.

---

## 2. Tax Engine Architecture

The application separates computation logic from user presentation:
- **`src/app/core/models/tax.models.ts`**: Strict types and interfaces for inputs, progressive slab breakdowns, surcharges, rebates, and tax rules.
- **`src/app/core/constants/tax-rules-ay-2026-27.ts`**: Versioned tax rule config file storing slab bounds, rates, standard deductions, surcharge thresholds, and rebates. Adding a new financial year only requires creating a new configuration file.
- **`src/app/core/services/individual-tax.service.ts`**: Core engine for individual progressive calculations, Sec 87A rebate and marginal-relief algorithms, and individual surcharge marginal relief.
- **`src/app/core/services/business-tax.service.ts`**: Engine for corporate tax structures, MAT/AMT selection checks, and sole proprietor delegation.
- **`src/app/core/services/tax-comparison.service.ts`**: Side-by-side comparative algorithms and Old vs New regime break-even deduction calculators.

---

## 3. Developer & Installation Commands

To set up, build, test, and run the project locally, run the following commands:

### Install Dependencies
```bash
npm install
```

### Start Development Server
```bash
ng serve
```
Navigate to: **http://localhost:4200/**

### Run Automated Unit Tests (18 test cases)
```bash
ng test
```

### Build Production Bundle
```bash
ng build
```
Production assets are generated inside the `dist/` directory.

---

## 4. Official References & Sources

1. **Union Budget of India 2025–26 Speech & Announcements**: [Union Budget Portal](https://www.indiabudget.gov.in/doc/bspeech/bs2025_26.pdf)
2. **Income Tax Department — Salaried Individuals for AY 2026–27**: [Official Salaried Guide](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1)
3. **Income Tax Department — Individuals with Business Income**: [Business Income Guide](https://www.incometax.gov.in/iec/foportal/help/individual-business-profession)
4. **Income Tax Department — Partnership Firms & LLPs**: [Partnership Guide](https://www.incometax.gov.in/iec/foportal/help/partnership-firm-llp)
5. **Income Tax Department — Domestic Companies**: [Corporate Guide](https://www.incometax.gov.in/iec/foportal/help/company/return-applicable)

---

## 5. Known Limitations & Scope
- **Special-Rate Income**: Standard capital gains (LTCG @ 12.5%, STCG @ 20%, other special @ 30%) are entered and computed separately. They are not subjected to progressive normal slabs. Surcharge caps on capital gains under complex scenarios are out of scope.
- **Chapter VI-A Deductions**: Simplified inputs are used. Detailed itemized deductions (e.g. 80G, 80GG) are aggregated under "Other Deductions" inputs.
- **Corporate Exclusions**: Concessional corporate calculations assume standard qualifying criteria are met.

---

## 6. Legal Disclaimer
This calculator provides estimates based on the information entered and selected provisions for FY 2025–26 / AY 2026–27. It does not constitute tax, accounting or legal advice. Actual liability may differ because of special-rate income, exemptions, deductions, brought-forward losses, residential status, tax treaties, entity eligibility conditions, tax audits, rounding rules and subsequent legal changes. Consult a qualified Chartered Accountant or tax professional before filing a return or making a financial decision.
