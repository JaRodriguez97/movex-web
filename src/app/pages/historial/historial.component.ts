import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  HistoryService,
  ServiceHistoryItem,
} from '../../core/services/history.service';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.component.html',
  styleUrls: ['./historial.component.scss'],
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
})
export class HistorialComponent implements OnInit {
  private historyService = inject(HistoryService);

  services: ServiceHistoryItem[] = [];
  filteredServices: ServiceHistoryItem[] = [];
  loading: boolean = true;

  // Unique lists for filtering
  drivers: any[] = [];
  customers: any[] = [];

  // Filter values
  selectedStatus: string = '';
  selectedType: string = '';
  selectedDriverId: string = '';
  selectedCustomerId: string = '';
  startDate: string = '';
  endDate: string = '';

  // Selected service detail for route modal
  selectedServiceDetail: ServiceHistoryItem | null = null;
  selectedRouteDetail: any = null;
  loadingRoute: boolean = false;

  // Stats
  completedCount: number = 0;
  cancelledCount: number = 0;
  totalEarnings: number = 0;
  averageTime: string = '0 min';

  ngOnInit() {
    this.loadInitialData();
  }

  loadInitialData() {
    this.loading = true;
    // Get all services to extract drivers and customers first
    this.historyService.getHistory().subscribe({
      next: (allServices) => {
        // Extract unique drivers and customers
        const driversMap = new Map();
        const customersMap = new Map();
        allServices.forEach((s) => {
          if (s.driver) {
            driversMap.set(
              s.driver.id,
              `${s.driver.firstName} ${s.driver.lastName}`,
            );
          }
          if (s.customer) {
            customersMap.set(
              s.customer.id,
              `${s.customer.firstName} ${s.customer.lastName}`,
            );
          }
        });

        this.drivers = Array.from(driversMap.entries()).map(([id, name]) => ({
          id,
          name,
        }));
        this.customers = Array.from(customersMap.entries()).map(
          ([id, name]) => ({ id, name }),
        );

        // Now load with selected filters
        this.loadHistory();
      },
      error: (err) => {
        console.error('Error loading initial history data:', err);
        this.loading = false;
      },
    });
  }

  loadHistory() {
    this.loading = true;
    const filters: any = {};
    if (this.selectedStatus) filters.status = this.selectedStatus;
    if (this.selectedType) filters.serviceType = this.selectedType;
    if (this.selectedDriverId) filters.driverId = this.selectedDriverId;
    if (this.selectedCustomerId) filters.customerId = this.selectedCustomerId;
    if (this.startDate) filters.startDate = this.startDate;
    if (this.endDate) filters.endDate = this.endDate;

    this.historyService.getHistory(filters).subscribe({
      next: (data) => {
        this.services = data;
        this.filteredServices = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading service history:', err);
        this.loading = false;
      },
    });
  }

  calculateStats() {
    this.completedCount = this.services.filter(
      (s) => s.status === 'COMPLETED',
    ).length;
    this.cancelledCount = this.services.filter(
      (s) => s.status === 'CANCELLED',
    ).length;
    this.totalEarnings = this.services
      .filter((s) => s.status === 'COMPLETED')
      .reduce((sum, s) => sum + (s.finalPrice ? Number(s.finalPrice) : 0), 0);

    const completedServices = this.services.filter(
      (s) => s.status === 'COMPLETED' && s.startedAt && s.completedAt,
    );
    if (completedServices.length > 0) {
      let totalMins = 0;
      completedServices.forEach((s) => {
        const start = new Date(s.startedAt!).getTime();
        const end = new Date(s.completedAt!).getTime();
        totalMins += (end - start) / 60000;
      });
      const avg = Math.round(totalMins / completedServices.length);
      this.averageTime = `${avg} min`;
    } else {
      this.averageTime = 'N/A';
    }
  }

  onFilterChange() {
    this.loadHistory();
  }

  clearFilters() {
    this.selectedStatus = '';
    this.selectedType = '';
    this.selectedDriverId = '';
    this.selectedCustomerId = '';
    this.startDate = '';
    this.endDate = '';
    this.loadHistory();
  }

  viewRoute(service: ServiceHistoryItem) {
    this.selectedServiceDetail = service;
    this.loadingRoute = true;
    this.selectedRouteDetail = null;

    this.historyService.getRouteById(service.id).subscribe({
      next: (route) => {
        this.selectedRouteDetail = route;
        this.loadingRoute = false;
      },
      error: (err) => {
        console.error('Error fetching route:', err);
        this.loadingRoute = false;
      },
    });
  }

  closeModal() {
    this.selectedServiceDetail = null;
    this.selectedRouteDetail = null;
  }

  // Helper calculation functions for UI
  calculateDistance(lat1: any, lon1: any, lat2: any, lon2: any): string {
    if (lat1 == null || lon1 == null || lat2 == null || lon2 == null)
      return 'N/A';
    const R = 6371; // Radius of the earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return `${Math.round(d * 100) / 100} km`;
  }

  getTravelTime(startedAt: any, completedAt: any): string {
    if (!startedAt || !completedAt) return 'N/A';
    const start = new Date(startedAt).getTime();
    const end = new Date(completedAt).getTime();
    const diffMs = end - start;
    if (diffMs <= 0) return '0 min';
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) {
      return `${hrs}h ${mins % 60}m`;
    }
    return `${mins} min`;
  }
}
