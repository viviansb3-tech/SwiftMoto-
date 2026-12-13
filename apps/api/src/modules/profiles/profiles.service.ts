import * as crypto from 'crypto';

export interface PrivacyConsentDto {
  userId: string;
  consentType: 'terms_of_service' | 'privacy_policy' | 'gps_tracking' | 'marketing_sms';
  consented: boolean;
  ipAddress: string;
  userAgent: string;
}

export interface DataSubjectRequestDto {
  userId: string;
  requestType: 'access' | 'rectification' | 'deletion' | 'portability';
  details?: string;
}

export class ProfilesService {
  private consents: Map<string, any[]> = new Map();
  private dataRequests: Map<string, any[]> = new Map();

  /**
   * Records POPIA Law compliant explicit consent
   */
  public recordConsent(dto: PrivacyConsentDto): { consentId: string; recordedAt: string } {
    const consentId = crypto.randomUUID();
    const recordedAt = new Date().toISOString();
    const entry = {
      id: consentId,
      ...dto,
      recordedAt,
    };

    const userConsents = this.consents.get(dto.userId) || [];
    userConsents.push(entry);
    this.consents.set(dto.userId, userConsents);

    return { consentId, recordedAt };
  }

  /**
   * Submits POPIA Data Subject Access / Deletion Request
   */
  public submitDataSubjectRequest(dto: DataSubjectRequestDto): { requestId: string; status: string; estimatedDays: number } {
    const requestId = crypto.randomUUID();
    const entry = {
      id: requestId,
      ...dto,
      status: 'received',
      submittedAt: new Date().toISOString(),
    };

    const userRequests = this.dataRequests.get(dto.userId) || [];
    userRequests.push(entry);
    this.dataRequests.set(dto.userId, userRequests);

    return {
      requestId,
      status: 'received',
      estimatedDays: 14, // POPIA 14-30 day response standard
    };
  }

  /**
   * Generates Complete POPIA Data Export File for User
   */
  public exportUserData(userId: string, userProfile: any, userOrders: any[]): Record<string, any> {
    return {
      exportMetadata: {
        exportedAt: new Date().toISOString(),
        responsibleParty: 'SwiftMoto Express (Pty) Ltd',
        popiaComplianceOfficer: 'privacy@swiftmoto.co.za',
      },
      profile: userProfile,
      orders: userOrders.filter((o) => o.customerId === userId),
      consents: this.consents.get(userId) || [],
      requests: this.dataRequests.get(userId) || [],
    };
  }
}
