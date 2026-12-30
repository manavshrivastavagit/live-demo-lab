// Multimodal Document Intelligence, Personal Lab demo. Synthetic data, runs locally in the browser.
const SAMPLES={invoice:"INVOICE INV-2026-1042\nVendor: Northwind Traders\nDate: 12 Dec 2026\nDue: 11 Jan 2027\nItem: Cloud support hours 40 x 2500 = 100000\nItem: Training seats 10 x 1500 = 15000\nSubtotal: 115000\nGST 18%: 20700\nTotal: INR 135700\nGSTIN: 29ABCDE1234F1Z5",contract:"MASTER SERVICES AGREEMENT MSA-88\nParty A: Acme Retail Ltd\nParty B: Bright Systems Pvt Ltd\nEffective: 01 Jan 2027\nTerm: 24 months\nValue: INR 4800000\nNotice period: 90 days\nGoverning law: Karnataka, India"};
const $=id=>document.getElementById(id);
function loadDoc(){$('docText').value=SAMPLES[$('docType').value];}
$('docType').addEventListener('change',loadDoc);loadDoc();
$('docFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=$('docImg');img.src=URL.createObjectURL(f);img.style.display='block';});
function field(name,val,conf){return{name,val:val||'Not found',conf:val?conf:0};}
$('docRun').addEventListener('click',()=>{const t=$('docText').value;const num=s=>{const m=t.match(new RegExp(s+'[^0-9]*([0-9,]+)','i'));return m?parseInt(m[1].replace(/,/g,'')):null;};
const fields=[field('Document ID',(t.match(/(INV|MSA)-[0-9-]+/)||[])[0],97),field('Vendor or Party',(t.match(/(?:Vendor|Party A):\s*(.+)/)||[])[1],94),field('Date',(t.match(/(?:Date|Effective):\s*(.+)/)||[])[1],96),field('Total value INR',(num('Total')||num('Value')||'').toLocaleString('en-IN'),92),field('Tax ID',(t.match(/GSTIN:\s*([A-Z0-9]+)/)||[])[1],88)];
const sub=num('Subtotal'),gst=num('GST'),tot=num('Total');const checks=[];
if(sub&&gst&&tot)checks.push(['Subtotal plus GST equals total',sub+gst===tot]);
checks.push(['Document ID present',!!fields[0].val&&fields[0].val!=='Not found']);
checks.push(['Date parsed',fields[2].conf>0]);
const review=fields.filter(f=>f.conf<90);
$('docOut').innerHTML='<h3>Extracted fields</h3><table><tr><th>Field</th><th>Value</th><th>Confidence</th></tr>'+fields.map(f=>'<tr><td>'+f.name+'</td><td>'+f.val+'</td><td>'+f.conf+'%</td></tr>').join('')+'</table><h3>Validation</h3>'+checks.map(c=>'<p class="note">'+(c[1]?'Pass':'Fail')+': '+c[0]+'</p>').join('')+'<div class="nudge '+(review.length?'':'ok')+'">Human review queue: '+(review.length?review.map(f=>f.name).join(', ')+' below 90% confidence':'empty, all fields above threshold')+'</div>';});
$('docApprove').addEventListener('click',()=>{$('docOut').innerHTML+='<div class="nudge ok">Review queue approved by human. Corrections would become training labels in production.</div>';});
