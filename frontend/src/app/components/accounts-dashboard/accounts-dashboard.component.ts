import { Component } from '@angular/core';

@Component({
  selector: 'app-accounts-dashboard',
  template: `
    <div class="dashboard-shell">
      <div class="section-header">
        <div>
          <p class="eyebrow">Accounting</p>
          <h2>Accounts Officer Dashboard</h2>
        </div>
        <button class="action-button">Run payroll</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-blue">
          <span>Branches</span>
          <strong>7</strong>
          <small>Active payrolls</small>
        </div>
        <div class="stat-card accent-amber">
          <span>Net payroll</span>
          <strong>$236k</strong>
          <small>Across branches</small>
        </div>
        <div class="stat-card accent-green">
          <span>Variance</span>
          <strong>1.8%</strong>
          <small>Within threshold</small>
        </div>
      </div>

      <div class="two-column-grid">
        <section class="panel">
          <div class="panel-header">
            <h3>Branch payroll summary</h3>
            <span class="status-badge neutral">This month</span>
          </div>
          <div class="table-list">
            <div class="table-row"><span>Central Market</span><strong>$39,400</strong></div>
            <div class="table-row"><span>West Gate</span><strong>$31,200</strong></div>
            <div class="table-row"><span>North Point</span><strong>$42,100</strong></div>
            <div class="table-row"><span>Airport Road</span><strong>$28,300</strong></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Payroll actions</h3>
            <span class="status-badge success">Ready</span>
          </div>
          <div class="action-stack">
            <label>
              Branch
              <select>
                <option>Central Market</option>
                <option>West Gate</option>
              </select>
            </label>
            <label>
              Pay period
              <input type="date" />
            </label>
            <button class="action-button success">Calculate payroll</button>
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
      .status-badge.success { background: #ecfdf5; color: #047857; }
      .table-list { display: grid; gap: 0.75rem; margin-top: 1rem; }
      .table-row { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.75rem 0.85rem; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
      .action-stack { display: grid; gap: 0.9rem; margin-top: 1rem; }
      label { display: grid; gap: 0.35rem; color: #475569; font-size: 0.85rem; }
      select, input { border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.7rem 0.8rem; }
      .action-button { border: none; border-radius: 10px; padding: 0.7rem 1rem; font-weight: 600; cursor: pointer; background: #2563eb; color: #fff; }
      .action-button.success { background: #16a34a; }
      @media (max-width: 640px) { .section-header, .panel-header { flex-direction: column; align-items: flex-start; } }
    `
  ]
})
export class AccountsDashboardComponent {}
