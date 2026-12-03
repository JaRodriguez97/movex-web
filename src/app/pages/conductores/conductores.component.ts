import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-conductores',
  templateUrl: './conductores.component.html',
  styleUrls: ['./conductores.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ConductoresComponent implements OnInit {
  private adminService = inject(AdminService);

  drivers: any[] = [];
  stats: any = {
    drivers: { total: 0, pending: 0, active: 0, rejected: 0, suspended: 0 },
    clients: { total: 0 }
  };

  currentFilter: string = 'all';
  selectedDriver: any = null;

  rejectionReason: string = '';
  suspensionObservations: string = '';
  vehiclePlate: string = '';
  vehicleColor: string = '';

  isLoading: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  backendUrl: string = environment.apiUrl.replace('/api', '');

  ngOnInit() {
    this.loadStats();
    this.loadDrivers();
  }

  loadStats() {
    this.adminService.getStats().subscribe({
      next: (res) => this.stats = res,
      error: (err) => console.error('Error al cargar estadísticas', err)
    });
  }

  loadDrivers(status?: string) {
    this.isLoading = true;
    this.errorMessage = null;
    this.adminService.getDrivers(status).subscribe({
      next: (res) => {
        this.drivers = res;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar conductores. Por favor intenta de nuevo.';
        this.isLoading = false;
      }
    });
  }

  setFilter(filter: string) {
    this.currentFilter = filter;
    this.selectedDriver = null;
    if (filter === 'all')
      this.loadDrivers();
    else
      this.loadDrivers(filter);

  }

  selectDriver(driver: any) {
    this.selectedDriver = driver;
    this.rejectionReason = '';
    this.suspensionObservations = '';
    this.vehiclePlate = '';
    this.vehicleColor = '';
    this.errorMessage = null;
    this.successMessage = null;
  }

  approveDriver(driverId: string) {
    if (!this.vehiclePlate.trim()) {
      this.errorMessage = 'Debe proporcionar la placa del vehículo para aprobar al conductor';
      return;
    }
    if (!this.vehicleColor.trim()) {
      this.errorMessage = 'Debe proporcionar el color del vehículo para aprobar al conductor';
      return;
    }
    this.errorMessage = null;
    this.successMessage = null;
    this.adminService.approveDriver(driverId, this.vehiclePlate, this.vehicleColor).subscribe({
      next: (res) => {
        this.successMessage = 'Conductor aprobado correctamente';
        this.vehiclePlate = '';
        this.vehicleColor = '';
        this.loadStats();
        this.setFilter(this.currentFilter);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al aprobar conductor';
      }
    });
  }

  rejectDriver(driverId: string) {
    if (!this.rejectionReason.trim()) {
      this.errorMessage = 'Debe proporcionar un motivo de rechazo';
      return;
    }
    this.errorMessage = null;
    this.successMessage = null;
    this.adminService.rejectDriver(driverId, this.rejectionReason).subscribe({
      next: (res) => {
        this.successMessage = 'Conductor rechazado correctamente';
        this.rejectionReason = '';
        this.loadStats();
        this.setFilter(this.currentFilter);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al rechazar conductor';
      }
    });
  }

  suspendDriver(driverId: string) {
    if (!this.suspensionObservations.trim()) {
      this.errorMessage = 'Debe proporcionar observaciones para la suspensión';
      return;
    }
    this.errorMessage = null;
    this.successMessage = null;
    this.adminService.suspendDriver(driverId, this.suspensionObservations).subscribe({
      next: (res) => {
        this.successMessage = 'Conductor suspendido correctamente';
        this.suspensionObservations = '';
        this.loadStats();
        this.setFilter(this.currentFilter);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al suspender conductor';
      }
    });
  }

  reactivateDriver(driverId: string) {
    this.errorMessage = null;
    this.successMessage = null;
    this.adminService.reactivateDriver(driverId).subscribe({
      next: (res) => {
        this.successMessage = 'Conductor reactivado correctamente';
        this.loadStats();
        this.setFilter(this.currentFilter);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al reactivar conductor';
      }
    });
  }

  getDocumentUrl(docPath: string): string {
    if (!docPath) return '';
    if (docPath.startsWith('http')) return docPath;
    return `${this.backendUrl}${docPath}`;
  }

  getDocumentLabel(type: string): string {
    switch (type) {
      case 'ID_DOCUMENT': return 'Documento de Identidad';
      case 'DRIVER_LICENSE': return 'Licencia de Conducción';
      case 'VEHICLE_CARD': return 'Tarjeta de Propiedad';
      case 'SOAT': return 'SOAT';
      case 'TECHNICAL_REVIEW': return 'Tecnomecánica';
      case 'BICYCLE_SERIAL': return 'Serial de Bicicleta';
      case 'TAXI_LICENSE': return 'Licencia Especial de Taxista';
      default: return type;
    }
  }

  getVehicleTypeLabel(type: string): string {
    switch (type) {
      case 'CAR': return 'Automóvil Particular';
      case 'MOTORCYCLE': return 'Motocicleta';
      case 'BICYCLE': return 'Bicicleta';
      case 'TRUCK': return 'Camión';
      case 'TAXI': return 'Taxi';
      default: return type || 'No registrado';
    }
  }

  getServiceTypeLabel(type: string): string {
    switch (type) {
      case 'DELIVERY': return 'Mensajería / Domicilios';
      case 'TRANSPORT': return 'Transporte de Pasajeros';
      default: return type || 'No registrado';
    }
  }
}
