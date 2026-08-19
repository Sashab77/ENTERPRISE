import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';
import { FileUploadService } from '../../services/file-upload.service';

@Component({
  selector: 'app-branch-manager-dashboard',
  templateUrl: './branch-manager-dashboard.component.html',
  styleUrls: ['./branch-manager-dashboard.component.css']
})
export class BranchManagerDashboardComponent implements OnInit {
  employees: any[] = [];
  sales = { branch_id: 1, date: '', amount: 0, notes: '' };
  newEmployee = { first_name: '', last_name: '', national_id: '', branch_id: 1, sector_id: 1, role_id: 1 };
  selectedFile: File | null = null;
  orders: any[] = [];
  loading = false;
  error: string | null = null;
  selectedOrderId: number | null = null;

  constructor(private http: HttpService, private uploader: FileUploadService) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.loadOrders();
  }

  loadEmployees() {
    this.loading = true;
    this.error = null;
    this.http.get<any[]>('/employees').subscribe({
      next: (r) => { this.employees = r; this.loading = false; },
      error: (e) => { this.error = 'Failed loading employees'; console.error('load employees', e); this.loading = false; }
    });
  }

  enrollEmployee() {
    this.http.post('/employees', this.newEmployee).subscribe({
      next: () => {
        this.newEmployee = { first_name: '', last_name: '', national_id: '', branch_id: 1, sector_id: 1, role_id: 1 };
        this.loadEmployees();
      },
      error: (e) => {
        this.error = 'Employee enrollment failed';
        console.error('enroll employee', e);
      }
    });
  }

  submitDailySales() {
    this.loading = true;
    this.http.post('/reports/daily_sales', {
      branch_id: this.sales.branch_id,
      date: this.sales.date,
      sales_amount: this.sales.amount,
      notes: this.sales.notes
    }).subscribe({
      next: () => { this.loading = false; this.error = null; },
      error: (e) => { this.error = 'Submit failed'; console.error('daily sales', e); this.loading = false; }
    });
  }

  onFileChange(ev: any) {
    const f: File = ev.target.files?.[0];
    if (f) this.selectedFile = f;
  }

  uploadInvoice() {
    if (!this.selectedFile) return this.error = 'Select file first';
    if (!this.selectedOrderId) return this.error = 'Select order to attach invoice to';

    this.loading = true;
    this.uploader.uploadInvoiceForOrder(this.selectedFile, this.selectedOrderId).subscribe({
      next: () => { this.loading = false; this.error = null; this.loadOrders(); },
      error: (e) => { this.error = 'Upload failed'; console.error(e); this.loading = false; }
    });
  }

  createOrder() {
    const order = { branch_id: 1, amount: this.sales.amount || 0, notes: this.sales.notes || 'Sales order generated' };
    this.loading = true;
    this.http.post('/orders', order).subscribe({
      next: () => { this.loading = false; this.error = null; this.loadOrders(); },
      error: (e) => { this.error = 'Order failed'; console.error('create order', e); this.loading = false; }
    });
  }

  loadOrders() {
    this.loading = true;
    this.http.get<any[]>('/orders').subscribe({
      next: (r) => { this.orders = r; this.loading = false; },
      error: (e) => { this.error = 'Failed loading orders'; console.error('load orders', e); this.loading = false; }
    });
  }
}
