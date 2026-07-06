import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ElementRef, ViewChild, inject, PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';
import { DriverTrackingService, ActiveDriver } from '../../core/services/driver-tracking.service';

@Component({
  selector: 'app-tracking-map',
  templateUrl: './tracking-map.component.html',
  styleUrls: ['./tracking-map.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class TrackingMapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('trackingMapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private trackingService = inject(DriverTrackingService);

  private map: any = null;
  private markers: Map<string, any> = new Map();
  private pollSub: Subscription | null = null;
  private mapReady = false;

  drivers: ActiveDriver[] = [];
  isLoading = true;
  error: string | null = null;

  // Pasto, Nariño — center of operations
  private readonly defaultCenter: [number, number] = [-77.2800, 1.2136];
  private readonly defaultZoom = 13;

  ngOnInit() {
    // Load initial data
    this.loadDrivers();
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initMap();
    }
  }

  ngOnDestroy() {
    this.pollSub?.unsubscribe();
    this.map?.remove();
    this.map = null;
  }

  private async initMap() {
    if (!this.mapContainer?.nativeElement) return;

    const maplibre = await import('maplibre-gl');
    const MapLibreMap = maplibre.Map;

    this.map = new MapLibreMap({
      container: this.mapContainer.nativeElement,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '&copy; OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm',
            minzoom: 0,
            maxzoom: 19
          }
        ]
      },
      center: this.defaultCenter,
      zoom: this.defaultZoom,
      attributionControl: false,
    });

    this.map.on('load', () => {
      this.mapReady = true;
      this.renderMarkers(this.drivers);
      // Start polling after map is ready
      this.startPolling();
    });
  }

  private loadDrivers() {
    this.isLoading = true;
    this.trackingService.getActiveDriversWithLocation().subscribe({
      next: (data) => {
        this.drivers = data;
        this.isLoading = false;
        if (this.mapReady) this.renderMarkers(data);
      },
      error: () => {
        this.error = 'No se pudo cargar la ubicación de conductores.';
        this.isLoading = false;
      },
    });
  }

  private startPolling() {
    this.pollSub = this.trackingService.pollActiveDrivers(15000).subscribe({
      next: (data: ActiveDriver[]) => {
        this.drivers = data;
        this.renderMarkers(data);
      },
    });
  }

  private async renderMarkers(drivers: ActiveDriver[]) {
    if (!this.map || !this.mapReady) return;

    const maplibre = await import('maplibre-gl');
    const Marker = maplibre.Marker;
    const Popup = maplibre.Popup;

    // Track which driver IDs we get this cycle
    const activeIds = new Set(drivers.map(d => d.driverProfileId));

    // Remove markers no longer in the list
    this.markers.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        marker.remove();
        this.markers.delete(id);
      }
    });

    // Add or update markers
    for (const driver of drivers) {
      if (!driver.currentLat || !driver.currentLng) continue;
      const lngLat: [number, number] = [driver.currentLng, driver.currentLat];

      if (this.markers.has(driver.driverProfileId)) {
        this.markers.get(driver.driverProfileId).setLngLat(lngLat);
      } else {
        const el = this.createMarkerEl(driver);
        const popup = new Popup({ offset: 25, closeButton: false }).setHTML(
          `<div style="font-family:Inter,sans-serif;font-size:12px;color:#fff;background:#1a1d23;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
            <strong style="color:#C5F6ED">${driver.firstName} ${driver.lastName}</strong><br>
            <span style="color:#888">${driver.vehicleType} · ${driver.status}</span>
          </div>`
        );
        const marker = new Marker({ element: el })
          .setLngLat(lngLat)
          .setPopup(popup)
          .addTo(this.map);
        this.markers.set(driver.driverProfileId, marker);
      }
    }
  }

  private createMarkerEl(driver: ActiveDriver): HTMLElement {
    const el = document.createElement('div');
    el.className = 'tracking-marker';
    const isBusy = driver.status === 'BUSY';
    el.innerHTML = `
      <div style="
        width: 32px; height: 32px; border-radius: 50%;
        background: ${isBusy ? '#f59e0b' : '#C5F6ED'};
        border: 2px solid white;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 0 0 3px ${isBusy ? 'rgba(245,158,11,0.3)' : 'rgba(197,246,237,0.3)'}, 0 4px 12px rgba(0,0,0,0.4);
        cursor: pointer;
        font-size: 14px;
      ">
        <span style="color:#121415">🏍️</span>
      </div>
    `;
    return el;
  }

  onRefresh() {
    this.loadDrivers();
  }

  get activeCount(): number {
    return this.drivers.filter(d => d.status === 'AVAILABLE').length;
  }

  get busyCount(): number {
    return this.drivers.filter(d => d.status === 'BUSY').length;
  }
}
