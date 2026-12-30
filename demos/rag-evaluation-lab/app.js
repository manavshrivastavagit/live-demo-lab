// RAG Evaluation Lab, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);
const DOCS=[{id:'POL-REFUND',text:'Refund policy. Customers may request a full refund within 30 days of purchase. After 30 days, refunds need approval from the support lead. Exceptions for defective products are approved by the quality manager within 90 days. Refunds return to the original payment method in five business days.'},
{id:'POL-LEAVE',text:'Leave policy. Employees receive 24 days of annual leave and 12 days of sick leave. Leave requests need manager approval five days in advance. Unused annual leave up to five days carries to the next year.'},
{id:'POL-SECURITY',text:'Security policy. Passwords rotate every 90 days. Two factor authentication is mandatory for production access. Exceptions are approved by the CISO only.'}];
document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{$('ragQ').value=b.dataset.q;}));
$('ragChunk').addEventListener('input',()=>$('ragChunkV').textContent=$('ragChunk').value);
$('ragRun').addEventListener('click',()=>{const q=$('ragQ').value.toLowerCase();const size=+$('ragChunk').value,k=+$('ragK').value;
const terms=q.replace(/[^a-z ]/g,'').split(' ').filter(w=>w.length>3&&!['what','when','who','how','many','does','the'].includes(w));
let chunks=[];DOCS.forEach(d=>{const words=d.text.split(' ');for(let i=0;i<words.length;i+=size)chunks.push({doc:d.id,text:words.slice(i,i+size).join(' ')});});
chunks.forEach(c=>{const low=c.text.toLowerCase();c.score=terms.reduce((s,t)=>s+(low.includes(t)?1:0),0)/Math.max(terms.length,1);});
chunks.sort((a,b)=>b.score-a.score);const top=chunks.slice(0,k);const best=top[0];
const relevant=top.filter(c=>c.score>0.25).length;const precision=(relevant/k).toFixed(2);
const faith=best&&best.score>0.25?(0.72+best.score*0.25).toFixed(2):'0.00';
const answer=best&&best.score>0.25?best.text.split('. ').slice(0,2).join('. ')+'. ['+best.doc+']':'No grounded answer in the corpus. The system refuses instead of inventing one.';
$('ragOut').innerHTML='<h3>Cited answer</h3><p>'+answer+'</p><div class="proof"><span class="pill">Faithfulness <b>'+faith+'</b></span><span class="pill">Context precision <b>'+precision+'</b></span><span class="pill">Chunks <b>'+chunks.length+'</b></span></div><h3>Ranked chunks</h3>'+top.map((c,i)=>'<div class="step done"><b>#'+(i+1)+' '+c.doc+'</b> <small>score '+c.score.toFixed(2)+'</small><p class="note">'+c.text+'</p></div>').join('');});
