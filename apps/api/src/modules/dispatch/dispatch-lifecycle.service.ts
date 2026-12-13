import * as crypto from 'crypto';

export interface DriverAssignmentRecord {
  id: string;
  orderId: string;
  driverId: string;
  status: 'offered' | 'accepted' | 'rejected' | 'reassigned' | 'completed';
  recommendationScore: number;
  reasonCodes: string[];
  isManualOverride: boolean;
  overrideReason?: string;
  offeredAt: string;
  respondedAt?: string;
}

export class DispatchLifecycleService {
  private assignments: DriverAssignmentRecord[] = [];

  public createAssignment(
    orderId: string,
    driverId: string,
    recommendationScore: number,
    reasonCodes: string[],
    isManualOverride: boolean = false,
    overrideReason?: string
  ): DriverAssignmentRecord {
    const record: DriverAssignmentRecord = {
      id: crypto.randomUUID(),
      orderId,
      driverId,
      status: 'offered',
      recommendationScore,
      reasonCodes,
      isManualOverride,
      overrideReason,
      offeredAt: new Date().toISOString(),
    };

    this.assignments.push(record);
    return record;
  }

  public respondToOffer(assignmentId: string, response: 'accept' | 'reject'): DriverAssignmentRecord {
    const record = this.assignments.find((a) => a.id === assignmentId);
    if (!record) {
      throw new Error('Assignment offer not found.');
    }

    if (record.status !== 'offered') {
      throw new Error(`Assignment offer is already in '${record.status}' state.`);
    }

    record.status = response === 'accept' ? 'accepted' : 'rejected';
    record.respondedAt = new Date().toISOString();
    return record;
  }

  public getAssignmentsForOrder(orderId: string): DriverAssignmentRecord[] {
    return this.assignments.filter((a) => a.orderId === orderId);
  }
}
