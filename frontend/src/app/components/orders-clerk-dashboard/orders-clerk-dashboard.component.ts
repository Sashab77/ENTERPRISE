import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';

@Component({
  selector: 'app-orders-clerk-dashboard',
  templateUrl: './orders-clerk-dashboard.component.html',
  styleUrls: ['./orders-clerk-dashboard.component.css']
})
export class OrdersClerkDashboardComponent implements OnInit {
  orders: any[] = [];
  feedbackMap: { [key: number]: string } = {};
  pendingCount = 0;
  approvedCount = 0;
  declinedCount = 0;

  constructor(private http: HttpService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.http.get<any[]>('/orders').subscribe({
      next: (items) => {
        this.orders = items || [];
        this.pendingCount = this.orders.filter((o) => !o.status || o.status === 'pending').length;
        this.approvedCount = this.orders.filter((o) => o.status === 'approved').length;
        this.declinedCount = this.orders.filter((o) => o.status === 'declined').length;
      },
      error: (err) => console.error('Orders load failed', err)
    });
  }

  decideOrder(orderId: number, action: 'approve' | 'decline') {
    const endpoint = action === 'approve' ? `/orders/${orderId}/approve` : `/orders/${orderId}/decline`;
    const payload = action === 'decline' ? { reason: this.feedbackMap[orderId] || 'Not approved' } : {};

    this.http.post(endpoint, payload).subscribe({
      next: () => this.loadOrders(),
      error: (err) => console.error(`Order ${action} failed`, err)
    });
  }
}
