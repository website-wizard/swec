export const INITIAL_BALANCE = 14862;
export const STATUSES = ['Submitted', 'Investigating', 'Resolved'];
export const LOCATIONS = {'sample-home':'Sample home', 'sample-business':'Sample business'};
export const ISSUES = {'no-power':'No power', intermittent:'Intermittent power / blinking lights', 'outdoor-light':'Outdoor light not working'};
export const METHODS = {card:'Sample card ···· 4242', bank:'Sample bank account ···· 6789'};
export const money = cents => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export const freshState = () => ({version:1,balance:INITIAL_BALANCE,payments:[],tickets:[]});
export function amountInCents(value) {
  const input = String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(input)) throw new Error('Enter a positive amount with no more than two decimal places.');
  const [whole, fraction=''] = input.split('.');
  const cents = Number(whole)*100 + Number(fraction.padEnd(2,'0'));
  if (!Number.isSafeInteger(cents) || cents < 1) throw new Error('Enter an amount of at least $0.01.');
  return cents;
}
export function validatePayment(state, cents, method) {
  if (!Number.isSafeInteger(cents) || cents < 1) throw new Error('Enter an amount of at least $0.01.');
  if (!(method in METHODS)) throw new Error('Choose a sample payment method.');
  if (state.balance === 0) throw new Error('Your sample balance is already paid. Reset the demo to try again.');
  if (cents > state.balance) throw new Error(`The amount cannot exceed your sample balance of ${money(state.balance)}.`);
  if (state.payments.length >= 100) throw new Error('The demo history is full. Reset the demo to start over.');
}
export function pay(state,{cents,method,declined=false,id,date}) {
  validatePayment(state,cents,method);
  if (declined) throw new Error('Demo payment declined. No balance was changed. Uncheck the decline option to try a successful payment.');
  if (state.payments.some(p=>p.id===id)) throw new Error('This sample payment has already been recorded.');
  return {...state,balance:state.balance-cents,payments:[{id,date,cents,method},...state.payments]};
}
export function createTicket(state,{location,type,details='',id,date}) {
  if (!(location in LOCATIONS) || !(type in ISSUES)) throw new Error('Choose a sample location and issue.');
  if (details.length>500) throw new Error('Keep sample details under 500 characters.');
  if (state.tickets.some(t=>t.location===location&&t.type===type&&t.status<2)) throw new Error('An open demo ticket already exists for this location and issue. Check your tickets below.');
  if (state.tickets.length>=50) throw new Error('The demo is limited to 50 tickets. Reset it to start over.');
  if (state.tickets.some(t=>t.id===id)) throw new Error('This ticket has already been recorded.');
  return {...state,tickets:[{id,date,updated:date,location,type,details:details.trim(),status:0},...state.tickets]};
}
export function advanceTicket(state,id,date) {
  if (!state.tickets.some(t=>t.id===id)) throw new Error('That demo ticket no longer exists.');
  return {...state,tickets:state.tickets.map(t=>t.id===id?{...t,status:Math.min(t.status+1,2),updated:date}:t)};
}
const validDate = x => typeof x==='string' && Number.isFinite(Date.parse(x));
const validID = x => typeof x==='string' && /^DEMO-(PAY|OUT)-[A-Z0-9-]{6,70}$/.test(x);
export function restoreState(raw) {
  if (!raw) return freshState();
  try {
    const s=JSON.parse(raw);
    if(s.version!==1 || !Number.isSafeInteger(s.balance)||s.balance<0||s.balance>INITIAL_BALANCE||!Array.isArray(s.payments)||s.payments.length>100||!Array.isArray(s.tickets)||s.tickets.length>50) throw Error();
    if(!s.payments.every(p=>validID(p.id)&&validDate(p.date)&&Number.isSafeInteger(p.cents)&&p.cents>0&&Object.hasOwn(METHODS,p.method))) throw Error();
    if(s.payments.reduce((sum,p)=>sum+p.cents,0)+s.balance!==INITIAL_BALANCE) throw Error();
    if(new Set(s.payments.map(p=>p.id)).size!==s.payments.length) throw Error();
    if(!s.tickets.every(t=>validID(t.id)&&validDate(t.date)&&validDate(t.updated)&&Object.hasOwn(LOCATIONS,t.location)&&Object.hasOwn(ISSUES,t.type)&&typeof t.details==='string'&&t.details.length<=500&&Number.isInteger(t.status)&&t.status>=0&&t.status<=2)) throw Error();
    if(new Set(s.tickets.map(t=>t.id)).size!==s.tickets.length) throw Error();
    return s;
  } catch { return freshState(); }
}
