import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServicesService } from '../../core/services/services.service';

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.component.html',
  styleUrls: ['./servicios.component.scss'],
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule]
})
export class ServiciosComponent implements OnInit {
  private servicesService = inject(ServicesService);

  services: any[] = [];
  filteredServices: any[] = [];
  loading: boolean = true;

  // Filter values
  selectedStatus: string = '';
  selectedType: string = '';
  startDate: string = '';
  endDate: string = '';

  // Stats
  activeCount: number = 0;
  totalToday: number = 0;
  totalEarningsToday: number = 0;
  averageTime: string = '45m';

  ngOnInit() {
    this.loadServices();
  }

  loadServices() {
    this.loading = true;
    const filters: any = {};
    if (this.selectedStatus) filters.status = this.selectedStatus;
    if (this.selectedType) filters.serviceType = this.selectedType;
    if (this.startDate) filters.startDate = this.startDate;
    if (this.endDate) filters.endDate = this.endDate;

    this.servicesService.getServices(filters).subscribe({
      next: (data) => {
        this.services = data;
        this.filteredServices = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading services in admin dashboard:', err);
        this.loading = false;
      }
    });
  }

  calculateStats() {
    // 1. Active count: PENDING, ACCEPTED, IN_PROGRESS
    this.activeCount = this.services.filter(s =>
      s.status === 'PENDING' || s.status === 'ACCEPTED' || s.status === 'IN_PROGRESS'
    ).length;

    // 2. Total today (based on date)
    const todayStr = new Date().toDateString();
    const servicesToday = this.services.filter(s =>
      s.createdAt && new Date(s.createdAt).toDateString() === todayStr
    );
    this.totalToday = servicesToday.length;

    // 3. Earnings today
    this.totalEarningsToday = servicesToday
      .filter(s => s.status === 'COMPLETED')
      .reduce((sum, s) => sum + (s.finalPrice ? Number(s.finalPrice) : 0), 0);
  }

  onFilterChange() {
    this.loadServices();
  }

  clearFilters() {
    this.selectedStatus = '';
    this.selectedType = '';
    this.startDate = '';
    this.endDate = '';
    this.loadServices();
  }
}
