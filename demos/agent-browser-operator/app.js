// Agent Browser Operator, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);let timer=null;
const FLOWS={book:[['Plan','Open booking page, choose first slot, fill name and email, stop before submit'],['Act','Click Book demo [ref=b1]'],['Observe','Form visible: name, email, slot picker'],['Act','Type name and email, select Tue 10:00'],['Observe','Submit button enabled, irreversible step next']],
price:[['Plan','Open pricing section and read plan cards'],['Act','Scroll to pricing [ref=pricing]'],['Observe','Pro plan card visible'],['Act','Extract price text'],['Observe','Answer ready: Pro INR 4,999/month']],
ticket:[['Plan','Open support, fill subject and description, stop before submit'],['Act','Click Support [ref=b2]'],['Observe','Ticket form visible'],['Act','Type subject and description'],['Observe','Submit waits for approval']]};
$('opRun').addEventListener('click',()=>{clearInterval(timer);const steps=FLOWS[$('opTask').value];let i=0;$('opOut').innerHTML='<div class="trace" id="opTrace"></div>';
timer=setInterval(()=>{if(i<steps.length){$('opTrace').innerHTML+='<div class="step done"><b>'+steps[i][0]+'</b><p class="note">'+steps[i][1]+'</p></div>';i++;}
else{clearInterval(timer);const ok=$('opApprove').checked||$('opTask').value==='price';
$('opTrace').innerHTML+='<div class="nudge '+(ok?'ok':'')+'">'+(ok?'Task completed and verified against the goal. Trace saved for replay.':'Stopped before submit. Tick approval and run again, the agent never submits alone.')+'</div>';}},650);});
$('opReset').addEventListener('click',()=>{clearInterval(timer);$('opOut').innerHTML='';$('opApprove').checked=false;});
