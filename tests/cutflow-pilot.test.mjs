import test from "node:test";
import assert from "node:assert/strict";
import { summarizeSchedule, businessTimezone } from "../lib/dashboard-schedule.ts";
import { externalDepositState } from "../lib/payments/external-status.ts";
const now = new Date("2026-12-27T23:00:00Z");
const item = (id, start, end, status="confirmed", paymentStatus="deposit_paid") => ({id, startsAt:start, endsAt:end, status, paymentStatus, depositCents:1000, balanceCents:2000});
test("upcoming never falls back to past, completed or cancelled appointments",()=>{
  const rows=[item("past","2026-12-27T15:00Z","2026-12-27T16:00Z"),item("done","2026-12-28T15:00Z","2026-12-28T16:00Z","completed"),item("cancelled","2026-12-28T17:00Z","2026-12-28T18:00Z","cancelled")];
  assert.deepEqual(summarizeSchedule(rows,now,"America/New_York").upcoming,[]);
});
test("business timezone controls today and upcoming is sorted",()=>{
  const rows=[item("later","2026-12-28T03:00Z","2026-12-28T04:00Z"),item("first","2026-12-28T00:00Z","2026-12-28T01:00Z","pending_deposit","deposit_due")];
  const result=summarizeSchedule(rows,now,"America/New_York");
  assert.equal(result.today.length,2);assert.deepEqual(result.upcoming.map(x=>x.id),["first","later"]);assert.equal(result.pendingDeposits,1);
});
test("invalid dates and timezone do not crash or pollute schedule",()=>{
  assert.doesNotThrow(()=>new Intl.DateTimeFormat("en-US",{timeZone:businessTimezone("bad-zone")}));
  assert.equal(summarizeSchedule([item("invalid","bad","bad")],now,"UTC").today.length,0);
});
test("deposit confirmation requires both valid appointment and paid status",()=>{
  assert.equal(externalDepositState("pending_deposit","deposit_due"),"pending");
  assert.equal(externalDepositState("confirmed","deposit_paid"),"confirmed");
  assert.equal(externalDepositState("completed","paid"),"confirmed");
  assert.equal(externalDepositState("confirmed","deposit_due"),"unavailable");
  assert.equal(externalDepositState("cancelled","paid"),"unavailable");
  assert.equal(externalDepositState("confirmed","refunded"),"unavailable");
  assert.equal(externalDepositState("no_show","deposit_paid"),"unavailable");
});
