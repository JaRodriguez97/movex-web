import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ServiceHistoryItem {
  id: string;
  customerId: string;
  driverId: string | null;
  serviceType: 'TRANSPORT' | 'DELIVERY';
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  referenceNotes?: string;
  estimatedPrice: number;
  finalPrice: number;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
  customer?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    profilePhotoUrl?: string;
  };
  driver?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    profilePhotoUrl?: string;
    driverProfile?: {
      vehicles?: Array<{
        id: string;
        brand?: string;
        model?: string;
        plate?: string;
        color?: string;
        vehicleType?:
          | 'MOTORCYCLE'
          | 'CAR'
          | 'VAN'
          | 'BICYCLE'
          | 'TRUCK'
          | 'TAXI';
        isActive?: boolean;
      }>;
    };
  };
}

export interface HistoryFilters {
  status?: string;
  serviceType?: string;
  customerId?: string;
  driverId?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable({
  providedIn: 'root',
})
export class HistoryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/history`;
  private routesUrl = `${environment.apiUrl}/routes`;

  getHistory(filters: HistoryFilters = {}): Observable<ServiceHistoryItem[]> {
    let params = new HttpParams();
    (Object.keys(filters) as Array<keyof HistoryFilters>).forEach((key) => {
      const val = filters[key];
      if (val !== undefined && val !== null && val !== '') {
        params = params.set(key, val);
      }
    });
    return this.http.get<ServiceHistoryItem[]>(this.apiUrl, { params });
  }

  getHistoryById(id: string): Observable<ServiceHistoryItem> {
    return this.http.get<ServiceHistoryItem>(`${this.apiUrl}/${id}`);
  }

  getRoutes(): Observable<any[]> {
    return this.http.get<any[]>(this.routesUrl);
  }

  getRouteById(id: string): Observable<any> {
    return this.http.get<any>(`${this.routesUrl}/${id}`);
  }
}
