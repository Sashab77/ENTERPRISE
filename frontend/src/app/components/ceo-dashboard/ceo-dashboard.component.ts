import { Component } from '@angular/core';

@Component({
  selector: 'app-ceo-dashboard',
  template: `
    <div class="dashboard-shell">
      <div class="section-header">
        <div>
          <p class="eyebrow">Executive view</p>
          <h2>CEO Dashboard</h2>
        </div>
        <button class="action-button">Export report</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card accent-blue">
          <span>Sales</span>
          <strong>$1.24M</strong>
          <small>+12.4% vs last month</small>
        </div>
        <div class="stat-card accent-amber">
          <span>Attendance</span>
          <strong>94.6%</strong>
          <small>Across all branches</small>
        </div>
        <div class="stat-card accent-green">
          <span>Alerts</span>
          <strong>3</strong>
          <small>Crime and HR flags</small>
        </div>
      </div>

      <div class="two-column-grid">
        <section class="panel">
          <div class="panel-header">
            <h3>Branch sales</h3>
            <span class="status-badge neutral">Live</span>
          </div>
          <div class="chart-bars" aria-label="Branch sales chart">
            <div class="bar-group"><span class="bar" style="height: 52%"></span><label>North</label></div>
            <div class="bar-group"><span class="bar" style="height: 68%"></span><label>West</label></div>
            <div class="bar-group"><span class="bar" style="height: 72%"></span><label>Central</label></div>
            <div class="bar-group"><span class="bar" style="height: 58%"></span><label>Airport</label></div>
            <div class="bar-group"><span class="bar" style="height: 84%"></span><label>South</label></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Recent alerts</h3>
            <span class="status-badge warning">Needs review</span>
          </div>
          <div class="alert-list">
            <div class="alert-row"><strong>HR event</strong><span>2 new onboarding cases</span></div>
            <div class="alert-row"><strong>Attendance anomaly</strong><span>North Point below target</span></div>
            <div class="alert-row"><strong>Crime alert</strong><span>Supplier dispute escalated</span></div>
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
      .chart-bars { height: 220px; display: flex; align-items: flex-end; justify-content: space-between; gap: 0.75rem; padding-top: 1rem; }
      .bar-group { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.5rem; min-height: 100%; }
      .bar { display: block; width: 100%; max-width: 42px; border-radius: 10px 10px 0 0; background: linear-gradient(180deg, #60a5fa 0%, #2563eb 100%); }
      .bar-group label { color: #64748b; font-size: 0.75rem; }
      .alert-list { display: grid; gap: 0.75rem; margin-top: 1rem; }
      .alert-row { display: flex; flex-direction: column; gap: 0.25rem; padding: 0.8rem; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
      .alert-row strong { font-size: 0.95rem; }
      .alert-row span { color: #64748b; }
      .action-button { border: none; border-radius: 10px; padding: 0.7rem 1rem; font-weight: 600; cursor: pointer; background: #2563eb; color: #fff; }
      @media (max-width: 640px) { .section-header, .panel-header { flex-direction: column; align-items: flex-start; } }
    `
  ]
})
export class CEODashboardComponent {}
