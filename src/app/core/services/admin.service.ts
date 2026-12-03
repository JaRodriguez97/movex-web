import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin`;

  getDrivers(status?: string): Observable<any[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<any[]>(`${this.apiUrl}/drivers`, { params });
  }

  getDriver(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/drivers/${id}`);
  }

  approveDriver(id: string, plate: string, color: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/drivers/${id}/approve`, { plate, color });
  }

  rejectDriver(id: string, reason: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/drivers/${id}/reject`, { reason });
  }

  suspendDriver(id: string, observations: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/drivers/${id}/suspend`, { observations });
  }

  reactivateDriver(id: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/drivers/${id}/reactivate`, {});
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`);
  }
}
