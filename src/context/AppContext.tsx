import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { 
  Order, 
  Driver, 
  BusinessPartner, 
  SupportTicket, 
  Role, 
  OrderStatus, 
  ProofOfDelivery,
  DeliveryServiceType,
  PackageSize,
  PaymentMethod,
  Gender,
  CarComfortTier,
  PassengerProfile,
  LiveGeoState,
  ProfileReview
} from '../types';
import {
  INITIAL_DRIVERS, 
  INITIAL_ORDERS, 
  INITIAL_BUSINESS_PARTNERS, 
  INITIAL_TICKETS,
  BLOEM_SUBURBS,
  BLOEMFONTEIN_CENTER,
  calculateDeliveryQuote,
  calculateTaxiFare
} from '../data/bloemfonteinData';
import { fetchIpLocation } from '../utils/geoLocation';
import {
  EncryptedCallSession,
  CallRole,
  generateEcdhSession,
  createEncryptedPeerConnection,
  acquireMicStream,
  maskPhoneNumber
} from '../utils/encryptedCall';
import { sendPassengerEmail } from '../utils/resendClient';
import { buildAutomatedDriverMessage } from '../utils/driverMessaging';
import {
  AuthUser,
  signUpWithVerifiedSaId,
  signInWithRealFirebase,
  signInWithRealGoogle,
  signOutFirebase,
} from '../utils/authService';
import {
  BannedIdentityRecord,
  banIdentityAsScammer,
  loadAllBannedIdentities,
  loadDriversFromDb,
  loadRidesFromDb,
  saveDriversToDb,
  saveRidesToDb,
} from '../utils/database';
import { AdvisoryInsight, generateDriverAndRuleInsights } from '../utils/advisoryEngine';

