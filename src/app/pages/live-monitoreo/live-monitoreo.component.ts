import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TrackingMapComponent } from '../../shared/tracking-map/tracking-map.component';
import { AdminService } from '../../core/services/admin.service';
import {
  RecargasService,
  DriverRecharge,
} from '../../core/services/recargas.service';
import {
  DriverTrackingService,
  ActiveDriver,
} from '../../core/services/driver-tracking.service';
import { environment } from '../../../environments/environment';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-live-monitoreo',
  templateUrl: './live-monitoreo.component.html',
  styleUrls: ['./live-monitoreo.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TrackingMapComponent],
})
export class LiveMonitoreoComponent implements OnInit, OnDestroy {
  private adminService = inject(AdminService);
  private recargasService = inject(RecargasService);
  private trackingService = inject(DriverTrackingService);
  private cdr = inject(ChangeDetectorRef);

  stats: any = {
    drivers: { total: 0, pending: 0, active: 0, rejected: 0, suspended: 0 },
    clients: { total: 0 },
    services: { total: 0, completed: 0 },
  };

  pendingDrivers: any[] = [];
  pendingRecharges: DriverRecharge[] = [];
  activeDrivers: ActiveDriver[] = [];

  loadingStats = true;
  loadingDrivers = true;
  loadingRecharges = true;

  // Modals state
  selectedDriverDocs: any = null;
  selectedRechargeImage: string | null = null;

  // Driver action modal
  driverActionModal: {
    isOpen: boolean;
    type: 'approve' | 'reject';
    driver: any;
    plate: string;
    color: string;
    reason: string;
    submitting: boolean;
  } = {
    isOpen: false,
    type: 'approve',
    driver: null,
    plate: '',
    color: '',
    reason: '',
    submitting: false,
  };

  // Recharge action modal
  rechargeActionModal: {
    isOpen: boolean;
    type: 'reject';
    recharge: DriverRecharge | null;
    reason: string;
    submitting: boolean;
  } = {
    isOpen: false,
    type: 'reject',
    recharge: null,
    reason: '',
    submitting: false,
  };

  backendUrl: string = environment.apiUrl.replace('/api', '');
  private refreshSub: Subscription | null = null;

  ngOnInit() {
    this.loadAll();
    // Auto-refresh every 20 seconds
    this.refreshSub = interval(20000).subscribe(() => {
      this.loadAll(false);
    });
  }

  ngOnDestroy() {
    this.refreshSub?.unsubscribe();
  }

  loadAll(showLoading = true) {
    if (showLoading) {
      this.loadingStats = true;
      this.loadingDrivers = true;
      this.loadingRecharges = true;
    }

    this.adminService.getStats().subscribe({
      next: (res) => {
        this.stats = res;
        this.loadingStats = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingStats = false;
      },
    });

    this.adminService.getDrivers('PENDING').subscribe({
      next: (drivers) => {
        this.pendingDrivers = drivers || [];
        this.loadingDrivers = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingDrivers = false;
      },
    });

    this.recargasService.getRecharges({ status: 'PENDING' }).subscribe({
      next: (recharges) => {
        this.pendingRecharges = recharges || [];
        this.loadingRecharges = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingRecharges = false;
      },
    });

    this.trackingService.getActiveDriversWithLocation().subscribe({
      next: (drivers) => {
        this.activeDrivers = drivers || [];
        this.cdr.detectChanges();
      },
    });
  }

  get activeDriversCount(): number {
    if (this.activeDrivers.length > 0) return this.activeDrivers.length;
    return this.stats?.drivers?.active || 0;
  }

  get completedServicesCount(): number {
    return this.stats?.services?.completed || this.stats?.services?.total || 0;
  }

  get fleetTransitPercentage(): number {
    if (this.activeDrivers.length === 0) return 0;
    const busy = this.activeDrivers.filter((d) => d.status === 'BUSY').length;
    return Math.round((busy / this.activeDrivers.length) * 100);
  }

