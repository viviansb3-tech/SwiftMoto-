import * as crypto from 'crypto';

export interface AuditLogEntry {
  id: string;
  actorId: string;
  action: string;
  entityName: string;
  entityId?: string;
  ipAddress?: string;
  diffJson?: any;
  timestamp: string;
}

export class AdminService {
  private auditLogs: AuditLogEntry[] = [];

  constructor() {
    // Seed initial security audit logs
    this.logAction('system', 'INITIALIZE_SCHEMA', 'service_zones', 'BFN-CBD', { status: 'active' });
    this.logAction('system', 'GRANT_ROLE', 'user_roles', 'admin-01', { role: 'super_administrator' });
  }

  public logAction(
    actorId: string,
    action: string,
    entityName: string,
    entityId?: string,
    diffJson?: any,
    ipAddress?: string
  ): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: crypto.randomUUID(),
      actorId,
      action,
      entityName,
      entityId,
      diffJson,
      ipAddress: ipAddress || '127.0.0.1',
      timestamp: new Date().toISOString(),
    };

    // Immutable append only
    this.auditLogs.push(entry);
    return entry;
  }

  public getAuditLogs(filter?: { entityName?: string; action?: string; actorId?: string }): AuditLogEntry[] {
    return this.auditLogs.filter((log) => {
      if (filter?.entityName && log.entityName !== filter.entityName) return false;
      if (filter?.action && log.action !== filter.action) return false;
      if (filter?.actorId && log.actorId !== filter.actorId) return false;
      return true;
    });
  }

  public computePlatformLedger(totalGrossZar: number): {
    grossVolumeZar: number;
    riderPayoutPoolZar: number; // 75%
    platformRetainedZar: number; // 25%
    statutoryReserveZar: number;
  } {
    const riderPayoutPoolZar = Math.round(totalGrossZar * 0.75 * 100) / 100;
    const platformRetainedZar = Math.round(totalGrossZar * 0.25 * 100) / 100;
    const statutoryReserveZar = Math.round(platformRetainedZar * 0.10 * 100) / 100;

    return {
      grossVolumeZar: totalGrossZar,
      riderPayoutPoolZar,
      platformRetainedZar,
      statutoryReserveZar,
    };
  }
}
