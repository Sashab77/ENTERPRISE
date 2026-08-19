import { Component } from '@angular/core';

@Component({
  selector: 'app-hr-dashboard',
  template: `
    <div class="dashboard-shell">
      <div class="section-header">
        <div>
          <p class="eyebrow">People operations</p>
          <h2>HR Dashboard</h2>
        </div>
        <button class="action-button">New hire</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-blue">
          <span>Total staff</span>
          <strong>412</strong>
          <small>Across 7 branches</small>
        </div>
        <div class="stat-card accent-amber">
          <span>Onboarding</span>
          <strong>18</strong>
          <small>New hires this month</small>
        </div>
        <div class="stat-card accent-green">
          <span>Compliance</span>
          <strong>96%</strong>
          <small>Policy adherence</small>
        </div>
      </div>

      <div class="two-column-grid">
        <section class="panel">
          <div class="panel-header">
            <h3>Employee lifecycle</h3>
            <span class="status-badge neutral">Live roster</span>
          </div>
          <div class="list-stack">
            <div class="row-item"><span>New hires</span><strong>18</strong></div>
            <div class="row-item"><span>Transfers</span><strong>4</strong></div>
            <div class="row-item"><span>Terminations</span><strong>2</strong></div>
            <div class="row-item"><span>Leaves approved</span><strong>31</strong></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Business rules</h3>
            <span class="status-badge success">Active</span>
          </div>
          <ul class="check-list">
            <li>Attendance below 80% triggers review.</li>
            <li>Annual leave must be approved before 5 working days.</li>
            <li>Misconduct reports are routed to legal and HR.</li>
            <li>Payroll eligibility is validated against approved roster.</li>
          </ul>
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
      .list-stack { display: grid; gap: 0.75rem; margin-top: 1rem; }
      .row-item { display: flex; justify-content: space-between; align-items: center; padding: 0.8rem 0.9rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
      .check-list { margin: 1rem 0 0; padding-left: 1.25rem; display: grid; gap: 0.6rem; color: #475569; }
      .action-button { border: none; border-radius: 10px; padding: 0.7rem 1rem; font-weight: 600; cursor: pointer; background: #2563eb; color: #fff; }
      @media (max-width: 640px) { .section-header, .panel-header { flex-direction: column; align-items: flex-start; } }
    `
  ]
})
export class HRDashboardComponent {}
