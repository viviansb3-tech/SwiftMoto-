# SwiftMoto Express: Website & Platform Framework

## 1. Website Purpose

The website enables customers to:
* Request immediate or scheduled deliveries.
* Receive an estimated delivery price.
* Track drivers in real time.
* Manage previous and current orders.
* Contact customer support.
* Register for subscriptions and loyalty rewards.

---

## 2. Main Navigation

| Page | Purpose | Main Action |
| :--- | :--- | :--- |
| **Home** | Introduce SwiftMoto and its benefits | Request a delivery |
| **Services** | Explain available delivery services | Select a service |
| **Pricing** | Estimate delivery costs | Get an estimate |
| **Coverage** | Show supported Bloemfontein areas | Check an address |
| **Track Order** | Display live order progress | Enter tracking number |
| **Business Solutions** | Attract restaurants, pharmacies and retailers | Become a partner |
| **About Us** | Present the mission, team and safety standards | Learn more |
| **Help Centre** | FAQs, support and complaints | Contact support |
| **Sign In** | Access customer, driver or business accounts | Sign in |
| **Order Now** | Start the delivery process | Create an order |

---

## 3. Homepage Framework

### Header
* **Logo:** SwiftMoto Express logo
* **Nav Links:** Home, Services, Pricing, Coverage, Business, Track Order, Sign In
* **CTA Button:** Prominent **Order Now** button

### Hero Section
* **Headline:** “Bloemfontein, delivered faster.”
* **Supporting text:** “Request affordable motorcycle deliveries for groceries, meals, pharmacy collections and retail purchases—with delivery in 30–45 minutes where possible.”
* **Primary button:** Request a Delivery
* **Secondary button:** Track an Order
* **Right side (Delivery Estimate Widget):**
  * Pickup suburb
  * Delivery suburb
  * Package type
  * Delivery time
  * *Estimate Price* button

### Trust Indicators
* 30–45-minute target
* Operating seven days a week
* GPS-tracked deliveries
* Trained local riders
* Secure proof of delivery

### How It Works
1. Enter collection and delivery addresses.
2. Review estimated delivery fee.
3. Confirm and pay for order.
4. Track assigned rider.
5. Receive delivery confirmation.

### Services Section
Cards for:
* Standard Delivery
* Scheduled Delivery
* Food and Grocery Delivery
* Pharmacy Collection
* Retail Collection
* Business Deliveries
* Subscription Deliveries

### Coverage Section
Interactive Bloemfontein map highlighting:
* Universitas
* Langenhoven Park
* Westdene
* Pentagon Park
* Bayswater
* Heuwelsig
* Brandwag
* Willows
* Central Bloemfontein
* *Includes an address checker to verify coverage by exact street address.*

### Business Solutions
Promote:
* Scheduled business deliveries
* Monthly accounts
* Delivery subscriptions
* Order management dashboard
* Delivery performance reports
* API or online store integration in later phases

### Safety Section
Explain:
* Rider verification
* Motorcycle inspections
* GPS monitoring
* Secure handling
* Proof of collection
* Proof of delivery
* Customer support procedures

### Testimonials and FAQ
Suggested FAQ topics:
* What products can be delivered?
* How are fees calculated?
* Can customers schedule deliveries?
* How does real-time tracking work?
* What happens if an item is damaged?
* Which Bloemfontein suburbs are covered?
* Can medicines be delivered?
* How can a business become a partner?

### Footer
* Contact information & operating hours
* Service areas
* Terms and Conditions & Privacy Policy
* Delivery Policy & Refund / Cancellation Policy
* Driver Application
* Business Partnership Application
* Social media links

---

## 4. Delivery-Order Journey

```mermaid
flowchart TD
    A["Enter pickup and destination"] --> B["Choose item and delivery time"]
    B --> C["Calculate delivery estimate"]
    C --> D["Confirm details and payment"]
    D --> E["Assign available rider"]
    E --> F["Live GPS tracking"]
    F --> G["Proof of delivery"]
    G --> H["Rating and receipt"]
```

### Order Form Fields
* Pickup address and contact person
* Store or business name
* Delivery address
* Recipient’s name and telephone number
* Package category
* Package size and approximate value
* Immediate or scheduled delivery
* Special instructions
* Preferred payment method
* Permission to share tracking updates

---

## 5. User Portals

### Customer Portal
* Dashboard
* New Delivery
* Active Deliveries
* Live Tracking
* Order History
* Saved Addresses
* Payments and Receipts
* Subscription
* Loyalty Rewards
* Support Tickets
* Profile and Notification Settings

