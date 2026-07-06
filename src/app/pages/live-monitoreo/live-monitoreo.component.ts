import { Component } from '@angular/core';
import { TrackingMapComponent } from '../../shared/tracking-map/tracking-map.component';

@Component({
  selector: 'app-live-monitoreo',
  templateUrl: './live-monitoreo.component.html',
  styleUrls: ['./live-monitoreo.component.scss'],
  standalone: true,
  imports: [TrackingMapComponent]
})
export class LiveMonitoreoComponent {}
