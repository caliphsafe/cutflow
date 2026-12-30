import Link from "next/link";
import { ArrowRight, CalendarCheck2, Check, CreditCard, UsersRound, PackageCheck, BarChart3, Store, CalendarDays, Clock3, ShieldCheck, ReceiptText, ChevronRight } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { Logo } from "@/components/Logo";
import { InstallAppButton } from "@/components/InstallAppButton";
import { PricingComparison } from "@/components/PricingComparison";
import { CUTFLOW_MONTHLY_PRICE_USD } from "@/lib/pricing";

const appointments = [
  { time: "9:00 AM", name: "Andre Collins", service: "Cut + beard", balance: "$50 due", initials: "AC" },
  { time: "10:30 AM", name: "Jordan Miles", service: "Signature cut", balance: "$54 due", initials: "JM" },
  { time: "12:00 PM", name: "Malik Thomas", service: "Loc edge + taper", balance: "$32 due", initials: "MT" },
];

const capabilities = [
  { icon: CalendarCheck2, title: "A schedule you can run", copy: "Manage availability, booking deposits, cancellations and upcoming appointments." },
  { icon: UsersRound, title: "Every client remembered", copy: "Keep their previous cut, preferences, notes, visit history and contact details together." },
  { icon: CreditCard, title: "Your payments, organized", copy: "Offer direct payment apps or connected card payments and track deposits and remaining balances." },
  { icon: PackageCheck, title: "Products ready for pickup", copy: "Recommend items at booking, reserve inventory and have them ready for the appointment." },
  { icon: BarChart3, title: "Know your business", copy: "Review sales, refunds, processing fees, net income and downloadable reports." },
  { icon: Store, title: "A booking page of your own", copy: "Publish services, prices, availability, photos and policies under your own shop identity." },
];

const questions = [
  ["Does Cutflow take a percentage of appointments?", "No. Cutflow charges a monthly software subscription, not an appointment commission. Normal fees from your chosen payment provider may still apply."],
  ["Where does customer money go?", "Customers pay through the barber's connected payment provider or directly to the barber's own payment app, depending on the available payment method."],
  ["Can customers manage their appointments?", "Confirmed customers can review their booking, add it to their calendar, reschedule or cancel according to your policies, and pay remaining balances."],
  ["Can I use Cutflow on my phone?", "Yes. Cutflow works in your mobile browser and can be added to the Home Screen on supported iPhone and Android devices."],
];

function ChairPreview() {
  return (
    <div className="cf-preview" aria-label="Example Cutflow workspace">
      <div className="cf-preview-top"><Logo compact href="/"/><span>Example workspace</span><span className="cf-preview-date"><CalendarDays size={15}/> Today</span></div>
      <div className="cf-preview-title"><div><span>Your schedule</span><h2>At the chair.</h2></div><span className="cf-preview-number">03<small> bookings</small></span></div>
      <div className="cf-preview-list">
        {appointments.map((appointment, index) => (
          <div className={`cf-preview-row ${index === 0 ? "cf-preview-next" : ""}`} key={appointment.time}>
            <time>{appointment.time}</time>
            <span className="cf-preview-avatar">{appointment.initials}</span>
            <div><strong>{appointment.name}</strong><span>{appointment.service}</span></div>
            <div className="cf-preview-payment"><span><Check size={13}/> Deposit paid</span><strong>{appointment.balance}</strong></div>
          </div>
        ))}
      </div>
      <div className="cf-preview-footer"><span><Clock3 size={16}/> Next appointment in 30 minutes</span><ChevronRight size={17}/></div>
    </div>
  );
}