### Driver Portal (Mobile-First)
* Go Online / Offline
* Assigned Deliveries
* Pickup Navigation
* Collection Confirmation
* Customer Contact
* Delivery Navigation
* Proof-of-Delivery Upload (Photo / Signature)
* Earnings Summary
* Motorcycle Inspection Checklist
* Accident or Incident Reporting
* Emergency Assistance

### Business Partner Portal
* Create individual & scheduled deliveries
* Manage branches
* View active orders
* Download invoices
* Track delivery performance
* Manage subscription package
* Add authorised employees
* Contact dedicated account manager

### Management Portal (Internal / Authorised Only)
* Live operations map
* Active order queue
* Automatic or manual rider assignment
* Customer management
* Driver verification
* Fleet and maintenance records
* Business partner management
* Pricing zones
* Promotions and referral codes
* Complaints and refunds
* Revenue and expense dashboard
* Delivery-time analytics
* Website content management
* Staff permissions
* Security and activity logs

---

## 6. Core Information Structure

| Record | Important Information |
| :--- | :--- |
| **Users** | Name, contact details, role and account status |
| **Orders** | Pickup, destination, service, price and status |
| **Drivers** | Licence status, availability, rating and location |
| **Motorcycles** | Registration, insurance and maintenance status |
| **Tracking events** | Rider coordinates, time and order status |
| **Payments** | Amount, method, payment status and reference |
| **Partners** | Business profile, branches, contract and subscription |
| **Proof of delivery** | Timestamp, recipient, image or signature |
| **Support tickets** | Issue, priority, assigned employee and resolution |
| **Promotions** | Code, discount, validity and usage limit |
| **Reviews** | Customer rating, comments and associated order |

---

## 7. Recommended Visual Identity

The design should feel fast, dependable and distinctly urban—not like a generic corporate courier site.

* **Primary Colour:** Swift Orange `#FF5A1F`
* **Dark Colour:** Road Black `#101820`
* **Background:** Warm White `#F7F7F2`
* **Success Colour:** Tracking Green `#16A34A`
* **Supporting Grey:** Asphalt Grey `#667085`
* **Headings:** Bold geometric sans-serif
* **Body Text:** Clean, highly readable sans-serif
* **Style:** Strong typography, route-line graphics, map elements, rounded cards, and clear status indicators
* **Motion:** Subtle route animations and delivery-status transitions
* **Responsiveness:** Designed mobile-first

---

## 8. Technical Framework

| Layer | Requirement |
| :--- | :--- |
| **Front end** | Responsive web application or progressive web app |
| **Back end** | Secure order, customer and dispatch services |
| **Database** | Relational database for users, orders, payments and fleet records |
| **Live tracking** | GPS updates with real-time order status |
| **Maps** | Address search, distance calculation and route display |
| **Payments** | South African-compatible secure payment gateway |
| **Notifications** | SMS, email, WhatsApp or push notifications |
| **Authentication** | Role-based customer, driver, partner and management access |
| **Storage** | Secure proof-of-delivery and business document storage |
| **Analytics** | Delivery time, revenue, rider and customer-service reporting |

---

## 9. Development Phases

### Phase 1: Launch Website
* Public marketing pages
* Mobile-responsive design
* Delivery request form
* Price-estimate interface
* Coverage checker
* WhatsApp and telephone fallback
* Business partnership form
* Driver application form
* Basic management dashboard

### Phase 2: Operational MVP
* Customer accounts
* Driver accounts
* Order management
* Rider assignment
* Online payments
* Live delivery status
* Digital receipts
* Proof of delivery

### Phase 3: Full Delivery Platform
* Real-time GPS map
* Business partner portal
* Subscriptions
* Loyalty and referral programme
* Automated notifications
* Fleet maintenance management
* Performance analytics

### Phase 4: Expansion Platform
* Dedicated mobile applications
* Route optimisation
* Automated driver allocation
* Multiple-city support
* Retailer integrations
* Electric motorcycle management
* Advanced B2B logistics

---

## 10. Important Business-Plan Correction & Financial Notes

* **Public vs Internal:** The internal financial projections should not appear on the public customer website.
* **Operating Shortfall Analysis:** Listed monthly expenses are **R80,000** (**R960,000 annually**), while projected Year 1 revenue is **R300,000**, resulting in an operating shortfall of approximately **R660,000 before start-up costs**.
* **Recommendation:** The objective of becoming operationally profitable within 12 months should be recalculated and revised before publishing or creating investor-facing materials.

---

## 11. Next Implementation Options

1. **One-page launch website** (Marketing + price estimator + WhatsApp/online booking).
2. **Complete customer-and-driver MVP** (End-to-end booking, driver dispatch, live tracking).
3. **Investor-focused business-plan website / pitch deck** (Revised unit economics & growth strategy).
