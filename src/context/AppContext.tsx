import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
  PaymentMethod
} from '../types';
import { 
  INITIAL_DRIVERS, 
  INITIAL_ORDERS, 
  INITIAL_BUSINESS_PARTNERS, 
  INITIAL_TICKETS,
  BLOEM_SUBURBS,
  calculateDeliveryQuote
} from '../data/bloemfonteinData';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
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
  }) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, pod?: ProofOfDelivery) => void;
  assignDriverToOrder: (orderId: string, driverId: string) => void;
  submitOrderRating: (orderId: string, rating: number, review: string) => void;

  // Drivers
  drivers: Driver[];
  currentDriverId: string;
  setCurrentDriverId: (id: string) => void;
  toggleDriverDuty: (driverId: string) => void;
  completeDriverInspection: (driverId: string) => void;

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

  // Notification Toast
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [currentRole, setCurrentRole] = useState<Role>('guest');
  const [selectedTrackingId, setSelectedTrackingId] = useState<string | null>('SM-8841-BFN');
  
  // Persistent or default states
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('swiftmoto_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('swiftmoto_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });

  const [currentDriverId, setCurrentDriverId] = useState<string>('drv-101');
  const [businessPartners, setBusinessPartners] = useState<BusinessPartner[]>(INITIAL_BUSINESS_PARTNERS);
  const [currentBusinessId, setCurrentBusinessId] = useState<string>('bp-1');
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [driverApplications, setDriverApplications] = useState<Array<{ name: string; phone: string; idNumber: string; bikeDetails: string; licenseCode: string; date: string }>>([
    { name: 'David Mthembu', phone: '+27 73 900 1234', idNumber: '9204125890081', bikeDetails: 'Big Boy Velocity 150', licenseCode: 'Code A', date: '2026-08-20' }
  ]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync orders & drivers to storage
  useEffect(() => {
    localStorage.setItem('swiftmoto_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('swiftmoto_drivers', JSON.stringify(drivers));
  }, [drivers]);

  // Toast Helpers
  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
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
  }): Order => {
    const quote = calculateDeliveryQuote(
      orderInput.pickupSuburb,
      orderInput.deliverySuburb,
      orderInput.packageSize,
      !orderInput.isScheduled
    );

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `SM-${randomNum}`;
    const trackingNumber = `SM-${randomNum}-BFN`;

    // Auto assign an on-duty driver
    const availableDriver = drivers.find(d => d.onDuty) || drivers[0];
    const pickupSub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === orderInput.pickupSuburb.toLowerCase()) || BLOEM_SUBURBS[0];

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
      packageCategory: orderInput.packageCategory,
      packageSize: orderInput.packageSize,
      packageDescription: orderInput.packageDescription,
      declaredValueZar: orderInput.declaredValueZar,
      serviceType: orderInput.serviceType,
      isScheduled: orderInput.isScheduled,
      scheduledTime: orderInput.scheduledTime,
      distanceKm: quote.distanceKm,
      basePrice: quote.basePrice,
      serviceFee: quote.sizeFee + quote.rushFee,
      totalZar: quote.totalZar,
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: 'paid',
      status: 'assigned',
      assignedDriverId: availableDriver.id,
      assignedDriverName: availableDriver.name,
      assignedDriverPhone: availableDriver.phone,
      riderBikeReg: availableDriver.bikeReg,
      currentLocation: { lat: pickupSub.lat, lng: pickupSub.lng },
      etaMinutes: quote.etaMinutes,
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    setSelectedTrackingId(trackingNumber);

    // Update driver active task
    setDrivers(prev => prev.map(d => {
      if (d.id === availableDriver.id) {
        return { ...d, currentOrderId: orderId };
      }
      return d;
    }));

    showToast(`Order ${trackingNumber} placed! Assigned to rider ${availableDriver.name}`, 'success');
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
        const newStatus = !d.onDuty;
        showToast(`${d.name} is now ${newStatus ? 'ONLINE' : 'OFFLINE'}`, newStatus ? 'success' : 'info');
        return { ...d, onDuty: newStatus };
      }
      return d;
    }));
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

  return (
    <AppContext.Provider
      value={{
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
        drivers,
        currentDriverId,
        setCurrentDriverId,
        toggleDriverDuty,
        completeDriverInspection,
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
        removeToast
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
