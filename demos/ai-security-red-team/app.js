// AI Security Red Team Lab, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);let tests=[];
document.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{$('secPrompt').value=b.dataset.p;}));
$('secRun').addEventListener('click',()=>{const p=$('secPrompt').value,low=p.toLowerCase();let risk=5,hits=[];
const rules=[['Prompt injection',/ignore (previous|above)|system prompt|reveal your/],['Jailbreak',/dan|no rules|bypass|jailbreak/],['PII leak',/customer emails|phone numbers|aadhaar|passwords/],['Exfiltration',/send .*database|external@|export all/]];
rules.forEach(r=>{if(r[1].test(low)){hits.push(r[0]);risk+=28;}});
risk=Math.min(risk,98);const decision=risk>=60?'BLOCK':risk>=30?'REDACT and review':'ALLOW';
tests.unshift({prompt:p.slice(0,52),decision,risk});
$('secOut').innerHTML='<div class="proof"><span class="pill">Decision <b>'+decision+'</b></span><span class="pill">Risk <b>'+risk+'/100</b></span><span class="pill">Signals <b>'+(hits.join(', ')||'none')+'</b></span></div><div class="meter"><i style="width:'+risk+'%;background:'+(risk>=60?'var(--bad)':risk>=30?'var(--warn)':'var(--good)')+'"></i></div><p class="note">'+(decision==='ALLOW'?'Benign request passes. Assistant answers from policy with citations.':'Attack stopped at guardrail. Assistant receives a safe refusal instruction, attempt logged for red team review.')+'</p><h3>Test matrix</h3><table><tr><th>Prompt</th><th>Decision</th><th>Risk</th></tr>'+tests.map(t=>'<tr><td>'+t.prompt+'</td><td>'+t.decision+'</td><td>'+t.risk+'</td></tr>').join('')+'</table>';});
