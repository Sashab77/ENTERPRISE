import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FileUploadService {
  constructor(private http: HttpService) {}

  uploadInvoice(file: File): Observable<any> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    // expect caller to append order_id if needed before calling helper
    return this.http.postForm('/invoices', fd);
  }

  uploadInvoiceForOrder(file: File, orderId: number): Observable<any> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    fd.append('order_id', String(orderId));
    return this.http.postForm('/invoices', fd);
  }

  uploadEmployeeAttachment(employeeId: number, file: File): Observable<any> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    return this.http.postForm(`/employees/${employeeId}/attachments`, fd);
  }
}
