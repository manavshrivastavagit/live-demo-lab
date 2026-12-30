// Voice-to-Action Assistant, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);
document.querySelectorAll('[data-cmd]').forEach(b=>b.addEventListener('click',()=>{$('vaCmd').value=b.dataset.cmd;}));
$('vaMic').addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){$('vaOut').innerHTML='<div class="nudge">Speech recognition not available in this browser. Text path works fully, production uses streaming recognition with the same fallback.</div>';return;}
const r=new SR();r.lang='hi-IN';r.onresult=e=>{$('vaCmd').value=e.results[0][0].transcript;};r.start();});
let pending=null;
$('vaRun').addEventListener('click',()=>{const c=$('vaCmd').value,low=c.toLowerCase();
const hindi=/(kal|subah|ke saath|karo|mein|meri)/.test(low);
let intent='task.create',action='Create task';
if(/schedule|meeting|review|baje/.test(low)){intent='calendar.create';action='Create calendar event';}
if(/email|mail|bhejo/.test(low)){intent='email.send';action='Send email';}
const who=(c.match(/(?:with|saath|Email)\s+([A-Z][a-z]+)/)||[])[1]||'Not specified';
const when=/kal|tomorrow/.test(low)?'Tomorrow':/today|aaj/.test(low)?'Today':'Not specified';
const time=(c.match(/(\d{1,2})\s*(?:baje|am|pm|:00)/i)||[])[0]||'Not specified';
pending={intent,action};
$('vaOut').innerHTML='<div class="proof"><span class="pill">Language <b>'+(hindi?'Hindi mix':'English')+'</b></span><span class="pill">Intent <b>'+intent+'</b></span><span class="pill">Who <b>'+who+'</b></span><span class="pill">When <b>'+when+' '+time+'</b></span></div><div class="step done"><b>Action card: '+action+'</b><p class="note">'+c+'</p><div class="btns"><button id="vaConfirm">Confirm and execute</button><button class="secondary" id="vaCancel">Cancel</button></div></div>';
$('vaConfirm').addEventListener('click',()=>{$('vaOut').innerHTML+='<div class="nudge ok">Executed in simulation and written to audit log. In production this calls the calendar, email or task API with your credentials.</div>';});
$('vaCancel').addEventListener('click',()=>{$('vaOut').innerHTML+='<div class="nudge">Cancelled. Nothing executed.</div>';});});
