import { Component } from '@angular/core';

@Component({
  selector: 'app-founder-dashboard',
  template: `
    <div class="dashboard-shell">
      <div class="section-header">
        <div>
          <p class="eyebrow">Executive oversight</p>
          <h2>Founder Dashboard</h2>
        </div>
        <button class="action-button danger">Set directive</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-blue">
          <span>Group revenue</span>
          <strong>$3.8M</strong>
          <small>+18.2% YoY</small>
        </div>
        <div class="stat-card accent-amber">
          <span>Approval overrides</span>
          <strong>9</strong>
          <small>Actionable this cycle</small>
        </div>
        <div class="stat-card accent-green">
          <span>Operational health</span>
          <strong>92%</strong>
          <small>Stable</small>
        </div>
      </div>

      <div class="two-column-grid">
        <section class="panel">
          <div class="panel-header">
            <h3>Global KPI summary</h3>
            <span class="status-badge neutral">Board view</span>
          </div>
          <div class="kpi-list">
            <div class="kpi-row"><span>Branch performance</span><strong>Excellent</strong></div>
            <div class="kpi-row"><span>Talent retention</span><strong>88.5%</strong></div>
            <div class="kpi-row"><span>Supplier reliability</span><strong>96.1%</strong></div>
            <div class="kpi-row"><span>Policy compliance</span><strong>94.7%</strong></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Override approvals</h3>
            <span class="status-badge warning">Pending</span>
          </div>
          <div class="override-list">
            <div class="override-item">
              <div>
                <strong>Payroll exception</strong>
                <small>Branch 5 adjustment</small>
              </div>
              <button class="mini-button success">Override</button>
            </div>
            <div class="override-item">
              <div>
                <strong>Supplier invoice</strong>
                <small>Emergency replenishment</small>
              </div>
              <button class="mini-button success">Override</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .dashboard-shell { display: grid; gap: 1.5rem; }
      .section-header, .panel-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
      .eyebrow { margin: 0 0 0.3rem; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.72rem; color: #64748b; }
      h2 { margin: 0; font-size: 1.8rem; font-weight: 700; }
      h3 { margin: 0; font-size: 1.08rem; font-weight: 700; }
      .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
      .stat-card, .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 1rem 1.1rem; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.04); }
      .stat-card { display: flex; flex-direction: column; gap: 0.3rem; }
      .stat-card span { color: #475569; font-size: 0.82rem; }
      .stat-card strong { font-size: 1.8rem; }
      .stat-card small { color: #64748b; }
      .accent-blue { border-top: 4px solid #3b82f6; }
      .accent-amber { border-top: 4px solid #f59e0b; }
      .accent-green { border-top: 4px solid #22c55e; }
      .two-column-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
      .status-badge { display: inline-flex; align-items: center; border-radius: 999px; padding: 0.3rem 0.7rem; font-size: 0.7rem; font-weight: 700; }
      .status-badge.neutral { background: #f1f5f9; color: #475569; }
      .status-badge.warning { background: #fff7ed; color: #b45309; }
      .kpi-list, .override-list { display: grid; gap: 0.75rem; margin-top: 1rem; }
      .kpi-row, .override-item { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.8rem 0.9rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
      .override-item small { display: block; color: #64748b; }
      .mini-button, .action-button { border: none; border-radius: 10px; padding: 0.7rem 1rem; font-weight: 600; cursor: pointer; }
      .mini-button.success { background: #16a34a; color: #fff; }
      .action-button { background: #dc2626; color: #fff; }
      @media (max-width: 640px) { .section-header, .panel-header { flex-direction: column; align-items: flex-start; } }
    `
  ]
})
export class FounderDashboardComponent {}
