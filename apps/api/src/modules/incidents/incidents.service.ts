import * as crypto from 'crypto';

export interface ReportIncidentDto {
  orderId?: string;
  driverId: string;
  reportedBy: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'motorcycle_breakdown' | 'road_accident' | 'weather_delay' | 'damaged_item' | 'customer_unavailable' | 'security_threat';
  description: string;
  locationLat?: number;
  locationLng?: number;
  evidenceUrls?: string[];
}

export interface IncidentRecord extends ReportIncidentDto {
  id: string;
  status: 'open' | 'investigating' | 'resolved';
  reportedAt: string;
  emergencyBroadcastTriggered: boolean;
}

export class IncidentsService {
  private incidents: IncidentRecord[] = [];

  public reportIncident(dto: ReportIncidentDto): IncidentRecord {
    const isCritical = dto.severity === 'critical' || dto.category === 'road_accident' || dto.category === 'security_threat';

    const incident: IncidentRecord = {
      id: crypto.randomUUID(),
      ...dto,
      status: 'open',
      reportedAt: new Date().toISOString(),
      emergencyBroadcastTriggered: isCritical,
    };

    this.incidents.push(incident);
    return incident;
  }

  public getIncidents(driverId?: string): IncidentRecord[] {
    if (driverId) {
      return this.incidents.filter((i) => i.driverId === driverId);
    }
    return this.incidents;
  }
}
