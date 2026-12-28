# Component contracts

| Component | Contract |
| --- | --- |
| ExternalPaymentPage | Render one consistent server-derived payment state. Copy the booking code and preserve provider navigation. Manual selection if clipboard fails; show check action and clear recovery. Poll visible pending/review screens, one in-flight request, timeout and retry. |
| externalPaymentState | Pure state mapping shared by initial route and status API. Confirmation requires matching paid records and a booked appointment. Expired, cancelled, refunded or inconsistent records must not show a payment confirmation. |
| directPaymentLink | Preserve existing Cash App recipient/amount link and configured Venmo profile link. Booking note remains a user action. |
| BookingWizard | Preserve service/time selection, customer details and server-side deposit flow. |
| DashboardShell | Preserve navigation and responsive layout; no redesign in this pilot. |