function BookingPreview() {
  return (
    <div className="cf-booking-preview" aria-label="Example customer booking">
      <div className="cf-booking-top"><span className="cf-shop-avatar">RS</span><div><strong>Reed Studio</strong><span>Example booking page</span></div><CalendarCheck2 size={24}/></div>
      <div className="cf-booking-step"><span>Choose your service</span><span>1 of 4</span></div>
      {[
        ["Signature cut", "45 min", "$64"],
        ["Cut + beard", "60 min", "$60"],
        ["Loc edge + taper", "40 min", "$42"],
      ].map(([name,duration,price], index) => (
        <div key={name} className={`cf-booking-option ${index === 0 ? "selected" : ""}`}><span className="cf-option-dot">{index === 0 && <Check size={13}/>}</span><div><strong>{name}</strong><small>{duration}</small></div><b>{price}</b></div>
      ))}
      <div className="cf-booking-total"><span>Deposit due now</span><strong>$10.00</strong></div>
      <Link href="/b/marcus-studio" className="cf-action cf-action-dark">Try the booking demo <ArrowRight size={17}/></Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="cf-marketing">
      <div className="cf-hero-stage">
        <MarketingHeader/>
        <section className="cf-hero">
          <div className="cf-hero-copy">
            <h1>The business<br/>behind the <span>chair.</span></h1>
            <p>Booking, clients, payments and reports for independent barbers. One workspace built around the way you work.</p>
            <div className="cf-hero-actions"><Link className="cf-action cf-action-lime" href="/signup">Start your free trial <ArrowRight size={19}/></Link><Link className="cf-demo-link" href="/b/marcus-studio">View booking demo <ArrowRight size={16}/></Link></div>
            <div className="cf-hero-note"><Check size={16}/> 14-day free trial <span/> $0 Cutflow booking commission</div>
          </div>
          <div className="cf-hero-visual"><div className="cf-ribbon" aria-hidden="true"/><ChairPreview/></div>
        </section>
        <div className="cf-hero-base"><span>Built for independent barbers and shop owners.</span><a href="#platform">Explore Cutflow <ArrowRight size={17}/></a></div>
      </div>

      <section id="platform" className="cf-platform cf-section">
        <div className="cf-section-heading"><h2>From the first booking<br/>to the next cut.</h2><p>Everything stays connected, from the first appointment request to the final payment.</p></div>
        <div className="cf-capability-list">
          {capabilities.map(({icon: Icon,title,copy})=><article key={title}><Icon size={28} strokeWidth={1.7}/><div><h3>{title}</h3><p>{copy}</p></div></article>)}
        </div>
      </section>

      <section id="booking" className="cf-booking-section cf-section">
        <div className="cf-booking-visual"><div className="cf-booking-cut" aria-hidden="true"/><BookingPreview/></div>
        <div className="cf-booking-copy"><h2>Your booking page.<br/>Your business.</h2><p>Give customers a clear way to choose a service, book a real opening and pay the required deposit.</p><div className="cf-feature-lines"><div><CalendarCheck2/><span>Real availability and service durations</span></div><div><UsersRound/><span>Returning customers can reuse their last request</span></div><div><ShieldCheck/><span>Deposits are credited toward the appointment total</span></div><div><ReceiptText/><span>Private appointment page for changes and balances</span></div></div><Link className="cf-action cf-action-dark" href="/b/marcus-studio">See the booking experience <ArrowRight size={18}/></Link></div>
      </section>

      <section className="cf-payment-section">
        <div className="cf-section cf-payment-inner"><div><h2>Keep the money<br/>you earn.</h2><p>Cutflow charges a fixed monthly software subscription. There is no Cutflow commission on appointments, deposits or product payments. Normal payment-provider fees may still apply.</p><Link href="#pricing" className="cf-action cf-action-lime">View pricing <ArrowRight size={17}/></Link></div><div className="cf-payment-proof"><span>Cutflow booking commission</span><strong>$0</strong><span>One predictable monthly plan</span><div className="cf-payment-rule"/><div><span>Cash App and Venmo</span><span>Connected card payments</span></div></div></div>
      </section>

      <section id="pricing" className="cf-section cf-pricing">
        <div className="cf-section-heading"><h2>One complete plan.</h2><p>All of Cutflow's tools, without a percentage-based booking fee.</p></div>
        <div className="cf-price-layout"><article className="cf-plan"><span>Complete</span><div className="cf-plan-price">${CUTFLOW_MONTHLY_PRICE_USD}<small>/ month</small></div><p>14-day free trial. Cancel anytime.</p><ul>{["Online booking and branded storefront","Client profiles and haircut history","Direct payment apps and connected card payments","Reminders and appointment management","Products, inventory and reports","Mobile Home Screen app"].map(feature=><li key={feature}><Check size={17}/>{feature}</li>)}</ul><Link href="/signup?plan=pro" className="cf-action cf-action-dark">Start your free trial <ArrowRight size={18}/></Link></article><div className="cf-price-comparison"><h3>Compare the cost</h3><p>Illustrative comparison with a percentage-based booking commission. Does not include payment-processing fees.</p><PricingComparison/></div></div>
      </section>

      <section className="cf-section cf-faq"><h2>Common questions</h2><div>{questions.map(([q,a])=><details key={q}><summary>{q}<ChevronRight size={20}/></summary><p>{a}</p></details>)}</div></section>

      <section className="cf-final"><div className="cf-section"><div><h2>Keep business<br/>flowing.</h2><p>Get your own booking page and workspace up and running.</p></div><div className="cf-final-actions"><Link className="cf-action cf-action-dark" href="/signup">Start your free trial <ArrowRight size={19}/></Link><InstallAppButton/></div></div></section>
      <footer className="cf-footer"><div className="cf-footer-main"><Logo theme="dark"/><p>Booking and business tools for independent barbers.</p></div><div className="cf-footer-links"><a href="#platform">What it does</a><a href="#pricing">Pricing</a><Link href="/b/marcus-studio">Booking demo</Link><Link href="/login">Sign in</Link></div><small>© 2026 Cutflow</small></footer>
    </main>
  );
}
