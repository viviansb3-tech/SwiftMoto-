export interface VerifyOtpDto {
  orderId: string;
  enteredOtp: string;
}

export interface SubmitPodDto {
  orderId: string;
  driverId: string;
  recipientName: string;
  signatureBase64?: string;
  photoUrl?: string;
  otpCode?: string;
  driverLat: number;
  driverLng: number;
  dropoffLat: number;
  dropoffLng: number;
  notes?: string;
}

export interface PodVerificationResult {
  verified: boolean;
  error?: string;
  geofencePassed: boolean;
  distanceToDestinationMeters: number;
  timestamp: string;
}
