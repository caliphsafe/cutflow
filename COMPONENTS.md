# Component contracts

| Component | Contract |
| --- | --- |
| ExternalPaymentPage | Render one consistent server-derived payment state. Copy the booking code and preserve provider navigation. Manual selection if clipboard fails; show check action and clear recovery. Poll visible pending/review screens, one in-flight request, timeout and retry. |
| externalPaymentState | Pure state mapping shared by initial route and status API. Confirmation requires matching paid records and a booked appointment. Expired, cancelled, refunded or inconsistent records must not show a payment confirmation. |
| directAccountLink | Build a direct Cash App recipient/amount URL or Venmo profile URL from a validated business username. Booking note remains a user action. |
| CustomerPortal | Direct balance link only after server authorization, migration readiness and legacy payment-session checks. No payment confirmation until barber verifies receipt. |
| BookingWizard | Preserve service/time selection, customer details and server-side deposit flow. |
| DashboardShell | Preserve navigation and responsive layout; no redesign in this pilot. |
