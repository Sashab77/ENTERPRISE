import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class HttpService {
  // Use relative URLs so the app works from any server (XAMPP, dev server, etc.)
  baseUrl = '';

  constructor(private http: HttpClient, private auth: AuthService) {}

  loginAsFounder(): Observable<any> {
    const token = this.auth.getToken();
    if (token) {
      return of({ token });
    }

    return this.http.post<any>(this.baseUrl + '/auth/login', {
      email: 'founder@enterprise.local',
      password: 'founder_password'
    }).pipe(
      tap((res) => {
        if (res && res.token) {
          this.auth.setToken(res.token);
        }
      })
    );
  }

  private ensureAuthenticated(): Observable<void> {
    return this.loginAsFounder().pipe(
      switchMap(() => of(void 0))
    );
  }

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    let headers = new HttpHeaders();
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }

  get<T>(path: string, params?: any): Observable<T> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.get<T>(this.baseUrl + path, { headers: this.headers(), params }))
    );
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.post<T>(this.baseUrl + path, body, { headers: this.headers() }))
    );
  }

  postForm<T>(path: string, formData: FormData): Observable<T> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.post<T>(this.baseUrl + path, formData, { headers: this.headers() }))
    );
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.put<T>(this.baseUrl + path, body, { headers: this.headers() }))
    );
  }

  delete<T>(path: string): Observable<T> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.delete<T>(this.baseUrl + path, { headers: this.headers() }))
    );
  }

  downloadBlob(path: string): Observable<Blob> {
    return this.ensureAuthenticated().pipe(
      switchMap(() => this.http.get(this.baseUrl + path, { headers: this.headers(), responseType: 'blob' as const }))
    );
  }
}
