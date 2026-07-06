import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval, switchMap, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ActiveDriver {
  driverProfileId: string;
  userId: string;
  firstName: string;
  lastName: string;
  vehicleType: string;
  currentLat: number | null;
  currentLng: number | null;
  status: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class DriverTrackingService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin`;

  /** Get all approved/available/busy drivers with their current positions */
  getActiveDriversWithLocation(): Observable<ActiveDriver[]> {
    return this.http.get<ActiveDriver[]>(`${this.apiUrl}/drivers/active-locations`);
  }

  /** Poll active drivers every N seconds */
  pollActiveDrivers(intervalMs = 15000): Observable<ActiveDriver[]> {
    return interval(intervalMs).pipe(
      switchMap(() => this.getActiveDriversWithLocation()),
      shareReplay(1)
    );
  }
}
