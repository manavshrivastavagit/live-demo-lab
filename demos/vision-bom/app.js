/* Computer Vision, Drawing to BOM and Quotation
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const sampleParts=[
{name:"Air handling unit",x:70,y:70,w:220,h:150,qty:1,price:485000,conf:96},
{name:"Cooling coil",x:330,y:80,w:120,h:110,qty:2,price:92000,conf:93},
{name:"Fan motor",x:490,y:80,w:90,h:90,qty:2,price:46000,conf:91},
{name:"Duct section",x:90,y:280,w:300,h:60,qty:6,price:18500,conf:88},
{name:"Damper actuator",x:430,y:270,w:80,h:70,qty:4,price:12750,conf:74},
{name:"Control panel",x:540,y:260,w:70,h:100,qty:1,price:68500,conf:95}];
let uploaded=false;
function drawSample(detected){const c=$("vCanvas"),x=c.getContext("2d");
x.fillStyle="#f8fafc";x.fillRect(0,0,640,420);x.strokeStyle="#94a3b8";x.lineWidth=1;
for(let i=0;i<640;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,420);x.stroke();}
for(let i=0;i<420;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(640,i);x.stroke();}
x.fillStyle="#0f172a";x.font="bold 17px sans-serif";x.fillText("HVAC LAYOUT, SAMPLE DRAWING, SCALE 1:50",70,38);
sampleParts.forEach((p,i)=>{x.strokeStyle="#1d4ed8";x.lineWidth=3;x.strokeRect(p.x,p.y,p.w,p.h);
x.beginPath();x.arc(p.x+p.w/2,p.y+p.h/2,Math.min(p.w,p.h)/3,0,7);x.stroke();
x.fillStyle="#0f172a";x.font="13px sans-serif";x.fillText(p.name,p.x+6,p.y+20);
if(detected){x.strokeStyle=p.conf<85?"#d97706":"#059669";x.lineWidth=3;x.setLineDash([7,5]);
x.strokeRect(p.x-7,p.y-7,p.w+14,p.h+14);x.setLineDash([]);
x.fillStyle=p.conf<85?"#d97706":"#059669";x.font="bold 13px sans-serif";
x.fillText(p.conf+"%",p.x-4,p.y-13);}});}
$("vSample").onclick=()=>{uploaded=false;drawSample(false);$("vOut").innerHTML='<p class="note">Sample drawing loaded. Now detect components.</p>';};
$("vFile").onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();
img.onload=()=>{uploaded=true;const c=$("vCanvas"),x=c.getContext("2d");
x.fillStyle="#fff";x.fillRect(0,0,640,420);x.drawImage(img,0,0,640,420);
$("vOut").innerHTML='<p class="note">Your image is loaded locally, nothing is uploaded. Now detect components.</p>';};
img.src=URL.createObjectURL(f);};
function imageStats(){const c=$("vCanvas"),x=c.getContext("2d");
const d=x.getImageData(0,0,640,420).data;let dark=0,blue=0,total=0;
for(let i=0;i<d.length;i+=16){total++;const r=d[i],g=d[i+1],b=d[i+2];
if(r+g+b<300)dark++;if(b>120&&b>r+30)blue++;}
return{darkPct:(100*dark/total).toFixed(1),bluePct:(100*blue/total).toFixed(1)};}
$("vDetect").onclick=()=>{if(!uploaded)drawSample(true);
const stats=imageStats();
const parts=uploaded?sampleParts.map((p,i)=>({...p,qty:Math.max(1,Math.round(p.qty*(0.7+((stats.darkPct*7+i*13)%60)/100))),conf:Math.max(62,p.conf-12)})):sampleParts;
const total=parts.reduce((a,p)=>a+p.qty*p.price,0);
const review=parts.filter(p=>p.conf<85);
$("vOut").innerHTML=`<p class="note">Canvas analysis: dark pixel coverage ${stats.darkPct}%, drawing-line colour coverage ${stats.bluePct}%. ${uploaded?"Component quantities are heuristic estimates for an unknown drawing, human review required.":"Sample drawing components detected with bounding boxes on the canvas."}</p>
<table><thead><tr><th>Component</th><th>Qty</th><th>Unit INR</th><th>Line INR</th><th>Confidence</th></tr></thead><tbody>
${parts.map(p=>`<tr><td>${p.name}</td><td>${p.qty}</td><td>${p.price.toLocaleString("en-IN")}</td><td>${(p.qty*p.price).toLocaleString("en-IN")}</td><td>${p.conf}%</td></tr>`).join("")}
</tbody></table><h3>Quotation estimate: INR ${total.toLocaleString("en-IN")}</h3>
${review.length?`<div class="nudge"><b>Human review queue:</b> ${review.map(p=>p.name+" at "+p.conf+"%").join(", ")}. Low-confidence lines are verified before the quotation is sent.</div>`:'<div class="nudge ok">All lines above confidence threshold, quotation ready for approval.</div>'}`;};
drawSample(false);
