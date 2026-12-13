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

export interface Order {
  id: string;
  trackingNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  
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
  etaMinutes: number;
  createdAt: string;
  deliveredAt?: string;
  
  proofOfDelivery?: ProofOfDelivery;
  customerRating?: number;
  customerReview?: string;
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
