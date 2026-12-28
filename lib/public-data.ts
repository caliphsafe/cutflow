import { demoBarber, products as demoProducts, services as demoServices } from "./demo-data";
import type { Barber, PaymentOption, Product, Service } from "./types";
import { createAdminSupabaseClient } from "./supabase/admin";
import { createServerSupabaseClient } from "./supabase/server";
import { directMethodReady } from "./payments/direct-account";

export type PublicBarberData = { barber: Barber; services: Service[]; products: Product[]; demo: boolean };
export type PublicBarberOptions = { ownerPreview?: boolean };

export async function getPublicBarber(slug: string, options: PublicBarberOptions = {}): Promise<PublicBarberData | null> {
  const admin = createAdminSupabaseClient();
  const supabase = admin || await createServerSupabaseClient();
  if (!supabase) {
    const demoPaymentOptions: PaymentOption[] = [];
    return slug === demoBarber.slug ? { barber: { ...demoBarber, depositCents: 1000, primaryPaymentProvider: null, paymentOptions: demoPaymentOptions }, services: demoServices, products: demoProducts, demo: true } : null;
  }

  let profileQuery = supabase
    .from("barber_profiles")
    .select("id,slug,display_name,shop_name,headline,bio,address,city,phone,email,accent_color,booking_deposit_cents,stripe_account_id,accepting_bookings,storefront_published,primary_payment_provider,owner_user_id,profile_image_url,cover_image_url,shop_image_url,logo_image_url,gallery_image_urls")
    .eq("slug", slug);
  if (!options.ownerPreview) profileQuery = profileQuery.eq("active", true);
  const { data: profile } = await profileQuery.maybeSingle();

  if (profile && admin && !options.ownerPreview) {
    const { data: subscription } = await admin.from("subscriptions").select("status,trial_ends_at,current_period_end").eq("owner_user_id", profile.owner_user_id).maybeSingle();
    const status = subscription?.status || "";
    const trialValid = status === "trialing" && (!subscription?.trial_ends_at || new Date(subscription.trial_ends_at).getTime() > Date.now());
    const activeSubscription = status === "active" || trialValid || (status === "past_due" && subscription?.current_period_end && new Date(subscription.current_period_end).getTime() > Date.now());
    if (!activeSubscription) return null;
  }

  if (!profile || (!options.ownerPreview && profile.storefront_published === false)) {
    if (slug === demoBarber.slug) {
      return { barber: { ...demoBarber, depositCents: 1000, primaryPaymentProvider: null, paymentOptions: [] }, services: demoServices, products: demoProducts, demo: true };
    }
    return null;
  }

  const [{ data: serviceRows }, { data: productRows }, { data: externalRows }] = await Promise.all([
    supabase.from("services").select("id,name,description,duration_minutes,price_cents,category,active,image_url").eq("barber_id", profile.id).eq("active", true).order("sort_order"),
    supabase.from("products").select("id,name,description,price_cents,inventory_quantity,texture_tags,service_tags,pickup_only,active,image_url").eq("barber_id", profile.id).eq("active", true).order("sort_order"),
    admin
      ? admin.from("external_payment_methods").select("provider,label,account_handle,payment_url,enabled").eq("barber_id", profile.id).eq("enabled", true)
      : Promise.resolve({ data: [] as Array<{ provider: string; label: string; account_handle: string; payment_url: string; enabled: boolean }> }),
  ]);

  const paymentOptions: PaymentOption[] = [];
  // Only barber-owned direct payment accounts are offered for new appointments.
  for (const providerName of ["cash_app", "venmo"] as const) {
    const row = (externalRows || []).find((item) => item.provider === providerName);
    if (!row || !directMethodReady(row)) continue;
    paymentOptions.push({ provider: providerName, label: row.label, methods: [providerName === "cash_app" ? "Open Cash App" : "Open Venmo"], accountHandle: row.account_handle || "", paymentUrl: row.payment_url || "", verification: "payment_email" });
  }
  const barber: Barber = {
    id: profile.id,
    slug: profile.slug,
    displayName: profile.display_name,
    shopName: profile.shop_name,
    headline: profile.headline,
    bio: profile.bio,
    address: profile.address,
    city: profile.city,
    phone: profile.phone,
    email: profile.email,
    accent: profile.accent_color,
    stripeConnected: Boolean(profile.stripe_account_id),
    acceptingBookings: profile.accepting_bookings,
    depositCents: profile.booking_deposit_cents,
    primaryPaymentProvider: paymentOptions.length ? "external" : null,
    paymentOptions,
    profileImageUrl: profile.profile_image_url || "",
    coverImageUrl: profile.cover_image_url || "",
    shopImageUrl: profile.shop_image_url || "",
    logoImageUrl: profile.logo_image_url || "",
    galleryImageUrls: profile.gallery_image_urls || [],
  };

  const services: Service[] = (serviceRows || []).map((row) => ({ id: row.id, name: row.name, description: row.description, durationMinutes: row.duration_minutes, priceCents: row.price_cents, category: row.category, active: row.active, imageUrl: row.image_url || "" }));
  const products: Product[] = (productRows || []).map((row) => ({ id: row.id, name: row.name, description: row.description, priceCents: row.price_cents, inventory: row.inventory_quantity, textureTags: row.texture_tags || [], serviceTags: row.service_tags || [], pickupOnly: row.pickup_only, active: row.active, imageUrl: row.image_url || "" }));

  return { barber, services, products, demo: false };
}