export interface ToastOptions {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  nativeNotify?: boolean;
}

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface AppContextType {
  // Navigation & Auth
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  
  // Orders
  orders: Order[];
  selectedTrackingId: string | null;
  setSelectedTrackingId: (id: string | null) => void;
  createOrder: (orderInput: {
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
    paymentMethod: PaymentMethod;
    passengerCount?: number;
    passengerGender?: Gender;
    hasMaleCompanion?: boolean;
    comfortTierRequested?: CarComfortTier;
    selectedDriverId?: string;
    payNowToDriver?: boolean;
  }) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, pod?: ProofOfDelivery) => void;
  assignDriverToOrder: (orderId: string, driverId: string) => void;
  submitOrderRating: (orderId: string, rating: number, review: string) => void;
  respondToOrderAsDriver: (
    orderId: string,
    driverId: string,
    decision: 'accepted' | 'declined' | 'fare_requested',
    extra?: { additionalZar?: number; reason?: string }
  ) => void;
  respondToFareAdjustment: (orderId: string, approved: boolean) => void;
  sendOrderMessage: (
    orderId: string,
    senderName: string,
    senderRole: 'driver' | 'passenger' | 'system',
    text: string
  ) => Promise<void>;
  verifyOrderOtp: (orderId: string, otpInput: string) => boolean;
  submitCustomerRatingByDriver: (orderId: string, rating: number) => void;

  // Taxi Profiles, In-App Payments, Women-Only, Referrals & Anti-Cancel
  passengerProfile: PassengerProfile;
  setupPassengerProfile: (input: {
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    avatar?: string;
    referralCodeInput?: string;
  }) => PassengerProfile;
  addProfileReview: (
    targetRole: 'driver' | 'passenger',
    targetId: string,
    review: Omit<ProfileReview, 'id' | 'timestamp'>
  ) => void;
  userLocation: LiveGeoState;
  allowLiveLocation: () => void;
  denyLiveLocation: () => void;
  setupDriverProfile: (input: {
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    avatar: string;
    carModel: string;
    plateNumber: string;
    comfortTier: CarComfortTier;
    womenOnlyMode: boolean;
    referralCodeInput?: string;
  }) => Driver;
  toggleDriverWomenOnly: (driverId: string) => void;
  payDriverInApp: (orderId: string) => void;
  cancelRideAsDriver: (
    orderId: string,
    driverId: string,
    reasonType: 'price_unsatisfied' | 'male_passenger_policy' | 'passenger_unresponsive' | 'mid_pickup_other',
    customPriceZar?: number
  ) => void;
  expireCommunicationTimerForDemo: (orderId: string) => void;
  applyReferralCode: (code: string) => boolean;

  // Drivers & Moderation
  drivers: Driver[];
  currentDriverId: string;
  setCurrentDriverId: (id: string) => void;
  toggleDriverDuty: (driverId: string) => void;
  completeDriverInspection: (driverId: string) => void;
  flagDriverActivity: (
    driverId: string,
    reason: string,
    severity: 'warning' | 'critical',
    reportedBy: string,
    suspendImmediately?: boolean
  ) => void;
  reinstateDriver: (driverId: string) => void;

  // Business Partners
  businessPartners: BusinessPartner[];
  currentBusinessId: string;
  setCurrentBusinessId: (id: string) => void;
  addBusinessLead: (lead: { companyName: string; contactPerson: string; email: string; phone: string; sector: any; tier: any }) => void;

  // Support
  tickets: SupportTicket[];
  createTicket: (ticket: { userEmail: string; userName: string; subject: string; category: any; orderId?: string; initialMessage: string }) => void;
  sendTicketReply: (ticketId: string, message: string, isAdmin?: boolean) => void;

  // Driver Applications
  driverApplications: Array<{ name: string; phone: string; idNumber: string; bikeDetails: string; licenseCode: string; date: string }>;
  submitDriverApplication: (app: { name: string; phone: string; idNumber: string; bikeDetails: string; licenseCode: string }) => void;

  // Notification Toast & Native SwiftMoto Alerts
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error', options?: ToastOptions) => void;
  removeToast: (id: string) => void;
  notificationPermission: NotificationPermission | 'unsupported';
  requestNotificationPermission: () => Promise<void>;

  // Authentication & Session (Real Firebase + SA ID)
  authUser: AuthUser | null;
  isAuthenticated: boolean;
  loginUser: (params: { email: string; password: string; saIdNumber: string; role: Role }) => Promise<{ ok: boolean; requiresMfa?: boolean; error?: string }>;
  registerUser: (params: { email: string; password: string; displayName: string; phone: string; saIdNumber: string; role: Role }) => Promise<{ ok: boolean; requiresMfa?: boolean; error?: string }>;
  loginWithGoogle: (params: { saIdNumber: string; role: Role }) => Promise<{ ok: boolean; requiresMfa?: boolean; error?: string }>;
  completeMfaVerification: () => void;
  logoutUser: () => Promise<void>;
  bannedIdentities: BannedIdentityRecord[];
  advisoryInsights: AdvisoryInsight[];
  flagAsScammerPermanent: (params: {
    targetRole: 'driver' | 'passenger';
    targetId: string;
    saIdHash?: string;
    maskedSaId?: string;
    fullName: string;
    email?: string;
    phone?: string;
    reason: string;
  }) => Promise<void>;

  // Live Driver & Passenger GPS + Encrypted Online Calling
  updateDriverLocation: (driverId: string, lat: number, lng: number) => void;
  updatePassengerLocation: (orderId: string, lat: number, lng: number) => void;
  activeCall: EncryptedCallSession | null;
  startEncryptedCall: (params: { order: Order; callerRole: CallRole }) => Promise<void>;
  acceptEncryptedCall: () => Promise<void>;
  endEncryptedCall: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [currentRole, setCurrentRole] = useState<Role>('guest');
  const [selectedTrackingId, setSelectedTrackingId] = useState<string | null>(null);
  const [bannedIdentities, setBannedIdentities] = useState<BannedIdentityRecord[]>([]);
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const saved = sessionStorage.getItem('swiftmoto_auth_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const isAuthenticated = Boolean(authUser);

  useEffect(() => {
    if (authUser) {
      sessionStorage.setItem('swiftmoto_auth_session', JSON.stringify(authUser));
    } else {
      sessionStorage.removeItem('swiftmoto_auth_session');
    }
  }, [authUser]);
  
  // Persistent or default states
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('swiftmoto_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('swiftmoto_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });

  const [currentDriverId, setCurrentDriverId] = useState<string>('');
  const [passengerProfile, setPassengerProfile] = useState<PassengerProfile>(() => {
    const defaults: PassengerProfile = {
      id: 'pax-unverified',
      name: 'Guest Passenger',
      email: '',
      phone: '',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&auto=format&fit=crop&q=80',
      rating: 5.0,
      totalRides: 0,
      referralCode: 'SWIFT-NEW-000',
      rewardPoints: 0,
      walletBalanceZar: 0,
      reviews: [],
    };
    try {
      const saved = localStorage.getItem('swiftmoto_passenger_profile');
      if (saved) {
        return { ...defaults, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return defaults;
  });
  const [userLocation, setUserLocation] = useState<LiveGeoState>({
    lat: BLOEMFONTEIN_CENTER.lat,
    lng: BLOEMFONTEIN_CENTER.lng,
    speedKmh: 0,
    source: 'ip',
    permission: 'prompt',
    city: 'Detecting via IP...',
    updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });
  const geoWatchIdRef = useRef<number | null>(null);
  const [businessPartners, setBusinessPartners] = useState<BusinessPartner[]>(INITIAL_BUSINESS_PARTNERS);
  const [currentBusinessId, setCurrentBusinessId] = useState<string>('bp-1');
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [driverApplications, setDriverApplications] = useState<Array<{ name: string; phone: string; idNumber: string; bikeDetails: string; licenseCode: string; date: string }>>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [activeCall, setActiveCall] = useState<EncryptedCallSession | null>(null);
  const peerConnRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const callChannelRef = useRef<BroadcastChannel | null>(null);
  const locationChannelRef = useRef<BroadcastChannel | null>(null);

  // Sync orders, drivers & banned identities with SwiftMotoDB (IndexedDB + Firestore)
  useEffect(() => {
    loadRidesFromDb().then((dbRides) => {
      if (dbRides.length > 0 && orders.length === 0) setOrders(dbRides);
    });
    loadDriversFromDb().then((dbDrivers) => {
      if (dbDrivers.length > 0 && drivers.length === 0) setDrivers(dbDrivers);
    });
    loadAllBannedIdentities().then(setBannedIdentities);
  }, []);

  useEffect(() => {
    localStorage.setItem('swiftmoto_orders', JSON.stringify(orders));
    saveRidesToDb(orders);
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('swiftmoto_drivers', JSON.stringify(drivers));
    saveDriversToDb(drivers);
  }, [drivers]);

  const advisoryInsights = generateDriverAndRuleInsights({
    drivers,
    rides: orders,
    bannedIdentities,
  });

  useEffect(() => {
    localStorage.setItem('swiftmoto_passenger_profile', JSON.stringify(passengerProfile));
  }, [passengerProfile]);

  // Resolve approximate IP location on mount (before or without GPS permission)
  useEffect(() => {
    let mounted = true;
    fetchIpLocation().then((ipLoc) => {
      if (!mounted) return;
      setUserLocation((prev) =>
        prev.source === 'gps' && prev.permission === 'allowed'
          ? prev
          : {
              lat: ipLoc.lat,
              lng: ipLoc.lng,
              speedKmh: 0,
              source: 'ip',
              permission: prev.permission,
              city: ipLoc.city,
              updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }
      );
    });
    return () => {
      mounted = false;
      if (geoWatchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(geoWatchIdRef.current);
      }
    };
  }, []);

  const allowLiveLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast('Device GPS is unavailable on this browser; keeping IP pinpoint.', 'warning', {
        title: 'SwiftMoto Location',
      });
      return;
    }

    if (geoWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(geoWatchIdRef.current);
    }

    geoWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const speedKmh =
          typeof pos.coords.speed === 'number' && pos.coords.speed >= 0
            ? Math.round(pos.coords.speed * 3.6)
            : currentRole === 'driver'
              ? 36
              : 0;
        const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        setUserLocation({
          lat,
          lng,
          speedKmh,
          accuracyMeters: Math.round(pos.coords.accuracy || 15),
          source: 'gps',
          permission: 'allowed',
          city: 'Live Device GPS',
          updatedAt,
        });

        if (currentRole === 'driver') {
          updateDriverLocation(currentDriverId, lat, lng);
          setDrivers((prev) =>
            prev.map((d) => (d.id === currentDriverId ? { ...d, speedKmh: speedKmh || d.speedKmh } : d))
          );
        } else if (selectedTrackingId) {
          updatePassengerLocation(selectedTrackingId, lat, lng);
        }
      },
      () => {
        setUserLocation((prev) => ({ ...prev, permission: 'denied', source: 'ip' }));
        showToast('Live GPS permission declined. Using IP approximate location.', 'info', {
          title: 'SwiftMoto Location',
        });
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    showToast('Live GPS pinpoint enabled and moving with your device.', 'success', {
      title: 'SwiftMoto Location',
    });
  };

  const denyLiveLocation = () => {
    if (geoWatchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(geoWatchIdRef.current);
      geoWatchIdRef.current = null;
    }
    setUserLocation((prev) => ({ ...prev, permission: 'denied', source: 'ip', speedKmh: 0 }));
    showToast('Live GPS disabled. Using IP-based approximate pinpoint only.', 'info', {
      title: 'SwiftMoto Location',
    });
  };

  // Capture ?ref=CODE from referral links on initial load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode && refCode.trim() && refCode.trim() !== passengerProfile.referralCode && !passengerProfile.referredByCode) {
      const cleanRef = refCode.trim().toUpperCase();
      setPassengerProfile(prev => ({
        ...prev,
        referredByCode: cleanRef,
        rewardPoints: prev.rewardPoints + 150,
      }));
      showToast(`Referral promo ${cleanRef} attached! +150 SwiftRewards points credited.`, 'success', {
        title: 'SwiftMoto Promo',
      });
    }
  }, []);

  // Mandatory Passenger Communication Countdown Watcher
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setOrders(prev => {
        let changed = false;
        const next = prev.map(o => {
          if (
            o.status !== 'delivered' &&
            o.status !== 'cancelled' &&
            o.communicationDeadlineAt &&
            now >= o.communicationDeadlineAt &&
            (!o.lastPassengerReplyAt || o.lastPassengerReplyAt < (o.lastDriverMessageAt || 0))
          ) {
            changed = true;
            return {
              ...o,
              status: 'cancelled' as OrderStatus,
              cancellationReason: 'Auto-cancelled: Passenger did not respond to driver within communication timeout.',
            };
          }
          return o;
        });
        if (changed) {
          showToast(
            'Ride auto-cancelled because passenger did not respond within the communication window.',
            'warning',
            { title: 'SwiftMoto Auto-Cancel' }
          );
        }
        return changed ? next : prev;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const dispatchNativeSwiftMotoNotification = async (title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.showNotification(title, {
            body,
            icon: '/icon.svg',
            badge: '/icon.svg',
            tag: 'swiftmoto-alert',
          });
          return;
        }
      }
      new Notification(title, {
        body,
        icon: '/icon.svg',
        tag: 'swiftmoto-alert',
      });
    } catch {
      // Ignore browser notification restrictions in headless/incognito contexts
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        showToast('SwiftMoto system notifications enabled.', 'success', {
          title: 'SwiftMoto',
          nativeNotify: true,
        });
      }
    } catch {
      setNotificationPermission('denied');
    }
  };

  // Toast Helpers (All messages branded from SwiftMoto)
  const showToast = (
    message: string,
    type: 'success' | 'info' | 'warning' | 'error' = 'info',
    options?: ToastOptions
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    const title = options?.title || 'SwiftMoto';
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setToasts(prev => [
      ...prev,
      {
        id,
        title,
        message,
        type,
        timestamp,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      }
    ]);

    if (options?.nativeNotify !== false) {
      dispatchNativeSwiftMotoNotification(title, message);
    }

    setTimeout(() => {
      removeToast(id);
    }, 5500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const cleanupCallMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerConnRef.current) {
      peerConnRef.current.close();
      peerConnRef.current = null;
    }
  };

  const updateDriverLocation = (driverId: string, lat: number, lng: number) => {
    setDrivers(prev =>
      prev.map(d => (d.id === driverId ? { ...d, currentLocation: { lat, lng } } : d))
    );
    setOrders(prev =>
      prev.map(o =>
        o.assignedDriverId === driverId && o.status !== 'delivered' && o.status !== 'cancelled'
          ? { ...o, currentLocation: { lat, lng } }
          : o
      )
    );
    locationChannelRef.current?.postMessage({ role: 'driver', driverId, lat, lng });
  };

  const updatePassengerLocation = (orderId: string, lat: number, lng: number) => {
    const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId || o.trackingNumber === orderId
          ? { ...o, passengerLocation: { lat, lng, updatedAt } }
          : o
      )
    );
    locationChannelRef.current?.postMessage({ role: 'passenger', orderId, lat, lng, updatedAt });
  };

  // Cross-tab Live Location & Encrypted Call Signaling
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const locChannel = new BroadcastChannel('swiftmoto_live_location');
    locationChannelRef.current = locChannel;
    locChannel.onmessage = (event) => {
      const { role, driverId, orderId, lat, lng, updatedAt } = event.data || {};
      if (typeof lat !== 'number' || typeof lng !== 'number') return;

      if (role === 'passenger' && orderId) {
        setOrders(prev =>
          prev.map(o =>
            o.id === orderId || o.trackingNumber === orderId
              ? { ...o, passengerLocation: { lat, lng, updatedAt } }
              : o
          )
        );
        return;
      }

      if (driverId) {
        setDrivers(prev =>
          prev.map(d => (d.id === driverId ? { ...d, currentLocation: { lat, lng } } : d))
        );
        setOrders(prev =>
          prev.map(o =>
            o.assignedDriverId === driverId && o.status !== 'delivered' && o.status !== 'cancelled'
              ? { ...o, currentLocation: { lat, lng } }
              : o
          )
        );
      }
    };

    const callChannel = new BroadcastChannel('swiftmoto_encrypted_calls');
    callChannelRef.current = callChannel;
    callChannel.onmessage = (event) => {
      const payload = event.data;
      if (!payload || !payload.type) return;

      if (payload.type === 'invite') {
        const incomingSession: EncryptedCallSession = {
          ...payload.session,
          status: 'incoming',
        };
        setActiveCall(incomingSession);
        showToast(
          `Incoming encrypted call for ${incomingSession.trackingNumber} (SAS ${incomingSession.sasCode})`,
          'info',
          {
            title: 'SwiftMoto Encrypted Call',
            actionLabel: 'Answer',
            onAction: () => {
              setActiveCall((curr) => (curr ? { ...curr, status: 'connected', startedAt: Date.now() } : curr));
              callChannel.postMessage({ type: 'accept', callId: incomingSession.callId });
            },
          }
        );
      } else if (payload.type === 'accept') {
        setActiveCall((curr) =>
          curr && curr.callId === payload.callId
            ? { ...curr, status: 'connected', startedAt: Date.now() }
            : curr
        );
      } else if (payload.type === 'end') {
        cleanupCallMedia();
        setActiveCall((curr) => (curr && curr.callId === payload.callId ? null : curr));
      }
    };

    return () => {
      locChannel.close();
      callChannel.close();
    };
  }, []);

  const startEncryptedCall = async ({ order, callerRole }: { order: Order; callerRole: CallRole }) => {
    cleanupCallMedia();
    const callId = `call-${Math.random().toString(36).substring(2, 9)}`;
    const peerName =
      callerRole === 'driver'
        ? `${order.recipientName} (Client)`
        : `${order.assignedDriverName || 'Assigned Rider'} (Rider)`;
    const rawPhone =
      callerRole === 'driver' ? order.recipientPhone : order.assignedDriverPhone;

    const initialSession: EncryptedCallSession = {
      callId,
      orderId: order.id,
      trackingNumber: order.trackingNumber,
      callerRole,
      peerName,
      maskedPeerPhone: maskPhoneNumber(rawPhone),
      status: 'initializing',
      sasCode: '••••',
      cipherSuite: 'DTLS-SRTP • ECDH P-256 • AES-256-GCM',
      micActive: false,
    };
    setActiveCall(initialSession);

    const { sasCode } = await generateEcdhSession();
    const stream = await acquireMicStream();
    localStreamRef.current = stream;

    const pc = createEncryptedPeerConnection();
    peerConnRef.current = pc;
    if (pc && stream) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    }

    const ringingSession: EncryptedCallSession = {
      ...initialSession,
      status: 'ringing',
      sasCode,
      micActive: Boolean(stream),
    };
    setActiveCall(ringingSession);

    callChannelRef.current?.postMessage({
      type: 'invite',
      session: ringingSession,
    });

    showToast(
      `Encrypted line opened for ${order.trackingNumber} (SAS ${sasCode}).`,
      'info',
      { title: 'SwiftMoto Encrypted Call' }
    );

    setTimeout(() => {
      setActiveCall((curr) =>
        curr && curr.callId === callId && curr.status === 'ringing'
          ? { ...curr, status: 'connected', startedAt: Date.now() }
          : curr
      );
    }, 1800);
  };

  const acceptEncryptedCall = async () => {
    if (!activeCall) return;
    const stream = await acquireMicStream();
    localStreamRef.current = stream;
    const pc = createEncryptedPeerConnection();
    peerConnRef.current = pc;
    if (pc && stream) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    }
    setActiveCall((curr) =>
      curr ? { ...curr, status: 'connected', startedAt: Date.now(), micActive: Boolean(stream) } : curr
    );
    callChannelRef.current?.postMessage({ type: 'accept', callId: activeCall.callId });
  };

  const endEncryptedCall = () => {
    if (activeCall) {
      callChannelRef.current?.postMessage({ type: 'end', callId: activeCall.callId });
    }
    cleanupCallMedia();
    setActiveCall(null);
    showToast('Encrypted call ended securely.', 'info', { title: 'SwiftMoto' });
  };

  // Real-time GPS Movement & ETA Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders(prevOrders => {
        return prevOrders.map(order => {
          if (order.status === 'in_transit' && order.currentLocation) {
            const targetSuburb = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === order.deliverySuburb.toLowerCase()) || BLOEM_SUBURBS[0];
            
            const deltaLat = (targetSuburb.lat - order.currentLocation.lat) * 0.09;
            const deltaLng = (targetSuburb.lng - order.currentLocation.lng) * 0.09;
            
            const newLat = order.currentLocation.lat + deltaLat;
            const newLng = order.currentLocation.lng + deltaLng;
            const newEta = Math.max(1, order.etaMinutes - 1);
            
            return {
              ...order,
              currentLocation: { lat: newLat, lng: newLng },
              etaMinutes: newEta
            };
          }
          return order;
        });
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Create new order
  const createOrder = (orderInput: {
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
    paymentMethod: PaymentMethod;
    passengerCount?: number;
    passengerGender?: Gender;
    hasMaleCompanion?: boolean;
    comfortTierRequested?: CarComfortTier;
    selectedDriverId?: string;
    payNowToDriver?: boolean;
  }): Order => {
    const comfortTier = orderInput.comfortTierRequested || 'standard';
    const paxCount = orderInput.passengerCount ?? 1;
    const paxGender = orderInput.passengerGender || passengerProfile.gender || 'female';
    const quote = calculateTaxiFare(
      orderInput.pickupSuburb,
      orderInput.deliverySuburb,
      comfortTier,
      paxCount
    );

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `SM-${randomNum}`;
    const trackingNumber = `SM-${randomNum}-BFN`;

    // Match eligible driver: exclude suspended drivers and enforce Women-Only mode for male passengers
    const eligibleDrivers = drivers.filter(d => {
      if (d.accountStatus === 'suspended_under_review') return false;
      if (d.womenOnlyMode && paxGender !== 'female') return false;
      return true;
    });

    const chosenDriver =
      (orderInput.selectedDriverId
        ? eligibleDrivers.find(d => d.id === orderInput.selectedDriverId)
        : undefined) ||
      eligibleDrivers.find(d => d.onDuty && (d.carComfortTier || 'standard') === comfortTier) ||
      eligibleDrivers.find(d => d.onDuty) ||
      eligibleDrivers[0] ||
      drivers[0];

    const pickupOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const pickupSub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === orderInput.pickupSuburb.toLowerCase()) || BLOEM_SUBURBS[0];
    const paidNow = Boolean(orderInput.payNowToDriver);

    const newOrder: Order = {
      id: orderId,
      trackingNumber,
      customerName: orderInput.customerName,
      customerPhone: orderInput.customerPhone,
      customerEmail: orderInput.customerEmail,
      pickupAddress: orderInput.pickupAddress,
      pickupSuburb: orderInput.pickupSuburb,
      pickupContact: orderInput.pickupContact,
      pickupNotes: orderInput.pickupNotes,
      deliveryAddress: orderInput.deliveryAddress,
      deliverySuburb: orderInput.deliverySuburb,
      recipientName: orderInput.recipientName,
      recipientPhone: orderInput.recipientPhone,
      deliveryNotes: orderInput.deliveryNotes,
      packageCategory: `${comfortTier.replace('_', ' ').toUpperCase()} Taxi`,
      packageSize: orderInput.packageSize,
      packageDescription: `${paxCount} Passenger(s) • ${comfortTier.replace('_', ' ')} comfort`,
      declaredValueZar: orderInput.declaredValueZar,
      serviceType: orderInput.serviceType,
      isScheduled: orderInput.isScheduled,
      scheduledTime: orderInput.scheduledTime,
      distanceKm: quote.distanceKm,
      basePrice: quote.basePrice,
      serviceFee: quote.comfortSurcharge,
      totalZar: quote.totalZar,
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: paidNow ? 'paid' : 'pending',
      status: 'assigned',
      passengerCount: paxCount,
      passengerGender: paxGender,
      hasMaleCompanion: Boolean(orderInput.hasMaleCompanion),
      comfortTierRequested: comfortTier,
      paidToDriverAccount: paidNow,
      driverProfileApprovedByPassenger: paidNow,
      customerRatingAvg: passengerProfile.rating || 4.9,
      customerTotalTrips: passengerProfile.totalRides || 24,
      driverDecision: 'pending',
      pickupOtp,
      otpVerified: false,
      messages: [],
      assignedDriverId: chosenDriver.id,
      assignedDriverName: chosenDriver.name,
      assignedDriverPhone: chosenDriver.phone,
      riderBikeReg: chosenDriver.bikeReg,
      currentLocation: { lat: chosenDriver.currentLocation.lat, lng: chosenDriver.currentLocation.lng },
      passengerLocation: {
        lat: pickupSub.lat,
        lng: pickupSub.lng,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      etaMinutes: quote.etaMinutes,
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    setSelectedTrackingId(trackingNumber);

    if (paidNow) {
      setPassengerProfile(prev => ({
        ...prev,
        walletBalanceZar: Math.max(0, prev.walletBalanceZar - quote.totalZar),
        rewardPoints: prev.rewardPoints + Math.round(quote.totalZar),
      }));
    }

    // Update driver active task & credit in-app account if paid upfront
    setDrivers(prev => prev.map(d => {
      if (d.id === chosenDriver.id) {
        return {
          ...d,
          currentOrderId: orderId,
          accountBalanceZar: paidNow ? (d.accountBalanceZar || 0) + quote.totalZar : d.accountBalanceZar,
        };
      }
      return d;
    }));

    sendPassengerEmail({
      to: orderInput.customerEmail,
      type: 'otp',
      trackingNumber,
      recipientName: orderInput.customerName,
      otpCode: pickupOtp,
    }).then((res) => {
      showToast(
        `OTP ${pickupOtp} sent to ${orderInput.customerEmail} (${res.mode === 'resend' ? 'Resend' : 'SwiftMoto Mail'}).`,
        'success',
        { title: 'SwiftMoto OTP' }
      );
    });

    showToast(
      paidNow
        ? `Ride ${trackingNumber} booked & R${quote.totalZar} paid to ${chosenDriver.name}'s account!`
        : `Ride ${trackingNumber} assigned to ${chosenDriver.name}. Approve profile & pay in-app to start pickup.`,
      'success'
    );
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, pod?: ProofOfDelivery) => {
    let orderToUpdate: Order | undefined;

    setOrders(prev => prev.map(order => {
      if (order.id === orderId || order.trackingNumber === orderId) {
        orderToUpdate = order;
        const updated: Order = {
          ...order,
          status: newStatus,
          deliveredAt: newStatus === 'delivered' ? new Date().toISOString() : order.deliveredAt,
          proofOfDelivery: pod || order.proofOfDelivery
        };
        return updated;
      }
      return order;
    }));

    // If delivered, automatically credit driver earnings
    if (newStatus === 'delivered' && orderToUpdate && orderToUpdate.assignedDriverId) {
      const driverFeeEarnings = Math.round(orderToUpdate.totalZar * 0.75);
      setDrivers(prevDrivers => prevDrivers.map(d => {
        if (d.id === orderToUpdate?.assignedDriverId) {
          return {
            ...d,
            earningsToday: d.earningsToday + driverFeeEarnings,
            earningsWeek: d.earningsWeek + driverFeeEarnings,
            totalDeliveries: d.totalDeliveries + 1,
            currentOrderId: undefined
          };
        }
        return d;
      }));
    }

    showToast(`Order ${orderId} status: ${newStatus.replace(/_/g, ' ').toUpperCase()}`, 'info');
  };

  const assignDriverToOrder = (orderId: string, driverId: string) => {
    const driver = drivers.find(d => d.id === driverId);
    if (!driver) return;

    setOrders(prev => prev.map(order => {
      if (order.id === orderId || order.trackingNumber === orderId) {
        return {
          ...order,
          assignedDriverId: driver.id,
          assignedDriverName: driver.name,
          assignedDriverPhone: driver.phone,
          riderBikeReg: driver.bikeReg,
          status: 'assigned'
        };
      }
      return order;
    }));

    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        return { ...d, currentOrderId: orderId };
      }
      return d;
    }));

    showToast(`Assigned ${driver.name} to order ${orderId}`, 'success');
  };

  const submitOrderRating = (orderId: string, rating: number, review: string) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId || order.trackingNumber === orderId) {
        return { ...order, customerRating: rating, customerReview: review };
      }
      return order;
    }));
    showToast('Thank you for rating your delivery!', 'success');
  };

  const toggleDriverDuty = (driverId: string) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        if (d.accountStatus === 'suspended_under_review') {
          showToast('Account is suspended under review. Cannot go online.', 'error', { title: 'SwiftMoto Safety' });
          return { ...d, onDuty: false };
        }
        const newStatus = !d.onDuty;
        showToast(`${d.name} is now ${newStatus ? 'ONLINE' : 'OFFLINE'}`, newStatus ? 'success' : 'info');
        return { ...d, onDuty: newStatus };
      }
      return d;
    }));
  };

  const flagDriverActivity = (
    driverId: string,
    reason: string,
    severity: 'warning' | 'critical',
    reportedBy: string,
    suspendImmediately = true
  ) => {
    const report = {
      id: `flag-${Math.random().toString(36).substring(2, 8)}`,
      reason,
      severity,
      reportedBy,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      resolved: false,
    };

    setDrivers(prev =>
      prev.map(d => {
        if (d.id !== driverId) return d;
        const nextStatus = suspendImmediately ? 'suspended_under_review' : 'flagged';
        return {
          ...d,
          accountStatus: nextStatus,
          onDuty: suspendImmediately ? false : d.onDuty,
          flagReports: [report, ...(d.flagReports || [])],
        };
      })
    );

    showToast(
      suspendImmediately
        ? `Driver flagged & account suspended under review: ${reason}`
        : `Driver activity flagged: ${reason}`,
      'warning',
      { title: 'SwiftMoto Safety' }
    );
  };

  const reinstateDriver = (driverId: string) => {
    setDrivers(prev =>
      prev.map(d => {
        if (d.id !== driverId) return d;
        return {
          ...d,
          accountStatus: 'active',
          declineCount: 0,
          flagReports: (d.flagReports || []).map(r => ({ ...r, resolved: true })),
        };
      })
    );
    showToast('Driver account reviewed and reinstated.', 'success', { title: 'SwiftMoto Safety' });
  };

  const sendOrderMessage = async (
    orderId: string,
    senderName: string,
    senderRole: 'driver' | 'passenger' | 'system',
    text: string
  ) => {
    const target = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    if (!target || !text.trim()) return;

    const msgId = `msg-${Math.random().toString(36).substring(2, 8)}`;
    const sentAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let emailed = false;

    if (senderRole === 'driver' && target.customerEmail) {
      const res = await sendPassengerEmail({
        to: target.customerEmail,
        type: 'driver_message',
        trackingNumber: target.trackingNumber,
        recipientName: target.customerName,
        driverName: senderName,
        message: text.trim(),
      });
      emailed = res.ok;
    }

    setOrders(prev =>
      prev.map(o => {
        if (o.id !== target.id) return o;
        const nowMs = Date.now();
        return {
          ...o,
          lastDriverMessageAt: senderRole === 'driver' ? nowMs : o.lastDriverMessageAt,
          lastPassengerReplyAt: senderRole === 'passenger' ? nowMs : o.lastPassengerReplyAt,
          // Start 2-minute communication countdown when driver messages; clear when passenger replies
          communicationDeadlineAt:
            senderRole === 'driver'
              ? nowMs + 120_000
              : senderRole === 'passenger'
                ? undefined
                : o.communicationDeadlineAt,
          messages: [
            ...(o.messages || []),
            {
              id: msgId,
              senderName,
              senderRole,
              text: text.trim(),
              sentAt,
              emailedViaResend: emailed,
            },
          ],
        };
      })
    );

    showToast(
      senderRole === 'driver'
        ? `Message sent to ${target.customerName} (Email + SwiftMoto Alert).`
        : `Message sent to ${target.assignedDriverName || 'Rider'}.`,
      'info',
      { title: 'SwiftMoto Message' }
    );
  };

  const respondToOrderAsDriver = (
    orderId: string,
    driverId: string,
    decision: 'accepted' | 'declined' | 'fare_requested',
    extra?: { additionalZar?: number; reason?: string }
  ) => {
    const driver = drivers.find(d => d.id === driverId);
    const order = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    if (!driver || !order) return;

    if (driver.accountStatus === 'suspended_under_review') {
      showToast('Account suspended under review. Cannot respond to orders.', 'error', { title: 'SwiftMoto Safety' });
      return;
    }

    if (decision === 'accepted') {
      const { text } = buildAutomatedDriverMessage(driver.name, driver.currentLocation, order);
      setOrders(prev =>
        prev.map(o => (o.id === order.id ? { ...o, driverDecision: 'accepted' } : o))
      );
      sendOrderMessage(order.id, driver.name, 'driver', text);
      showToast(`Order ${order.trackingNumber} accepted! Greeting sent to passenger.`, 'success');
      return;
    }

    if (decision === 'declined') {
      const nextDeclines = (driver.declineCount || 0) + 1;
      const fallbackDriver = drivers.find(
        d => d.id !== driver.id && d.onDuty && d.accountStatus !== 'suspended_under_review'
      );

      setDrivers(prev =>
        prev.map(d =>
          d.id === driver.id
            ? { ...d, declineCount: nextDeclines, currentOrderId: undefined }
            : d
        )
      );

      setOrders(prev =>
        prev.map(o =>
          o.id === order.id
            ? {
                ...o,
                driverDecision: fallbackDriver ? 'pending' : 'declined',
                assignedDriverId: fallbackDriver?.id,
                assignedDriverName: fallbackDriver?.name,
                assignedDriverPhone: fallbackDriver?.phone,
                riderBikeReg: fallbackDriver?.bikeReg,
                status: fallbackDriver ? 'assigned' : 'pending',
              }
            : o
        )
      );

      if (nextDeclines >= 3) {
        flagDriverActivity(
          driver.id,
          '3+ consecutive order declines',
          'warning',
          'Automated Dispatch Monitor',
          true
        );
      } else {
        showToast(
          fallbackDriver
            ? `Order declined and reassigned to ${fallbackDriver.name}.`
            : `Order ${order.trackingNumber} declined.`,
          'warning'
        );
      }
      return;
    }

    if (decision === 'fare_requested') {
      const additionalZar = Math.max(5, Math.round(extra?.additionalZar || 20));
      const reason = (extra?.reason || 'High traffic / extra passenger capacity').trim();

      setOrders(prev =>
        prev.map(o =>
          o.id === order.id
            ? {
                ...o,
                driverDecision: 'fare_requested',
                fareAdjustmentRequest: {
                  additionalZar,
                  reason,
                  status: 'pending',
                  requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              }
            : o
        )
      );

      sendPassengerEmail({
        to: order.customerEmail,
        type: 'status_update',
        trackingNumber: order.trackingNumber,
        recipientName: order.customerName,
        message: `${driver.name} requested +R${additionalZar} (${reason}). Open SwiftMoto to approve or decline.`,
      });

      showToast(`Requested +R${additionalZar} adjustment from passenger.`, 'info', { title: 'SwiftMoto Fare Request' });
    }
  };

  const respondToFareAdjustment = (orderId: string, approved: boolean) => {
    const order = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    if (!order || !order.fareAdjustmentRequest) return;

    const add = order.fareAdjustmentRequest.additionalZar;
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== order.id || !o.fareAdjustmentRequest) return o;
        return {
          ...o,
          totalZar: approved ? o.totalZar + add : o.totalZar,
          driverDecision: approved ? 'accepted' : 'pending',
          fareAdjustmentRequest: {
            ...o.fareAdjustmentRequest,
            status: approved ? 'approved' : 'rejected',
          },
        };
      })
    );

    showToast(
      approved
        ? `Fare boost of +R${add} approved. Driver proceeding!`
        : `Fare boost declined. Original fare R${order.totalZar} retained.`,
      approved ? 'success' : 'warning'
    );
  };

  const verifyOrderOtp = (orderId: string, otpInput: string): boolean => {
    const order = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    if (!order) return false;
    const expected = order.pickupOtp || '4821';
    const isMatch = otpInput.trim() === expected;
    if (isMatch) {
      setOrders(prev =>
        prev.map(o => (o.id === order.id ? { ...o, otpVerified: true } : o))
      );
      showToast(`OTP ${expected} verified!`, 'success', { title: 'SwiftMoto OTP' });
    } else {
      showToast('Invalid OTP code. Ask the passenger to check their SwiftMoto email.', 'error', { title: 'SwiftMoto OTP' });
    }
    return isMatch;
  };

  const submitCustomerRatingByDriver = (orderId: string, rating: number) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId || o.trackingNumber === orderId
          ? { ...o, driverRatedCustomer: rating }
          : o
      )
    );
    showToast(`Passenger rated ${rating}/5 stars.`, 'success');
  };

  const applyReferralCode = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (!clean || clean === passengerProfile.referralCode) return false;
    setPassengerProfile(prev => ({
      ...prev,
      referredByCode: clean,
      rewardPoints: prev.rewardPoints + 150,
    }));
    // Also credit matching driver if promo code belongs to a driver
    setDrivers(prev =>
      prev.map(d =>
        d.referralCode === clean
          ? { ...d, accountBalanceZar: (d.accountBalanceZar || 0) + 25 }
          : d
      )
    );
    showToast(`Promo code ${clean} attached! +150 SwiftRewards points added.`, 'success', { title: 'SwiftMoto Promo' });
    return true;
  };

  const setupPassengerProfile = (input: {
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    avatar?: string;
    referralCodeInput?: string;
  }): PassengerProfile => {
    const first = input.name.trim().split(' ')[0].toUpperCase().replace(/[^A-Z0-9]/g, '') || 'RIDER';
    const code = `SWIFT-${first}-${Math.floor(100 + Math.random() * 899)}`;
    const ref = input.referralCodeInput?.trim().toUpperCase();
    const bonus = ref && ref !== code ? 150 : 50;
    const profile: PassengerProfile = {
      id: `pax-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      gender: input.gender,
      avatar: input.avatar || 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&auto=format&fit=crop&q=80',
      rating: 5.0,
      totalRides: 0,
      referralCode: code,
      referredByCode: ref || undefined,
      rewardPoints: bonus,
      walletBalanceZar: 1000,
      reviews: [],
    };
    setPassengerProfile(profile);
    if (ref) {
      setDrivers(prev =>
        prev.map(d => (d.referralCode === ref ? { ...d, accountBalanceZar: (d.accountBalanceZar || 0) + 25 } : d))
      );
    }
    showToast(`Passenger profile ready! Your promo code: ${code} (+${bonus} pts)`, 'success', { title: 'SwiftMoto Setup' });
    return profile;
  };

  const setupDriverProfile = (input: {
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    avatar: string;
    carModel: string;
    plateNumber: string;
    comfortTier: CarComfortTier;
    womenOnlyMode: boolean;
    referralCodeInput?: string;
  }): Driver => {
    const first = input.name.trim().split(' ')[0].toUpperCase().replace(/[^A-Z0-9]/g, '') || 'DRV';
    const code = `SWIFT-${first}-${Math.floor(100 + Math.random() * 899)}`;
    const id = `drv-${Math.floor(200 + Math.random() * 799)}`;
    const comfortRating =
      input.comfortTier === 'top_rated' ? 4.95 :
      input.comfortTier === 'comfort' ? 4.75 : 4.4;

    const newDriver: Driver = {
      id,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      avatar: input.avatar,
      rating: 5.0,
      totalDeliveries: 0,
      onDuty: true,
      currentLocation: { lat: -29.1150, lng: 26.2020 },
      bikeReg: input.plateNumber.trim().toUpperCase(),
      bikeModel: input.carModel.trim(),
      carModel: input.carModel.trim(),
      carComfortTier: input.comfortTier,
      comfortRating,
      gender: input.gender,
      womenOnlyMode: input.gender === 'female' ? input.womenOnlyMode : false,
      accountBalanceZar: input.referralCodeInput ? 50 : 0,
      referralCode: code,
      midPickupCancelCount: 0,
      earningsToday: 0,
      earningsWeek: 0,
      licenseStatus: 'verified',
      preTripInspectionPassed: true,
      batteryLevel: 100,
      accountStatus: 'active',
      flagReports: [],
      declineCount: 0,
    };

    setDrivers(prev => [newDriver, ...prev]);
    setCurrentDriverId(id);
    showToast(`Driver profile active! Comfort: ${input.comfortTier.replace('_', ' ')} • Promo: ${code}`, 'success', {
      title: 'SwiftMoto Driver Setup',
    });
    return newDriver;
  };

  const toggleDriverWomenOnly = (driverId: string) => {
    setDrivers(prev =>
      prev.map(d => {
        if (d.id !== driverId) return d;
        const next = !d.womenOnlyMode;
        showToast(
          next ? 'Women-Only Mode enabled. Only female passengers can request you.' : 'Women-Only Mode disabled.',
          'info',
          { title: 'SwiftMoto Safety' }
        );
        return { ...d, womenOnlyMode: next };
      })
    );
  };

  const payDriverInApp = (orderId: string) => {
    const order = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    if (!order || order.paidToDriverAccount) return;

    setOrders(prev =>
      prev.map(o =>
        o.id === order.id
          ? {
              ...o,
              paidToDriverAccount: true,
              driverProfileApprovedByPassenger: true,
              paymentStatus: 'paid',
            }
          : o
      )
    );

    setPassengerProfile(prev => ({
      ...prev,
      walletBalanceZar: Math.max(0, prev.walletBalanceZar - order.totalZar),
      rewardPoints: prev.rewardPoints + Math.round(order.totalZar),
    }));

    if (order.assignedDriverId) {
      setDrivers(prev =>
        prev.map(d =>
          d.id === order.assignedDriverId
            ? { ...d, accountBalanceZar: (d.accountBalanceZar || 0) + order.totalZar }
            : d
        )
      );
    }

    showToast(
      `R${order.totalZar} paid into ${order.assignedDriverName || 'driver'}'s account. Driver can now start pickup!`,
      'success',
      { title: 'SwiftMoto In-App Pay' }
    );
  };

  const cancelRideAsDriver = (
    orderId: string,
    driverId: string,
    reasonType: 'price_unsatisfied' | 'male_passenger_policy' | 'passenger_unresponsive' | 'mid_pickup_other',
    customPriceZar?: number
  ) => {
    const order = orders.find(o => o.id === orderId || o.trackingNumber === orderId);
    const driver = drivers.find(d => d.id === driverId);
    if (!order || !driver) return;

    // Woman driver naming her own price for a male companion / male passenger
    if (reasonType === 'male_passenger_policy' && customPriceZar && customPriceZar > 0) {
      const diff = Math.max(10, customPriceZar - order.totalZar);
      respondToOrderAsDriver(order.id, driver.id, 'fare_requested', {
        additionalZar: diff,
        reason: 'Women-Only driver custom price for male companion',
      });
      return;
    }

    // Valid penalty-free cancellations: price unsatisfied, women-only rejection, or passenger unresponsive
    if (reasonType === 'price_unsatisfied' || reasonType === 'male_passenger_policy' || reasonType === 'passenger_unresponsive') {
      const reasonText =
        reasonType === 'price_unsatisfied'
          ? 'Driver cancelled: Not satisfied with ride fare.'
          : reasonType === 'male_passenger_policy'
            ? 'Driver rejected ride: Women-Only policy (male passenger / male companion).'
            : 'Driver cancelled: Passenger did not respond within communication timeout.';

      // Refund in-app payment to passenger wallet if already paid
      if (order.paidToDriverAccount) {
        setPassengerProfile(prev => ({ ...prev, walletBalanceZar: prev.walletBalanceZar + order.totalZar }));
        setDrivers(prev =>
          prev.map(d =>
            d.id === driver.id
              ? { ...d, accountBalanceZar: Math.max(0, (d.accountBalanceZar || 0) - order.totalZar), currentOrderId: undefined }
              : d
          )
        );
      }

      setOrders(prev =>
        prev.map(o =>
          o.id === order.id
            ? { ...o, status: 'cancelled', cancellationReason: reasonText, paidToDriverAccount: false }
            : o
        )
      );
      showToast(reasonText, 'warning', { title: 'SwiftMoto Ride Cancelled' });
      return;
    }

    // Mid-pickup driver cancellation protection: auto-reassign + protect passenger payment + flag driver
    const nextDriver = drivers.find(
      d =>
        d.id !== driver.id &&
        d.onDuty &&
        d.accountStatus !== 'suspended_under_review' &&
        (!d.womenOnlyMode || order.passengerGender === 'female')
    );

    const nextMidCancels = (driver.midPickupCancelCount || 0) + 1;
    setDrivers(prev =>
      prev.map(d => {
        if (d.id === driver.id) {
          return {
            ...d,
            midPickupCancelCount: nextMidCancels,
            currentOrderId: undefined,
            accountBalanceZar: order.paidToDriverAccount
              ? Math.max(0, (d.accountBalanceZar || 0) - order.totalZar)
              : d.accountBalanceZar,
          };
        }
        if (nextDriver && d.id === nextDriver.id) {
          return {
            ...d,
            currentOrderId: order.id,
            accountBalanceZar: order.paidToDriverAccount
              ? (d.accountBalanceZar || 0) + order.totalZar
              : d.accountBalanceZar,
          };
        }
        return d;
      })
    );

    if (nextDriver) {
      setOrders(prev =>
        prev.map(o =>
          o.id === order.id
            ? {
                ...o,
                status: 'assigned',
                driverDecision: 'accepted',
                assignedDriverId: nextDriver.id,
                assignedDriverName: nextDriver.name,
                assignedDriverPhone: nextDriver.phone,
                riderBikeReg: nextDriver.bikeReg,
                autoReassignedFromDriverId: driver.id,
              }
            : o
        )
      );
      showToast(
        `Mid-pickup cancel protected! Priority reassigned to ${nextDriver.name} with your payment intact.`,
        'info',
        { title: 'SwiftMoto Protection' }
      );
    } else {
      if (order.paidToDriverAccount) {
        setPassengerProfile(prev => ({ ...prev, walletBalanceZar: prev.walletBalanceZar + order.totalZar }));
      }
      setOrders(prev =>
        prev.map(o =>
          o.id === order.id
            ? { ...o, status: 'cancelled', cancellationReason: 'Mid-pickup cancellation — payment refunded to wallet.', paidToDriverAccount: false }
            : o
        )
      );
    }

    if (nextMidCancels >= 2) {
      flagDriverActivity(
        driver.id,
        '2+ mid-pickup cancellations',
        'critical',
        'Automated Anti-Cancel System',
        true
      );
    }
  };

  const expireCommunicationTimerForDemo = (orderId: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId || o.trackingNumber === orderId
          ? { ...o, communicationDeadlineAt: Date.now() - 1000 }
          : o
      )
    );
  };

  const addProfileReview = (
    targetRole: 'driver' | 'passenger',
    targetId: string,
    review: Omit<ProfileReview, 'id' | 'timestamp'>
  ) => {
    const newReview: ProfileReview = {
      ...review,
      id: `rev-${Math.random().toString(36).substring(2, 8)}`,
      timestamp: 'Just now',
    };

    if (targetRole === 'driver') {
      setDrivers((prev) =>
        prev.map((d) => {
          if (d.id !== targetId) return d;
          const nextReviews = [newReview, ...(d.reviews || [])];
          const avg = Number(
            (nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length).toFixed(2)
          );
          return { ...d, reviews: nextReviews, rating: avg };
        })
      );
    } else {
      setPassengerProfile((prev) => {
        const nextReviews = [newReview, ...(prev.reviews || [])];
        const avg = Number(
          (nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length).toFixed(2)
        );
        return { ...prev, reviews: nextReviews, rating: avg };
      });
    }

    showToast('Safety review published to live stream.', 'success', { title: 'SwiftMoto Safety' });
  };

  const completeDriverInspection = (driverId: string) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        return { ...d, preTripInspectionPassed: true };
      }
      return d;
    }));
    showToast('Pre-trip motorcycle inspection verified and logged.', 'success');
  };

  const addBusinessLead = (lead: { companyName: string; contactPerson: string; email: string; phone: string; sector: any; tier: any }) => {
    const newPartner: BusinessPartner = {
      id: `bp-${businessPartners.length + 1}`,
      companyName: lead.companyName,
      contactPerson: lead.contactPerson,
      email: lead.email,
      phone: lead.phone,
      sector: lead.sector,
      tier: lead.tier,
      monthlyDeliveries: 0,
      branches: [{ name: 'Head Office Branch', address: 'Bloemfontein Central', contact: lead.phone }],
      accountBalanceZar: 0
    };
    setBusinessPartners(prev => [...prev, newPartner]);
    showToast(`Partnership inquiry received for ${lead.companyName}! Our commercial desk will contact you.`, 'success');
  };

  const createTicket = (input: { userEmail: string; userName: string; subject: string; category: any; orderId?: string; initialMessage: string }) => {
    const newTicket: SupportTicket = {
      id: `TCK-${Math.floor(200 + Math.random() * 800)}`,
      orderId: input.orderId,
      userEmail: input.userEmail,
      userName: input.userName,
      subject: input.subject,
      category: input.category,
      status: 'open',
      priority: 'medium',
      createdAt: new Date().toISOString(),
      messages: [
        { sender: input.userName, text: input.initialMessage, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]
    };
    setTickets(prev => [newTicket, ...prev]);
    showToast(`Support Ticket ${newTicket.id} opened. Live dispatch agent is reviewing.`, 'success');
  };

  const sendTicketReply = (ticketId: string, message: string, isAdmin: boolean = false) => {
    setTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        return {
          ...t,
          status: isAdmin ? 'in_progress' : t.status,
          messages: [
            ...t.messages,
            {
              sender: isAdmin ? 'SwiftMoto Dispatch Desk' : t.userName,
              text: message,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isAdmin
            }
          ]
        };
      }
      return t;
    }));
  };

  const submitDriverApplication = (app: { name: string; phone: string; idNumber: string; bikeDetails: string; licenseCode: string }) => {
    setDriverApplications(prev => [
      { ...app, date: new Date().toISOString().split('T')[0] },
      ...prev
    ]);
    showToast(`Driver application submitted for ${app.name}! We will review your licence.`, 'success');
  };

  const loginUser = async (params: { email: string; password: string; saIdNumber: string; role: Role }) => {
    const res = await signInWithRealFirebase(params);
    if (!res.ok || !res.user) {
      showToast(res.error || 'Authentication failed.', 'error', { title: 'SwiftMoto Auth' });
      return { ok: false, error: res.error };
    }
    setAuthUser(res.user);
    setCurrentRole(res.user.role);
    const requiresMfa = res.user.role === 'driver' || res.user.role === 'management';
    return { ok: true, requiresMfa };
  };

  const registerUser = async (params: {
    email: string;
    password: string;
    displayName: string;
    phone: string;
    saIdNumber: string;
    role: Role;
  }) => {
    const res = await signUpWithVerifiedSaId(params);
    if (!res.ok || !res.user) {
      showToast(res.error || 'Registration failed.', 'error', { title: 'SwiftMoto Auth' });
      return { ok: false, error: res.error };
    }
    setAuthUser(res.user);
    setCurrentRole(params.role);
    const requiresMfa = params.role === 'driver' || params.role === 'management';
    return { ok: true, requiresMfa };
  };

  const loginWithGoogle = async (params: { saIdNumber: string; role: Role }) => {
    const res = await signInWithRealGoogle(params);
    if (!res.ok || !res.user) {
      showToast(res.error || 'Google Sign-In failed.', 'error', { title: 'SwiftMoto Auth' });
      return { ok: false, error: res.error };
    }
    setAuthUser(res.user);
    setCurrentRole(res.user.role);
    const requiresMfa = res.user.role === 'driver' || res.user.role === 'management';
    return { ok: true, requiresMfa };
  };

  const completeMfaVerification = () => {
    setAuthUser((prev) => (prev ? { ...prev, mfaVerified: true, emailVerified: true } : prev));
    showToast('MFA verification complete. Portal unlocked!', 'success', { title: 'SwiftMoto Security' });
  };

  const logoutUser = async () => {
    await signOutFirebase();
    setAuthUser(null);
    setCurrentRole('guest');
    setCurrentTab('home');
    showToast('Signed out securely.', 'info', { title: 'SwiftMoto Auth' });
  };

  const flagAsScammerPermanent = async (params: {
    targetRole: 'driver' | 'passenger';
    targetId: string;
    saIdHash?: string;
    maskedSaId?: string;
    fullName: string;
    email?: string;
    phone?: string;
    reason: string;
  }) => {
    const effectiveHash = params.saIdHash || authUser?.saIdHash || `unverified-${params.targetId}`;
    const ban = await banIdentityAsScammer({
      saIdHash: effectiveHash,
      maskedSaId: params.maskedSaId || 'Verified SA ID',
      fullName: params.fullName,
      email: params.email,
      phone: params.phone,
      reason: params.reason,
      reportedBy: authUser?.displayName || 'SwiftMoto Safety',
    });
    setBannedIdentities((prev) => [ban, ...prev.filter((b) => b.saIdHash !== ban.saIdHash)]);

    if (params.targetRole === 'driver') {
      flagDriverActivity(params.targetId, `PERMANENT SCAMMER BAN: ${params.reason}`, 'critical', 'SA ID Security', true);
    }

    showToast(
      `SA ID permanently blacklisted (${ban.maskedSaId}). This person can never create a new account.`,
      'error',
      { title: 'SwiftMoto Scammer Ban' }
    );
  };

  return (
    <AppContext.Provider
      value={{
        authUser,
        isAuthenticated,
        loginUser,
        registerUser,
        loginWithGoogle,
        completeMfaVerification,
        logoutUser,
        bannedIdentities,
        advisoryInsights,
        flagAsScammerPermanent,
        currentTab,
        setCurrentTab,
        currentRole,
        setCurrentRole,
        orders,
        selectedTrackingId,
        setSelectedTrackingId,
        createOrder,
        updateOrderStatus,
        assignDriverToOrder,
        submitOrderRating,
        respondToOrderAsDriver,
        respondToFareAdjustment,
        sendOrderMessage,
        verifyOrderOtp,
        submitCustomerRatingByDriver,
        passengerProfile,
        setupPassengerProfile,
        addProfileReview,
        userLocation,
        allowLiveLocation,
        denyLiveLocation,
        setupDriverProfile,
        toggleDriverWomenOnly,
        payDriverInApp,
        cancelRideAsDriver,
        expireCommunicationTimerForDemo,
        applyReferralCode,
        drivers,
        currentDriverId,
        setCurrentDriverId,
        toggleDriverDuty,
        completeDriverInspection,
        flagDriverActivity,
        reinstateDriver,
        businessPartners,
        currentBusinessId,
        setCurrentBusinessId,
        addBusinessLead,
        tickets,
        createTicket,
        sendTicketReply,
        driverApplications,
        submitDriverApplication,
        toasts,
        showToast,
        removeToast,
        notificationPermission,
        requestNotificationPermission,
        updateDriverLocation,
        updatePassengerLocation,
        activeCall,
        startEncryptedCall,
        acceptEncryptedCall,
        endEncryptedCall
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
