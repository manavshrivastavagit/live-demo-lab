/* Live Call Copilot
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const callScript=[
["Customer","Hi, my broadband bill jumped again and the speed is half what I pay for."],
["Agent","Let me pull up your account and line status."],
["Customer","This is the second month. I am thinking of switching providers."],
["Agent","I see a line fault and a plan change that was not confirmed."],
["Customer","So I was charged for an upgrade I never agreed to?"],
["Agent","That is what the record shows. I can reverse it and book an engineer."],
["Customer","Okay, if both happen today I will stay."]];
const copilotState=[
["Billing plus speed complaint","Negative, frustrated","Verify identity, open billing and line diagnostics","Billing dispute policy v14, line fault runbook",38],
["Account lookup in progress","Negative","Confirm account, summarise both issues back","Account summary template",42],
["Churn threat","Very negative","Acknowledge, offer save play, do not pitch upgrade","Retention save play, churn risk model",22],
["Root cause found","Improving","Explain fault and unconfirmed plan change plainly","Plan change audit trail",48],
["Trust breach, unconfirmed charge","Negative","Apologise, reverse charge, show confirmation","Charge reversal authority matrix",35],
["Resolution offered","Neutral to positive","Reverse charge, book engineer, send SMS confirmation","Engineer booking slots, today",62],
["Save conditional on today","Positive","Confirm both actions with times, close with summary","Retention confirmation checklist",78]];
let cTimer=null,cIdx=0;
function cRender(i){const s=copilotState[i];$("cIntent").textContent=s[0];$("cSent").textContent=s[1];
$("cAction").textContent=s[2];$("cKb").textContent=s[3];$("cMeter").style.width=s[4]+"%";
$("cEsc").textContent=s[4]<30?"high, supervisor notified":s[4]<50?"medium":"low";
$("cLatency").textContent="Suggestion latency in production target: under 800 ms from end of utterance.";}
$("cStart").onclick=()=>{clearInterval(cTimer);cIdx=0;$("cChat").innerHTML="";
cTimer=setInterval(()=>{if(cIdx>=callScript.length){clearInterval(cTimer);
const d=document.createElement("div");d.className="msg sys";d.textContent="Call ended. Summary, actions and retention outcome written to CRM.";$("cChat").appendChild(d);return;}
const[who,text]=callScript[cIdx];const d=document.createElement("div");
d.className="msg "+(who==="Customer"?"cust":"agent");d.textContent=who+": "+text;$("cChat").appendChild(d);
$("cChat").scrollTop=1e6;cRender(cIdx);cIdx++;},1600);};
$("cReset").onclick=()=>{clearInterval(cTimer);$("cChat").innerHTML='<div class="msg sys">Press start. Transcript lines stream in like a real call.</div>';
["cIntent","cSent","cAction"].forEach(id=>$(id).textContent="waiting");$("cKb").textContent="none yet";$("cEsc").textContent="low";};
