/* Multi-Agent Operations Hub
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const agentPlans={
launch:[["Planner","Break brief into audience, positioning, proof, channels","plan.create",420,0.012],
["Retriever","Fetch product facts, customer proof, competitor notes","kb.search x3",680,0.008],
["Drafter","Write launch brief with claims tied to sources","doc.draft",1900,0.045],
["Critic","Check every claim against retrieved evidence, flag 2 unsupported lines","eval.claims",760,0.018],
["Approver","Human gate, brief approved with flagged lines removed","approval.request",300,0.002]],
churn:[["Planner","Define churn segments, signals, save-play options","plan.create",390,0.011],
["Retriever","Pull usage, support and billing signals for at-risk accounts","crm.query, usage.query",840,0.010],
["Drafter","Draft save play per segment with owner and timing","doc.draft",1700,0.041],
["Critic","Challenge causality, separate correlation from cause","eval.causality",720,0.017],
["Approver","Human gate, save play approved for top segment first","approval.request",280,0.002]],
vendor:[["Planner","Define evaluation criteria and weights","plan.create",360,0.010],
["Retriever","Collect vendor docs, pricing, security posture","kb.search x5, web.fetch",920,0.012],
["Drafter","Build comparison table with evidence links","doc.draft",1800,0.044],
["Critic","Check pricing dates and missing criteria","eval.claims",700,0.016],
["Approver","Human gate, shortlist approved for proof of concept","approval.request",260,0.002]]};
$("aRun").onclick=()=>{const steps=agentPlans[$("aTask").value];
$("aTrace").innerHTML=steps.map((s,i)=>`<div class="step" id="step${i}"><b>${s[0]}</b> <small>${s[2]}</small><br>${s[1]}<br><small class="meta">waiting</small></div>`).join("");
$("aFinal").innerHTML="";let i=0,totalMs=0,totalCost=0;
const tick=()=>{if(i>0){const prev=$("step"+(i-1));prev.classList.remove("active");prev.classList.add("done");}
if(i>=steps.length){$("aFinal").innerHTML=`<div class="nudge ok"><b>Task complete.</b> Total simulated latency ${(totalMs/1000).toFixed(1)} s, illustrative cost $${totalCost.toFixed(3)}, every claim traceable to a tool call, human approved before release.</div>`;return;}
const s=steps[i],el=$("step"+i);el.classList.add("active");
el.querySelector(".meta").textContent="running, tool call "+s[2];
setTimeout(()=>{totalMs+=s[3];totalCost+=s[4];
el.querySelector(".meta").textContent=`done in ${s[3]} ms, illustrative cost $${s[4].toFixed(3)}`;
i++;tick();},Math.min(1100,300+s[3]/2));};tick();};
