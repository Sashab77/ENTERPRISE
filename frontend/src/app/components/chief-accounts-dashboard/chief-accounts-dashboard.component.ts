import { Component } from '@angular/core';

@Component({
  selector: 'app-chief-accounts-dashboard',
  template: `
    <div class="dashboard-shell">
      <div class="section-header">
        <div>
          <p class="eyebrow">Finance leadership</p>
          <h2>Chief of Accounts Dashboard</h2>
        </div>
        <button class="action-button success">Approve All</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-blue">
          <span>Payroll pending</span>
          <strong>14 runs</strong>
          <small>3 branches awaiting review</small>
        </div>
        <div class="stat-card accent-amber">
          <span>Invoices due</span>
          <strong>$128.4k</strong>
          <small>8 supplier payments</small>
        </div>
        <div class="stat-card accent-green">
          <span>Approved this week</span>
          <strong>96.2%</strong>
          <small>On-time approvals</small>
        </div>
      </div>

      <div class="two-column-grid">
        <section class="panel">
          <div class="panel-header">
            <h3>Payroll approval queue</h3>
            <span class="status-badge warning">Review</span>
          </div>
          <div class="table-list">
            <div class="table-row">
              <span>Branch 1</span>
              <span>$42,860</span>
              <button class="mini-button success">Approve</button>
            </div>
            <div class="table-row">
              <span>Branch 2</span>
              <span>$31,240</span>
              <button class="mini-button success">Approve</button>
            </div>
            <div class="table-row">
              <span>Branch 3</span>
              <span>$58,120</span>
              <button class="mini-button danger">Escalate</button>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Supplier invoice payments</h3>
            <span class="status-badge success">Ready</span>
          </div>
          <div class="list-stack">
            <div class="bullet-card">
              <div>
                <strong>Logistics Co.</strong>
                <small>Invoice #INV-203</small>
              </div>
              <span>$18,400</span>
            </div>
            <div class="bullet-card">
              <div>
                <strong>Office Supply Hub</strong>
                <small>Invoice #INV-214</small>
              </div>
              <span>$6,320</span>
            </div>
            <div class="bullet-card">
              <div>
                <strong>Delivery Partners</strong>
                <small>Invoice #INV-228</small>
              </div>
              <span>$12,960</span>
            </div>
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="panel-header">
          <h3>Finance trend</h3>
          <span class="status-badge neutral">Monthly</span>
        </div>
        <div class="chart-bars" aria-label="Finance trend chart">
          <div class="bar-group"><span class="bar" style="height: 32%"></span><label>Jan</label></div>
          <div class="bar-group"><span class="bar" style="height: 46%"></span><label>Feb</label></div>
          <div class="bar-group"><span class="bar" style="height: 54%"></span><label>Mar</label></div>
          <div class="bar-group"><span class="bar" style="height: 68%"></span><label>Apr</label></div>
          <div class="bar-group"><span class="bar" style="height: 74%"></span><label>May</label></div>
          <div class="bar-group"><span class="bar" style="height: 88%"></span><label>Jun</label></div>
        </div>
      </section>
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
      .status-badge.warning { background: #fff7ed; color: #b45309; }
      .status-badge.success { background: #ecfdf5; color: #047857; }
      .status-badge.neutral { background: #f1f5f9; color: #475569; }
      .table-list, .list-stack { display: grid; gap: 0.75rem; margin-top: 1rem; }
      .table-row, .bullet-card { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.75rem 0.85rem; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
      .mini-button, .action-button { border: none; border-radius: 10px; padding: 0.65rem 1rem; font-weight: 600; cursor: pointer; }
      .mini-button.success, .action-button.success { background: #16a34a; color: #fff; }
      .mini-button.danger { background: #dc2626; color: #fff; }
      .action-button { padding: 0.7rem 1rem; }
      .bullet-card strong { display: block; }
      .bullet-card small { color: #64748b; }
      .chart-bars { height: 220px; display: flex; align-items: flex-end; justify-content: space-between; gap: 0.75rem; padding-top: 1rem; }
      .bar-group { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.5rem; min-height: 100%; }
      .bar { display: block; width: 100%; max-width: 42px; border-radius: 10px 10px 0 0; background: linear-gradient(180deg, #60a5fa 0%, #2563eb 100%); }
      .bar-group label { color: #64748b; font-size: 0.75rem; }
      @media (max-width: 640px) { .panel-header, .section-header { flex-direction: column; align-items: flex-start; } }
    `
  ]
})
export class ChiefAccountsDashboardComponent {}
