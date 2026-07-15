import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-disclaimer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="disclaimer-container slds-m-vertical_large">
      <div class="slds-box slds-theme_warning slds-theme_alert-texture">
        <div class="slds-media slds-media_center">
          <div class="slds-media__figure">
            <span class="slds-icon_container slds-icon-utility-warning" title="Warning">
              ⚠️
            </span>
          </div>
          <div class="slds-media__body">
            <h2 class="slds-text-heading_small slds-font-weight_bold text-warning-title">Disclaimer & Notice</h2>
            <p class="slds-text-body_small slds-m-top_xx-small text-warning-body">
              This calculator provides estimates based on the information entered and selected provisions for 
              <strong>FY 2025–26 / AY 2026–27</strong>. It does not constitute tax, accounting or legal advice. 
              Actual liability may differ because of special-rate income, exemptions, deductions, brought-forward losses, 
              residential status, tax treaties, entity eligibility conditions, tax audits, rounding rules and subsequent 
              legal changes. Consult a qualified Chartered Accountant or tax professional before filing a return or 
              making a financial decision.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .disclaimer-container {
      max-width: 100%;
    }
    .slds-box {
      border-radius: 12px;
      border: 1px solid #dddbda;
      background-color: #fff9e6;
    }
    .text-warning-title {
      color: #8a6d3b;
    }
    .text-warning-body {
      color: #8a6d3b;
      line-height: 1.5;
    }
  `]
})
export class DisclaimerComponent {}
