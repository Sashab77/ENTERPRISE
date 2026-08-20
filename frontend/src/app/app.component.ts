import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-shell min-vh-100">
      <header class="border-bottom bg-white shadow-sm">
        <div class="container-fluid container-xl py-3">
          <div class="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div>
              <div class="text-uppercase text-muted fw-semibold ls-1">Enterprise Suite</div>
              <h1 class="h4 mb-0 text-dark">Executive Dashboard</h1>
            </div>

            <nav class="d-flex flex-wrap gap-2 align-items-center" aria-label="Main navigation">
              <a routerLink="/employee" routerLinkActive="active" class="nav-link">Employee</a>
              <a routerLink="/branch-manager" routerLinkActive="active" class="nav-link">Branch</a>
              <a routerLink="/hr" routerLinkActive="active" class="nav-link">HR</a>
              <a routerLink="/accounts" routerLinkActive="active" class="nav-link">Accounts</a>
              <a routerLink="/chief-accounts" routerLinkActive="active" class="nav-link">Chief Accounts</a>
              <a routerLink="/orders-clerk" routerLinkActive="active" class="nav-link">Orders</a>
              <a routerLink="/ceo" routerLinkActive="active" class="nav-link">CEO</a>
              <a routerLink="/founder" routerLinkActive="active" class="nav-link">Founder</a>
            </nav>
          </div>
        </div>
      </header>

      <main class="container-fluid container-xl py-4 py-lg-5">
        <div class="content-wrapper">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `
})
export class AppComponent {}
