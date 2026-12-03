import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  RecargasService,
  DriverRecharge,
} from '../../core/services/recargas.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-recargas',
  templateUrl: './recargas.component.html',
  styleUrls: ['./recargas.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class RecargasComponent implements OnInit {
  private recargasService = inject(RecargasService);

  getBackendUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    const baseUrl = environment.apiUrl.replace('/api', '');
    return `${baseUrl}${path}`;
  }

  recharges: DriverRecharge[] = [];
  selectedStatus: 'PENDING' | 'APPROVED' | 'REJECTED' = 'PENDING';
  searchQuery = '';
  rejectReasons: { [key: string]: string } = {};

  // Stats
  stats = {
    totalApproved: 0,
    pendingCount: 0,
    averageTime: '8.4 min',
    bankStats: {
      Bancolombia: 0,
      Nequi: 0,
      Daviplata: 0,
    },
  };

  loading = false;

  ngOnInit() {
    this.loadRecharges();
  }

  loadRecharges() {
    this.loading = true;

    // Cargar con el estado seleccionado para mostrar en la lista principal
    this.recargasService
      .getRecharges({
        status: this.selectedStatus,
        search: this.searchQuery || undefined,
      })
      .subscribe({
        next: (data) => {
          this.recharges = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading recharges:', err);
          this.loading = false;
        },
      });

    // Cargar todas las del día para calcular las estadísticas globales
    this.recargasService.getRecharges().subscribe({
      next: (allData) => {
        this.calculateStats(allData);
      },
      error: (err) => {
        console.error('Error calculating statistics:', err);
      },
    });
  }

  calculateStats(data: DriverRecharge[]) {
    // 1. Filtrar aprobadas para total recaudado
    const approved = data.filter((r) => r.status === 'APPROVED');
    this.stats.totalApproved = approved.reduce(
      (sum, r) => sum + Number(r.amount),
      0,
    );

    // 2. Contar pendientes
    this.stats.pendingCount = data.filter((r) => r.status === 'PENDING').length;

    // 3. Calcular volumen por banco
    const totalCount = data.length;
    if (totalCount > 0) {
      const counts = { Bancolombia: 0, Nequi: 0, Daviplata: 0 };

      data.forEach((r) => {
        const bankName = r.paymentMethod?.name || r.paymentMethod?.entity || '';
        if (bankName.toLowerCase().includes('bancolombia')) {
          counts.Bancolombia++;
        } else if (bankName.toLowerCase().includes('nequi')) {
          counts.Nequi++;
        } else if (bankName.toLowerCase().includes('daviplata')) {
          counts.Daviplata++;
        }
      });

      this.stats.bankStats.Bancolombia = Math.round(
        (counts.Bancolombia / totalCount) * 100,
      );
      this.stats.bankStats.Nequi = Math.round(
        (counts.Nequi / totalCount) * 100,
      );
      this.stats.bankStats.Daviplata = Math.round(
        (counts.Daviplata / totalCount) * 100,
      );
    } else {
      this.stats.bankStats = { Bancolombia: 0, Nequi: 0, Daviplata: 0 };
    }
  }

  filterByStatus(status: 'PENDING' | 'APPROVED' | 'REJECTED') {
    this.selectedStatus = status;
    this.loadRecharges();
  }

  onSearchChange() {
    this.loadRecharges();
  }

  approve(recharge: DriverRecharge) {
    if (
      confirm(
        `¿Estás seguro de aprobar la recarga por $${recharge.amount.toLocaleString()} de ${recharge.driverProfile?.user.firstName}?`,
      )
    ) {
      this.recargasService.approveRecharge(recharge.id).subscribe({
        next: () => {
          alert('Recarga aprobada exitosamente');
          this.loadRecharges();
        },
        error: (err) => {
          alert(err.error?.message || 'Error al aprobar la recarga');
        },
      });
    }
  }

  reject(recharge: DriverRecharge, reason: string) {
    if (!reason || reason.trim() === '') {
      alert('Por favor especifica un motivo de rechazo.');
      return;
    }

    if (
      confirm(
        `¿Estás seguro de rechazar la recarga de ${recharge.driverProfile?.user.firstName}?`,
      )
    ) {
      this.recargasService.rejectRecharge(recharge.id, reason).subscribe({
        next: () => {
          alert('Recarga rechazada exitosamente');
          this.loadRecharges();
        },
        error: (err) => {
          alert(err.error?.message || 'Error al rechazar la recarga');
        },
      });
    }
  }
}
