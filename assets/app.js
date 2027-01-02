import {freshState,restoreState,amountInCents,validatePayment,pay,createTicket,advanceTicket,money,METHODS,STATUSES,LOCATIONS,ISSUES} from './model.js?v=portal-1';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const KEY='swec-concept-v1';
let state=freshState(), persistent=true, pending=null, toastTimer;
function readTickets(){
  const raw=localStorage.getItem(KEY);
  const {tickets}=restoreState(raw);
  if(raw && raw.includes('"payments"')) localStorage.setItem(KEY,JSON.stringify({version:1,tickets}));
  return tickets;
}
const login=$('#login');
if(login){
  const user=$('#account'), pass=$('#password');
  const account=$('#example-user').textContent, password=$('#example-pass').textContent;
  $('#fill-demo').onclick=()=>{
    user.value=account;
    pass.value=password;
    $('#login-error').textContent='';
    login.querySelector('button').focus();
  };
  login.onsubmit=e=>{
    e.preventDefault();
    if(user.value!==account || pass.value!==password){
      $('#login-error').textContent='Use the account and password shown in Demo Mode.';
      return;
    }
    login.reset();
    $('#entry').hidden=true;
    $('#bill').hidden=false;
    $('[data-balance]').focus();
  };
  window.addEventListener('pageshow',e=>{
    if(e.persisted){
      $('#payment-dialog').close();
      pending=null;
      state=freshState();
      $('#payment-success').hidden=true;
      $('#payment-error').textContent='';
      renderBilling();
    }
    $('#payment-form').reset();
    login.reset();
  });
}
const dateText = date => new Date(date).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
const id = kind => `DEMO-${kind}-${crypto.randomUUID().toUpperCase()}`;
const element=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
function notify(text){clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,6000);}
function current(){if(persistent){try{state.tickets=readTickets();}catch{persistent=false;}}return state;}
function save(next){state=next;if(persistent){try{localStorage.setItem(KEY,JSON.stringify({version:1,tickets:state.tickets}));}catch{persistent=false;notify('Browser storage is unavailable. Demo changes will last only while this page stays open.');}}}
current();
if(!persistent)notify('Browser storage is unavailable. Demo data will last only while this page stays open.');
const menu=$('.menu-toggle'), nav=$('#main-nav'), mobile=matchMedia('(max-width:760px)');
function sizeMenu(){menu.hidden=!mobile.matches;nav.hidden=mobile.matches;menu.setAttribute('aria-expanded','false');}
sizeMenu();mobile.addEventListener('change',sizeMenu);
menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));});
nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile.matches){nav.hidden=true;menu.setAttribute('aria-expanded','false');menu.focus();}});
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
$$('.reset-demo').forEach(button=>button.addEventListener('click',()=>$('#reset-dialog').showModal()));
$('#reset-confirm').addEventListener('click',()=>{save(freshState());pending=null;$('#reset-dialog').close();$('#payment-dialog')?.close();$('#payment-form')?.reset();$('#outage-form')?.reset();$$('.success-box').forEach(el=>el.hidden=true);$$('.form-error').forEach(el=>el.textContent='');render();notify('Sample payments and tickets have been reset.');});
function receipt(payment){
  const text=`SWEC WEBSITE CONCEPT — SAMPLE RECEIPT\nNOT A REAL PAYMENT. No funds were transferred.\n\nReceipt: ${payment.id}\nDate: ${dateText(payment.date)}\nFictional account: DEMO-1042\nSample payment: ${money(payment.cents)}\nMethod: ${METHODS[payment.method]}\n\nIndependent Website Wizard demonstration. Not affiliated with SWEC.\nFor real billing, visit https://www.swec.org/\n`;
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=element('a');link.href=url;link.download=`${payment.id}.txt`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderBilling(){
  if(!$('#payment-form'))return;
  $$('[data-balance]').forEach(el=>el.textContent=money(state.balance));
  $('#payment-amount').max=(state.balance/100).toFixed(2);
  $('#full-balance').disabled=state.balance===0;
  $('#payment-form button[type=submit]').disabled=state.balance===0;
  if(state.balance===0)$('#payment-amount').value='0.00';
  const history=$('#payment-history');history.replaceChildren();
  if(!state.payments.length){history.append(element('p','No sample payments yet. Your receipts will appear here.','muted'));return;}
  for(const p of state.payments){const row=element('div',undefined,'history-row'), info=element('div');info.append(element('strong',`${money(p.cents)} · Demo payment`),element('small',`${dateText(p.date)} · ${METHODS[p.method]}`));const button=element('button','Download sample receipt','text-button');button.type='button';button.addEventListener('click',()=>receipt(p));row.append(info,button);history.append(row);}
}
$('#full-balance')?.addEventListener('click',()=>{renderBilling();$('#payment-amount').value=(state.balance/100).toFixed(2);});
$('#payment-form')?.addEventListener('submit',event=>{
  event.preventDefault();$('#payment-error').textContent='';$('#payment-success').hidden=true;
  try{const cents=amountInCents($('#payment-amount').value),method=$('#payment-method').value;validatePayment(state,cents,method);pending={cents,method,declined:$('#decline-payment').checked,id:id('PAY'),date:new Date().toISOString()};$('#review-amount').textContent=money(cents);$('#review-method').textContent=METHODS[method];$('#confirm-error').textContent='';$('#payment-dialog').showModal();}
  catch(error){$('#payment-error').textContent=error.message;renderBilling();}
});
$('#payment-dialog')?.addEventListener('close',()=>{pending=null;});
$('#confirm-payment')?.addEventListener('click',()=>{
  if(!pending)return;
  const button=$('#confirm-payment');button.disabled=true;
  try{const payment=pending;state=pay(state,payment);pending=null;$('#payment-dialog').close();$('#payment-amount').value=(state.balance/100).toFixed(2);renderBilling();$('#payment-success').textContent=`Sample payment of ${money(payment.cents)} recorded. Remaining demo balance: ${money(state.balance)}. Your sample receipt is available below. No real funds were transferred.`;$('#payment-success').hidden=false;}
  catch(error){$('#payment-dialog').close();$('#payment-error').textContent=error.message;renderBilling();}
  finally{button.disabled=false;}
});
function renderTickets(){
  const list=$('#ticket-list');if(!list)return;list.replaceChildren();
  const filter=$('#ticket-filter').value;
  const tickets=state.tickets.filter(t=>filter==='all'||(filter==='open'?t.status<2:t.status===2));
  if(!tickets.length){list.append(element('p',state.tickets.length?'No demo tickets match this filter.':'No demo tickets yet. Try the form above.','panel muted'));return;}
  for(const t of tickets){const card=element('article',undefined,'panel ticket-card'),top=element('div',undefined,'between');top.append(element('h3',`${LOCATIONS[t.location]} · ${ISSUES[t.type]}`),element('span',`Demo: ${STATUSES[t.status]}`,`ticket-status ${t.status===2?'resolved':''}`));card.append(top,element('p',`${t.id} · Created ${dateText(t.date)}`,'ticket-meta'));if(t.details)card.append(element('p',t.details,'ticket-note'));const steps=element('div',undefined,'ticket-steps');STATUSES.forEach((status,i)=>steps.append(element('span',`${i+1}. ${status}`,i<=t.status?'done':'')));card.append(steps);if(t.status<2){const advance=element('button','Advance demo status','button secondary');advance.type='button';advance.addEventListener('click',()=>{try{save(advanceTicket(current(),t.id,new Date().toISOString()));renderTickets();notify(`Demo ticket advanced. No real crews are involved.`);}catch(error){notify(error.message);renderTickets();}});card.append(advance);}else card.append(element('p','Sample ticket completed. No real outage was reported.','small muted'));list.append(card);}
}
$('#outage-form')?.addEventListener('submit',event=>{
  event.preventDefault();$('#outage-error').textContent='';$('#outage-success').hidden=true;
  if(!$('#outage-ack').checked){$('#outage-error').textContent='Confirm that you understand this is a demo.';return;}
  try{const ticket={location:$('#outage-location').value,type:$('#outage-type').value,details:$('#outage-details').value,id:id('OUT'),date:new Date().toISOString()};save(createTicket(current(),ticket));$('#outage-form').reset();$('#ticket-filter').value='all';renderTickets();$('#outage-success').textContent=`Demo ticket created: ${ticket.id}. Track it below. This report was not sent to SWEC.`;$('#outage-success').hidden=false;}
  catch(error){$('#outage-error').textContent=error.message;}
});
$('#ticket-filter')?.addEventListener('change',renderTickets);
$('#resource-search')?.addEventListener('input',()=>{const query=$('#resource-search').value.trim().toLowerCase();let count=0;$$('.resource-item').forEach(link=>{link.hidden=!`${link.textContent} ${link.closest('section').querySelector('h3').textContent}`.toLowerCase().includes(query);if(!link.hidden)count++;});$$('.resource-group').forEach(group=>group.hidden=[...group.querySelectorAll('.resource-item')].every(link=>link.hidden));$('#resource-empty').hidden=count!==0;$('#resource-count').textContent=`${count} official resources found`;});
function render(){renderBilling();renderTickets();}
window.addEventListener('storage',event=>{if(event.key===KEY){current();render();}});
render();
