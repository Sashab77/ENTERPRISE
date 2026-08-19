import { Component, OnInit } from '@angular/core';
import { HttpService } from '../../services/http.service';

@Component({
  selector: 'app-employee-dashboard',
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent implements OnInit {
  profile = { first_name: '', last_name: '', email: '' };
  leave = { leave_type: 'annual', start_date: '', end_date: '', notes: '' };
  misconduct = { title: '', description: '' };
  employeeId: number | null = null;
  status = '';

  constructor(private http: HttpService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile() {
    this.http.get<any[]>('/employees').subscribe({
      next: (employees) => {
        const employee = employees?.[0];
        if (!employee) return;
        this.employeeId = employee.id;
        this.profile = {
          first_name: employee.first_name || '',
          last_name: employee.last_name || '',
          email: employee.email || ''
        };
      },
      error: (err) => {
        console.error('Failed to load employee profile', err);
        this.status = 'Unable to load employee profile.';
      }
    });
  }

  onSaveProfile() {
    if (!this.employeeId) return;

    this.http.put(`/employees/${this.employeeId}`, {
      first_name: this.profile.first_name,
      last_name: this.profile.last_name
    }).subscribe({
      next: () => {
        this.status = 'Profile updated successfully.';
      },
      error: (err) => {
        console.error('Profile update failed', err);
        this.status = 'Profile update failed.';
      }
    });
  }

  onRequestLeave() {
    if (!this.employeeId) return;

    this.http.post('/leaves/apply', {
      employee_id: this.employeeId,
      leave_type: this.leave.leave_type,
      start_date: this.leave.start_date,
      end_date: this.leave.end_date,
      notes: this.leave.notes
    }).subscribe({
      next: () => {
        this.status = 'Leave request submitted.';
      },
      error: (err) => {
        console.error('Leave request failed', err);
        this.status = 'Leave request failed.';
      }
    });
  }

  onReportMisconduct() {
    this.http.post('/reports/crime_alert', {
      branch_id: 1,
      title: this.misconduct.title,
      description: this.misconduct.description,
      severity: 'medium'
    }).subscribe({
      next: () => {
        this.status = 'Misconduct report submitted.';
      },
      error: (err) => {
        console.error('Misconduct report failed', err);
        this.status = 'Misconduct report failed.';
      }
    });
  }

  onUploadFile(event: any) {
    const file = event.target.files?.[0];
    if (!file || !this.employeeId) return;

    const fd = new FormData();
    fd.append('file', file, file.name);
    fd.append('type', 'document');

    this.http.postForm(`/employees/${this.employeeId}/attachments`, fd).subscribe({
      next: () => {
        this.status = 'Document uploaded successfully.';
      },
      error: (err) => {
        console.error('Upload failed', err);
        this.status = 'Document upload failed.';
      }
    });
  }

  onDownloadPayslip() {
    this.http.downloadBlob('/payslips/1/download').subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'payslip.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Payslip download failed', err);
        this.status = 'Payslip download failed.';
      }
    });
  }
}
