export type DeliveryServiceType = 
  | 'standard' 
  | 'scheduled' 
  | 'food' 
  | 'pharmacy' 
  | 'retail' 
  | 'business' 
  | 'subscription';

export type PackageSize = 'small' | 'medium' | 'large' | 'document';

export type OrderStatus = 
  | 'pending' 
  | 'assigned' 
  | 'rider_en_route_pickup' 
  | 'collected' 
  | 'in_transit' 
  | 'delivered' 
  | 'cancelled';

export type PaymentMethod = 
  | 'card' 
  | 'instant_eft' 
  | 'snapscan' 
  | 'cash_on_delivery' 
  | 'business_account';

export type Role = 'guest' | 'customer' | 'driver' | 'business' | 'management';

export type Gender = 'female' | 'male' | 'other';
export type CarComfortTier = 'standard' | 'comfort' | 'top_rated';

export interface ProfileReview {
  id: string;
  reviewerName: string;
  reviewerRole: 'driver' | 'passenger';
  rating: number;
  comment: string;
  timestamp: string;
  trackingNumber?: string;
}

export interface LiveGeoState {
  lat: number;
  lng: number;
  speedKmh: number;
  accuracyMeters?: number;
  source: 'gps' | 'ip';
  permission: 'prompt' | 'allowed' | 'denied';
  city?: string;
  updatedAt: string;
}

export interface PassengerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  avatar?: string;
  saIdHash?: string;
  maskedSaId?: string;
  saIdVerified?: boolean;
  rating: number;
  totalRides: number;
  referralCode: string;
  referredByCode?: string;
  rewardPoints: number;
  walletBalanceZar: number;
  reviews?: ProfileReview[];
}

export interface BloemSuburb {
  id: string;
  name: string;
  lat: number;
  lng: number;
  zone: 'Central' | 'West' | 'North' | 'South' | 'Outer';
  distanceKmFromCenter: number;
  baseEtaMinutes: number;
  isPopular: boolean;
}

export interface ProofOfDelivery {
  timestamp: string;
  recipientName: string;
  photoUrl?: string;
  signatureUrl?: string;
  notes?: string;
}

export interface OrderMessage {
  id: string;
  senderName: string;
  senderRole: 'driver' | 'passenger' | 'system';
  text: string;
  sentAt: string;
  emailedViaResend?: boolean;
}

export interface FareAdjustmentRequest {
  additionalZar: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface DriverFlagReport {
  id: string;
  reason: string;
  severity: 'warning' | 'critical';
  reportedBy: string;
  timestamp: string;
  resolved: boolean;
}

export interface Order {
  id: string;
  trackingNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerRatingAvg?: number;
  customerTotalTrips?: number;
  passengerCount?: number;
  passengerGender?: Gender;
  hasMaleCompanion?: boolean;
  comfortTierRequested?: CarComfortTier;
  paidToDriverAccount?: boolean;
  driverProfileApprovedByPassenger?: boolean;
  communicationDeadlineAt?: number;
  lastDriverMessageAt?: number;
  lastPassengerReplyAt?: number;
  cancellationReason?: string;
  autoReassignedFromDriverId?: string;
  driverDecision?: 'pending' | 'accepted' | 'declined' | 'fare_requested';
  fareAdjustmentRequest?: FareAdjustmentRequest;
  pickupOtp?: string;
  otpVerified?: boolean;
  messages?: OrderMessage[];
  
  pickupAddress: string;
  pickupSuburb: string;
  pickupContact: string;
  pickupNotes?: string;
  
  deliveryAddress: string;
  deliverySuburb: string;
  recipientName: string;
  recipientPhone: string;
  deliveryNotes?: string;
  
  packageCategory: string;
  packageSize: PackageSize;
  packageDescription: string;
  declaredValueZar: number;
  
  serviceType: DeliveryServiceType;
  isScheduled: boolean;
  scheduledTime?: string;
  
  distanceKm: number;
  basePrice: number;
  serviceFee: number;
  totalZar: number;
  
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'account_billed';
  
  status: OrderStatus;
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  riderBikeReg?: string;
  
  currentLocation?: { lat: number; lng: number };
  passengerLocation?: { lat: number; lng: number; updatedAt?: string };
  etaMinutes: number;
  createdAt: string;
  deliveredAt?: string;
  
  proofOfDelivery?: ProofOfDelivery;
  customerRating?: number;
  customerReview?: string;
  driverRatedCustomer?: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  rating: number;
  totalDeliveries: number;
  onDuty: boolean;
  currentLocation: { lat: number; lng: number };
  bikeReg: string;
  bikeModel: string;
  earningsToday: number;
  earningsWeek: number;
  licenseStatus: 'verified' | 'pending' | 'renewal_due';
  currentOrderId?: string;
  preTripInspectionPassed: boolean;
  batteryLevel?: number;
  accountStatus?: 'active' | 'flagged' | 'suspended_under_review';
  flagReports?: DriverFlagReport[];
  declineCount?: number;
  gender?: Gender;
  saIdHash?: string;
  maskedSaId?: string;
  saIdVerified?: boolean;
  womenOnlyMode?: boolean;
  carModel?: string;
  carComfortTier?: CarComfortTier;
  comfortRating?: number;
  accountBalanceZar?: number;
  referralCode?: string;
  midPickupCancelCount?: number;
  speedKmh?: number;
  reviews?: ProfileReview[];
}

export interface BusinessPartner {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  sector: 'restaurant' | 'pharmacy' | 'retail' | 'e-commerce' | 'corporate';
  tier: 'pay_as_you_go' | 'swift_starter' | 'swift_growth' | 'enterprise_fleet';
  monthlyDeliveries: number;
  branches: { name: string; address: string; contact: string }[];
  accountBalanceZar: number;
}

export interface SupportTicket {
  id: string;
  orderId?: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: 'delivery_delay' | 'damaged_item' | 'driver_feedback' | 'billing' | 'general';
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  messages: { sender: string; text: string; time: string; isAdmin?: boolean }[];
}

export interface VehicleChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  category: 'safety' | 'mechanical' | 'gear';
}
