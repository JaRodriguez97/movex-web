import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RechargePaymentMethod {
  id: string;
  name: string;
  entity: string;
  accountNumber: string;
  accountType: string;
  holderName: string;
  holderDocumentType: string | null;
  holderDocumentNumber: string | null;
  instructions: string | null;
  isActive: boolean;
}

export interface DriverRecharge {
  id: string;
  amount: number;
  paymentReference: string | null;
  receiptFileUrl: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNotes: string | null;
  driverNotes?: string | null;
  transferDate: string;
  createdAt: string;
  paymentMethod?: RechargePaymentMethod;
  driverProfile?: {
    id: string;
    userId: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      profilePhotoUrl: string | null;
    };
    vehicles?: Array<{
      plate: string;
    }>;
  };
}

@Injectable({
  providedIn: 'root'
})
export class RecargasService {
  private http = inject(HttpClient);
  private rechargesUrl = `${environment.apiUrl}/recharges`;
  private paymentMethodsUrl = `${environment.apiUrl}/payment-methods`;

  getRecharges(filters?: {
    status?: string;
    driverId?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Observable<DriverRecharge[]> {
    let params = new HttpParams();
    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.driverId) params = params.set('driverId', filters.driverId);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder);
    }
    return this.http.get<DriverRecharge[]>(this.rechargesUrl, { params });
  }

  approveRecharge(id: string): Observable<any> {
    return this.http.patch<any>(`${this.rechargesUrl}/${id}/approve`, {});
  }

  rejectRecharge(id: string, reason: string): Observable<any> {
    return this.http.patch<any>(`${this.rechargesUrl}/${id}/reject`, { reason });
  }

  getPaymentMethods(): Observable<RechargePaymentMethod[]> {
    return this.http.get<RechargePaymentMethod[]>(this.paymentMethodsUrl);
  }

  createPaymentMethod(data: Partial<RechargePaymentMethod>): Observable<RechargePaymentMethod> {
    return this.http.post<RechargePaymentMethod>(this.paymentMethodsUrl, data);
  }

  updatePaymentMethod(id: string, data: Partial<RechargePaymentMethod>): Observable<RechargePaymentMethod> {
    return this.http.put<RechargePaymentMethod>(`${this.paymentMethodsUrl}/${id}`, data);
  }

  deletePaymentMethod(id: string): Observable<any> {
    return this.http.delete<any>(`${this.paymentMethodsUrl}/${id}`);
  }
}
