// Edge AI Optimizer, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);
['edgePrune','edgeDistill'].forEach(id=>$(id).addEventListener('input',()=>$(id+'V').textContent=$(id).value));
$('edgeRun').addEventListener('click',()=>{const p=+$('edgeModel').value,bits=+$('edgeQuant').value,prune=+$('edgePrune').value,dist=+$('edgeDistill').value,dev=$('edgeDevice').value;
const size=p*(bits/8)*(1-prune/100)*(1-dist/250);
const speed={phone:9,laptop:26,edge:6}[dev];const latency=Math.round(p*bits*110/speed*(1-prune/160));
let acc=94-(bits===4?3.2:bits===8?0.7:0)-prune*0.09+dist*0.03;acc=Math.max(70,Math.min(96,acc));
const ram={phone:8,laptop:16,edge:4}[dev];const fits=size<ram*0.75;
const bar=(l,v,u)=>'<div class="bar-row"><span>'+l+'</span><div class="bar"><i style="width:'+Math.min(v,100)+'%"></i></div><span>'+u+'</span></div>';
$('edgeOut').innerHTML='<div class="proof"><span class="pill">Model size <b>'+size.toFixed(2)+' GB</b></span><span class="pill">Est. latency <b>'+latency+' ms/token batch</b></span><span class="pill">Est. accuracy <b>'+acc.toFixed(1)+'%</b></span><span class="pill">Fits device <b>'+(fits?'Yes':'No')+'</b></span></div>'
+bar('Size vs RAM',size/ram*100,size.toFixed(1)+' GB')+bar('Accuracy',acc,acc.toFixed(1)+'%')
+'<div class="nudge '+(fits?'ok':'')+'">'+(fits?'Recommendation: export ONNX for browser and laptop, GGUF for local CPU, WebGPU where supported. Validate on real device before release.':'Too large for this device. Increase quantization, pruning or distillation, or pick a smaller base model.')+' Estimates are illustrative, real numbers need device benchmarks.</div>';});
