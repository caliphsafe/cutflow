-- CutFlow direct balance ledger. Apply in a test database first.
-- No data deletion or changes to historical card payments.
begin;
create or replace function public.confirm_direct_balance(
  p_booking_id uuid, p_barber_id uuid, p_provider text, p_expected_cents integer, p_provider_fee_cents integer default 0
) returns jsonb
language plpgsql security invoker set search_path = public
as $$
declare
  b public.bookings%rowtype;
  label text;
begin
  if p_provider not in ('cash_app','venmo','cash') or p_provider is null then raise exception 'Unsupported payment method'; end if;
  select * into b from public.bookings where id = p_booking_id and barber_id = p_barber_id for update;
  if not found then raise exception 'Appointment not found'; end if;
  if b.status not in ('confirmed','checked_in','completed') then raise exception 'Appointment cannot accept a balance'; end if;
  if b.payment_status = 'paid' and b.balance_cents = 0 then return jsonb_build_object('alreadyPaid',true); end if;
  if b.payment_status <> 'deposit_paid' or b.balance_cents <= 0 or p_expected_cents is distinct from b.balance_cents then raise exception 'Balance changed or is not payable'; end if;
  if p_provider_fee_cents is null or p_provider_fee_cents < 0 or p_provider_fee_cents > b.balance_cents then raise exception 'Invalid provider fee'; end if;
  if p_provider = 'cash' and p_provider_fee_cents <> 0 then raise exception 'Cash has no provider fee'; end if;
  if exists (select 1 from public.payment_sessions where booking_id = b.id and purpose = 'service_balance' and status in ('created','pending','paid')) then raise exception 'Review the existing payment session before recording another balance'; end if;
  if exists (select 1 from public.transactions where booking_id = b.id and type = 'service_balance' and status in ('paid','partially_refunded','pending')) then raise exception 'Review the existing balance transaction before recording another'; end if;
  label := case p_provider when 'cash_app' then 'Cash App' when 'venmo' then 'Venmo' else 'Cash' end;
  insert into public.transactions (barber_id, client_id, booking_id, provider, provider_transaction_id, type, status, gross_cents, processor_fee_cents, platform_fee_cents, net_cents, payment_method_type, payment_method_label, description)
  values (b.barber_id, b.client_id, b.id, 'manual', 'direct-balance-' || b.id::text, 'service_balance', 'paid', b.balance_cents, p_provider_fee_cents, 0, b.balance_cents - p_provider_fee_cents, p_provider, label, 'Balance receipt verified by barber');
  update public.bookings set payment_status = 'paid', balance_cents = 0 where id = b.id;
  insert into public.booking_events (booking_id,event_type,details) values (b.id,'service_balance_paid',jsonb_build_object('provider',p_provider,'amount_cents',b.balance_cents,'confirmation_source','barber_verified'));
  return jsonb_build_object('alreadyPaid',false);
end;
$$;
revoke all on function public.confirm_direct_balance(uuid,uuid,text,integer,integer) from public, anon, authenticated;
grant execute on function public.confirm_direct_balance(uuid,uuid,text,integer,integer) to service_role;
create or replace function public.direct_balance_recording_ready() returns boolean
language sql stable security invoker set search_path = public
as $ select true $;
revoke all on function public.direct_balance_recording_ready() from public, anon, authenticated;
grant execute on function public.direct_balance_recording_ready() to service_role;
commit;
