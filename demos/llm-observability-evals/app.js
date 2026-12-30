// LLM Observability and Evals, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);
$('obsDrift').addEventListener('input',()=>$('obsDriftV').textContent='Alert if quality under '+$('obsDrift').value+'%');
const CASES=['Refund window question','Leave policy question','Password reset steps','Pricing objection','Angry customer reply','Hindi support query'];
$('obsRun').addEventListener('click',()=>{let rows='',v1q=0,v2q=0,v1c=0,v2c=0;
CASES.forEach((c,i)=>{const a=78+((i*7)%15),b=86+((i*5)%12);v1q+=a;v2q+=b;const t1=420+i*60,t2=360+i*45;v1c+=t1;v2c+=t2;
rows+='<tr><td>'+c+'</td><td>'+a+'%</td><td>'+b+'%</td><td>'+t1+'</td><td>'+t2+'</td><td>'+(900+i*140)+' ms</td></tr>';});
v1q=Math.round(v1q/6);v2q=Math.round(v2q/6);const thr=+$('obsDrift').value;
const bar=(l,v)=>'<div class="bar-row"><span>'+l+'</span><div class="bar"><i style="width:'+v+'%"></i></div><span>'+v+'%</span></div>';
$('obsOut').innerHTML=bar('Prompt v1 quality',v1q)+bar('Prompt v2 quality',v2q)+'<div class="proof"><span class="pill">Tokens v1 <b>'+v1c+'</b></span><span class="pill">Tokens v2 <b>'+v2c+'</b></span><span class="pill">Illustrative cost v2 <b>$'+(v2c*0.000004).toFixed(4)+'</b></span></div><table><tr><th>Eval case</th><th>v1</th><th>v2</th><th>Tokens v1</th><th>Tokens v2</th><th>Latency</th></tr>'+rows+'</table><div class="nudge '+(v2q>=thr?'ok':'')+'">'+(v2q>=thr?'No drift alert. v2 quality '+v2q+'% is above threshold '+thr+'%, safe to canary.':'Drift alert. v2 quality '+v2q+'% is below threshold '+thr+'%, block rollout.')+' Regression diff: v2 wins on quality and tokens, watch Hindi query latency.</div>';});
