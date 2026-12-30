/* Ticket Triage, Fine-Tuning Ladder
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const queues=[
["Infrastructure, P1",/down|outage|database|server|crash|unavailable|revenue impact|production/,1],
["Billing",/invoice|charge|refund|payment|billing|price|subscription cost/,3],
["Account and Access",/password|login|log in|two factor|access|permission|account/,3],
["Product, Feature Request",/feature|dark mode|request|enhancement|would help/,4],
["Integrations",/api|webhook|integration|sync|import|export/,3],
["General Support",/how|help|question|issue|problem/,3]];
function triage(text){const t=text.toLowerCase();let best=null;
queues.forEach(([name,re,prio])=>{const m=t.match(new RegExp(re.source,"g"));const score=m?m.length:0;
if(!best||score>best.score)best={name,prio,score};});
const urgent=/urgent|down|revenue|customers cannot|critical|asap/.test(t);
const confidence=best.score===0?0.42:Math.min(0.97,0.62+best.score*0.11+(urgent?0.05:0));
return{queue:best.name,priority:urgent?1:best.prio,confidence};}
$("tRun").onclick=()=>{const text=$("tInput").value.trim();
if(!text){$("tOut").innerHTML='<p class="note">Type a ticket first.</p>';return;}
const r=triage(text);const human=r.confidence<0.75;
$("tOut").innerHTML=`<div class="card"><p>Queue: <b>${r.queue}</b></p><p>Priority: <b>P${r.priority}</b></p>
<p>Confidence: <b>${Math.round(r.confidence*100)}%</b></p><div class="meter"><i style="width:${Math.round(r.confidence*100)}%"></i></div>
<p class="note">${human?"Below 75% confidence, routed to human-in-loop queue. This is the 10% that protects accuracy.":"Above confidence threshold, auto-routed in seconds with audit log."}</p></div>`;};
document.querySelectorAll("[data-ticket]").forEach(b=>b.onclick=()=>{$("tInput").value=b.dataset.ticket;$("tRun").click();});
$("tRun").click();
