import test from "node:test";
import assert from "node:assert/strict";
import { isDirectProvider,directAccountHandle,directAccountLink,directMethodReady } from "../lib/payments/direct-account.ts";
test("only Cash App and Venmo are valid online appointment providers",()=>{for(const p of ["stripe","paypal","square","cash","",null,undefined])assert.equal(isDirectProvider(p),false);assert.equal(isDirectProvider("cash_app"),true);assert.equal(isDirectProvider("venmo"),true)});
test("Cash App recipient and exact amount",()=>assert.deepEqual(directAccountLink("cash_app","$BarberTest",1250),{url:"https://cash.app/$BarberTest/12.50",prefillsAmount:true}));
test("Venmo canonical profile link",()=>assert.deepEqual(directAccountLink("venmo","@Barber-Shop",1250),{url:"https://venmo.com/u/Barber-Shop",prefillsAmount:false}));
test("invalid handles and invalid amounts cannot produce payment links",()=>{for(const h of ["","$123","bad/path","https://evil.test","x@y"])assert.equal(directAccountHandle("cash_app",h),null);for(const amount of [0,-1,1.5,NaN,Infinity])assert.equal(directAccountLink("venmo","barber",amount),null);assert.equal(directAccountHandle("venmo","bad/path"),null)});
test("only enabled valid direct methods qualify for readiness",()=>{assert.equal(directMethodReady({provider:"stripe",account_handle:"barber",enabled:true}),false);assert.equal(directMethodReady({provider:"venmo",account_handle:"barber",enabled:false}),false);assert.equal(directMethodReady({provider:"cash_app",account_handle:"$barber",enabled:true}),true)});
