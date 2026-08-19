import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="min-h-screen bg-slate-100 text-slate-900">
      <header class="bg-white shadow-sm border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 py-4">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div class="text-xs uppercase tracking-[0.2em] text-slate-500">Enterprise Suite</div>
              <div class="text-xl font-semibold">Angular + Tailwind Dashboard</div>
            </div>
            <nav class="flex flex-wrap gap-2 text-sm">
              <a routerLink="/employee" class="nav-link">Employee</a>
              <a routerLink="/branch-manager" class="nav-link">Branch</a>
              <a routerLink="/hr" class="nav-link">HR</a>
              <a routerLink="/accounts" class="nav-link">Accounts</a>
              <a routerLink="/chief-accounts" class="nav-link">Chief Accounts</a>
              <a routerLink="/orders-clerk" class="nav-link">Orders</a>
              <a routerLink="/ceo" class="nav-link">CEO</a>
              <a routerLink="/founder" class="nav-link">Founder</a>
            </nav>
          </div>
        </div>
      </header>
      <main class="max-w-7xl mx-auto p-4 md:p-6">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .nav-link {
        display: inline-flex;
        align-items: center;
        padding: 0.5rem 0.8rem;
        background: #eff6ff;
        color: #1d4ed8;
        border-radius: 999px;
        text-decoration: none;
        font-weight: 600;
      }
      .nav-link:hover {
        background: #dbeafe;
      }
    `
  ]
})
export class AppComponent {}