  get fleetAvailablePercentage(): number {
    if (this.activeDrivers.length === 0) return 0;
    const avail = this.activeDrivers.filter(
      (d) => d.status === 'AVAILABLE',
    ).length;
    return Math.round((avail / this.activeDrivers.length) * 100);
  }

  getBackendUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${this.backendUrl}${path}`;
  }

  // --- Driver Actions ---
  openApproveDriver(driver: any) {
    this.driverActionModal = {
      isOpen: true,
      type: 'approve',
      driver,
      plate: driver.driverProfile?.vehicles?.[0]?.plate || '',
      color: driver.driverProfile?.vehicles?.[0]?.color || '',
      reason: '',
      submitting: false,
    };
  }

  openRejectDriver(driver: any) {
    this.driverActionModal = {
      isOpen: true,
      type: 'reject',
      driver,
      plate: '',
      color: '',
      reason: '',
      submitting: false,
    };
  }

  closeDriverModal() {
    this.driverActionModal.isOpen = false;
  }

  confirmDriverAction() {
    const { type, driver, plate, color, reason } = this.driverActionModal;
    if (!driver) return;

    this.driverActionModal.submitting = true;

    if (type === 'approve') {
      this.adminService.approveDriver(driver.id, plate, color).subscribe({
        next: () => {
          this.driverActionModal.isOpen = false;
          this.loadAll(false);
        },
        error: (err) => {
          alert(err?.error?.message || 'Error al aprobar conductor');
          this.driverActionModal.submitting = false;
        },
      });
    } else {
      if (!reason.trim()) {
        alert('Debes ingresar el motivo de rechazo');
        this.driverActionModal.submitting = false;
        return;
      }
      this.adminService.rejectDriver(driver.id, reason).subscribe({
        next: () => {
          this.driverActionModal.isOpen = false;
          this.loadAll(false);
        },
        error: (err) => {
          alert(err?.error?.message || 'Error al rechazar conductor');
          this.driverActionModal.submitting = false;
        },
      });
    }
  }

  viewDriverDocs(driver: any) {
    this.selectedDriverDocs = driver;
  }

  closeDriverDocs() {
    this.selectedDriverDocs = null;
  }

  // --- Recharge Actions ---
  approveRecharge(recharge: DriverRecharge) {
    if (
      confirm(
        `¿Aprobar recarga de $${recharge.amount.toLocaleString()} para el conductor?`,
      )
    ) {
      this.recargasService.approveRecharge(recharge.id).subscribe({
        next: () => {
          this.loadAll(false);
        },
        error: (err) => {
          alert(err?.error?.message || 'Error al aprobar recarga');
        },
      });
    }
  }

  openRejectRecharge(recharge: DriverRecharge) {
    this.rechargeActionModal = {
      isOpen: true,
      type: 'reject',
      recharge,
      reason: '',
      submitting: false,
    };
  }

  closeRechargeModal() {
    this.rechargeActionModal.isOpen = false;
  }

  confirmRejectRecharge() {
    const { recharge, reason } = this.rechargeActionModal;
    if (!recharge || !reason.trim()) {
      alert('Debes ingresar el motivo del rechazo');
      return;
    }
    this.rechargeActionModal.submitting = true;
    this.recargasService.rejectRecharge(recharge.id, reason).subscribe({
      next: () => {
        this.rechargeActionModal.isOpen = false;
        this.loadAll(false);
      },
      error: (err) => {
        alert(err?.error?.message || 'Error al rechazar recarga');
        this.rechargeActionModal.submitting = false;
      },
    });
  }

  zoomImage(imageUrl: string | null) {
    if (imageUrl) {
      this.selectedRechargeImage = this.getBackendUrl(imageUrl);
    }
  }

  closeZoomImage() {
    this.selectedRechargeImage = null;
  }
}
