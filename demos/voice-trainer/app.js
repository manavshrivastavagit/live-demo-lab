/* Realtime Voice Agent Trainer
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const scenarios={
billing:["This is the third month my bill is wrong. You charged me twice again and nobody fixes it.","I already called twice. Why should I believe you this time?","Fine. What exactly will you do, and by when?","And if it happens again next month?"],
outage:["Internet is down again. Third time this month. I work from home, this is costing me money.","Your app just says engineers are working on it. That tells me nothing.","How long will this take, honestly?","What compensation do I get for three outages?"],
refund:["I returned the device six weeks ago and still no refund. This feels like theft.","Every agent says five working days. It has been thirty.","Who owns this now? I want a name and a date.","If the money is not back this week, I am cancelling everything."]};
let vTurn=0,vActive=false,vReplies=[];
function vAdd(text,who){const d=document.createElement("div");d.className="msg "+who;d.textContent=text;$("vChat").appendChild(d);$("vChat").scrollTop=1e6;}
function vSignals(t){t=t.toLowerCase();return{
empathy:/sorry|understand|frustrat|apolog/.test(t),ownership:/i will|i'll|i am going|let me|my responsibility|i own/.test(t),
action:/check|refund|credit|escalat|fix|send|call you|update|resolve/.test(t),question:/\?|can you|could you|when did|which/.test(t),
timeline:/today|tomorrow|within|by \w+day|hours|minutes|date/.test(t),closing:/stay with you|until|follow up|confirm|anything else/.test(t)};}
function vNudge(sig){const missing=[["empathy","Name the feeling first. Try: I understand this is frustrating, and I am sorry."],["ownership","Take ownership in first person. Try: I will own this until it is fixed."],["action","Give one concrete next step, not a promise to look into it."],["timeline","Add a time commitment. By when, exactly?"],["question","Ask one clarifying question to show you are diagnosing, not deflecting."]].find(m=>!sig[m[0]]);
const n=$("vNudge");n.hidden=false;n.className="nudge"+(missing?"":" ok");
n.textContent=missing?"Live nudge: "+missing[1]:"Live nudge: strong reply. Empathy, ownership, action and timeline all present.";}
$("vStart").onclick=()=>{vTurn=0;vReplies=[];vActive=true;$("vChat").innerHTML="";$("vRubric").innerHTML="";
vAdd("Call started. You are the agent. The customer is frustrated.","sys");
vAdd(scenarios[$("vScenario").value][0],"cust");$("vScore").textContent="Listening. Reply to the customer.";$("vInput").focus();};
function vSend(){if(!vActive){vAdd("Press Start call first.","sys");return;}
const t=$("vInput").value.trim();if(!t)return;$("vInput").value="";vAdd(t,"agent");vReplies.push(t);
const sig=vSignals(t);vNudge(sig);
const hits=Object.values(sig).filter(Boolean).length;$("vScore").textContent="Last reply signals: "+hits+" of 6 rubric behaviours detected.";
vTurn++;const lines=scenarios[$("vScenario").value];
setTimeout(()=>{if(vTurn<lines.length)vAdd(lines[vTurn],"cust");else{vAdd("Customer: Okay. I will hold you to that. Thank you.","cust");vRubric();}},650);}
$("vSend").onclick=vSend;$("vInput").addEventListener("keydown",e=>{if(e.key==="Enter")vSend();});
function vRubric(){vActive=false;if(!vReplies.length){$("vRubric").innerHTML='<p class="note">No agent replies to score. Start the call and reply first.</p>';return;}
const totals={empathy:0,ownership:0,action:0,question:0,timeline:0,closing:0};
vReplies.forEach(r=>{const s=vSignals(r);Object.keys(totals).forEach(k=>{if(s[k])totals[k]++;});});
const rows=Object.entries(totals).map(([k,v])=>{const pct=Math.round(100*v/vReplies.length);
return `<tr><td>${k}</td><td>${v} of ${vReplies.length} replies</td><td><div class="meter"><i style="width:${pct}%"></i></div></td><td>${pct}%</td></tr>`;}).join("");
const overall=Math.round(Object.values(totals).reduce((a,b)=>a+b,0)/(6*vReplies.length)*100);
$("vRubric").innerHTML=`<h3>Post-call rubric: ${overall}%</h3><table><thead><tr><th>Behaviour</th><th>Evidence</th><th></th><th>Score</th></tr></thead><tbody>${rows}</tbody></table>
<p class="note">Team lead view: retrain the lowest behaviour first. Production rubric also scores policy accuracy, sentiment recovery and satisfaction.</p>`;}
$("vEnd").onclick=vRubric;
$("vSpeak").onclick=()=>{const lines=scenarios[$("vScenario").value];const text=lines[Math.min(vTurn,lines.length-1)];
if("speechSynthesis" in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text));}
else vAdd("Speech synthesis is not available in this browser. Text mode continues.","sys");};
$("vMic").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){vAdd("Speech recognition is not available in this browser. Type your reply instead.","sys");return;}
const r=new SR();r.lang="en-IN";r.onresult=e=>{$("vInput").value=e.results[0][0].transcript;vSend();};
r.onerror=()=>vAdd("Microphone unavailable or permission denied. Type your reply instead.","sys");r.start();};
