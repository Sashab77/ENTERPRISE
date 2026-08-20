import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AppComponent } from './app.component';

// Import dashboard components lazily to isolate any DI issues
import { EmployeeDashboardComponent } from './components/employee-dashboard/employee-dashboard.component';
import { BranchManagerDashboardComponent } from './components/branch-manager-dashboard/branch-manager-dashboard.component';
import { HRDashboardComponent } from './components/hr-dashboard/hr-dashboard.component';
import { AccountsDashboardComponent } from './components/accounts-dashboard/accounts-dashboard.component';
import { OrdersClerkDashboardComponent } from './components/orders-clerk-dashboard/orders-clerk-dashboard.component';
import { CEODashboardComponent } from './components/ceo-dashboard/ceo-dashboard.component';
import { FounderDashboardComponent } from './components/founder-dashboard/founder-dashboard.component';
import { ChiefAccountsDashboardComponent } from './components/chief-accounts-dashboard/chief-accounts-dashboard.component';

@NgModule({
  declarations: [
    AppComponent,
    EmployeeDashboardComponent,
    BranchManagerDashboardComponent,
    HRDashboardComponent,
    AccountsDashboardComponent,
    OrdersClerkDashboardComponent,
    CEODashboardComponent,
    FounderDashboardComponent,
    ChiefAccountsDashboardComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    RouterModule.forRoot([
      { path: '', redirectTo: 'employee', pathMatch: 'full' },
      { path: 'employee', component: EmployeeDashboardComponent },
      { path: 'branch-manager', component: BranchManagerDashboardComponent },
      { path: 'hr', component: HRDashboardComponent },
      { path: 'accounts', component: AccountsDashboardComponent },
      { path: 'chief-accounts', component: ChiefAccountsDashboardComponent },
      { path: 'orders-clerk', component: OrdersClerkDashboardComponent },
      { path: 'ceo', component: CEODashboardComponent },
      { path: 'founder', component: FounderDashboardComponent }
    ], { errorHandler: (error) => { console.error('Route error:', error); } })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
