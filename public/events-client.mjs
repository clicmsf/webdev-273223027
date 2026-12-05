import { createEventEditor } from './event-editor.mjs';

const list=document.querySelector('#events');
const message=document.querySelector('#message');
const errorBox=document.querySelector('#error');
const refresh=document.querySelector('#retry');
const providerResult = new URLSearchParams(location.search).get('provider');
if (providerResult) {
 const messages = new Map([
  ['linked', 'Account linked. You can now use it to sign in.'],
  ['different-email', 'The verified provider email must match your Club Events email.'],
  ['unverified', 'Your provider did not confirm a verified email for this account.'],
  ['already-linked', 'An account is already linked for this provider.'],
  ['unavailable', 'Provider sign-in is unavailable. Your password sign-in still works.'],
  ['cancelled', 'Account linking was cancelled.'],
 ]);
 const status = document.querySelector('#provider-message');
 status.textContent = messages.get(providerResult) || 'Account linking expired or could not be verified. Start again.';
 status.hidden = false;
 history.replaceState(null, '', location.pathname);
}
// Server snapshots belong to this screen; only the signed-in member's registrations arrive.
const state={events:[],registrations:[],busy:false};
async function request(path,options={}) {
 const response=await fetch(path,{credentials:'same-origin',...options});
 if (response.status===401) {window.location.assign('/login');throw new Error('Please sign in again');}
 const data=response.status===204?null:await response.json();
 if (!response.ok) throw new Error(data.message || data.error || 'Request failed');
 return data;
}
function busy(value) {
 state.busy=value; list.setAttribute('aria-busy',String(value));refresh.disabled=value;
 for(const button of list.querySelectorAll('button')) button.disabled=value || button.dataset.full==='true';
}
function showError(error) {
 errorBox.hidden=false;
 errorBox.textContent=error instanceof TypeError?'Could not reach the server. Check your connection and try again.':error.message;
 refresh.textContent='Try again';
}
function render() {
 list.replaceChildren();
 for(const event of state.events) {
  const article=document.createElement('article');article.className='event';
  const date=document.createElement('p');date.className='date';date.textContent=new Date(event.date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
  const title=document.createElement('h2');title.textContent=event.title;
  const details=document.createElement('p');details.textContent=[event.club,event.location].filter(Boolean).join(' · ');
  const available=document.createElement('p');available.className='places';available.textContent=`${event.free_places} places available`;
  const reservation=state.registrations.find(r=>r.event_id===event.id);
  const button=document.createElement('button');button.type='button';
  button.textContent=reservation?'Cancel reservation':event.free_places?'Reserve a place':'Event full';
  button.setAttribute('aria-label',`${button.textContent}: ${event.title}`);
  button.dataset.full=String(!reservation && event.free_places<=0);
  button.disabled=button.dataset.full==='true';
  if(reservation) {const confirmed=document.createElement('p');confirmed.className='confirmed';confirmed.textContent='Your place is reserved';article.append(confirmed);}
  button.addEventListener('click',async()=>{
   if(state.busy) return;busy(true);errorBox.hidden=true;message.textContent=reservation?'Cancelling reservation...':'Reserving your place...';
   try {
    await request(reservation?`/api/registrations/${reservation.id}`:'/api/registrations',reservation?{method:'DELETE'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId:event.id})});
    await load(reservation?'Reservation cancelled. Your place is available again.':'Your place is reserved.');
    list.querySelector(`article[data-event-id="${event.id}"] button`)?.focus();
   } catch(error) {message.textContent='Your request could not be completed. Refresh to see current availability.';showError(error);busy(false);}
  });
  article.dataset.eventId=event.id;
  article.append(date,title,details,available,button);
  if(event.can_manage) editor.addControls(article,event);
  list.append(article);
 }
}
async function load(success='') {
 busy(true);errorBox.hidden=true;message.textContent='Loading events...';
 try {
  const [events,registrations,me]=await Promise.all([request('/api/events'),request('/api/registrations'),request('/api/me')]);
  state.events=events.events;state.registrations=registrations.registrations;
  document.querySelector('#poster-panel').hidden=me.user.role!=='organizer';
  render();
  message.textContent=success || (state.events.length?`${state.events.length} upcoming events. Choose an event to reserve a place.`:'No upcoming events yet. Check back soon or refresh to look for new activities.');
  refresh.textContent='Refresh events';
 } catch(error) {message.textContent='Events could not be refreshed.';showError(error);}
 finally {busy(false);}
}
refresh.addEventListener('click',()=>load());
document.querySelector('#logout').addEventListener('click',async()=>{
 try {await request('/api/logout',{method:'POST'});window.location.assign('/login');}
 catch(error){showError(error);}
});
const editor=createEventEditor({request,load});
load();
