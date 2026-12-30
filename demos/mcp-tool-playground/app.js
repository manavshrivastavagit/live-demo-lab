// MCP Tool Playground, Personal Lab demo. Synthetic data, runs locally in the browser.
const $=id=>document.getElementById(id);let audit=[];
const TOOLS={'crm.lookup':{write:false,args:{customer_id:'CUST-1042'},req:['customer_id'],run:a=>'Customer '+a.customer_id+': Acme Retail, tier Gold, open tickets 2'},
'calendar.create':{write:true,args:{title:'Architecture review',start:'2027-01-05T10:00',duration_min:45},req:['title','start'],run:a=>'Event created: '+a.title+' at '+a.start},
'ticket.update':{write:true,args:{ticket_id:'TCK-77',status:'resolved'},req:['ticket_id','status'],run:a=>'Ticket '+a.ticket_id+' moved to '+a.status}};
function loadTool(){$('mcpArgs').value=JSON.stringify(TOOLS[$('mcpTool').value].args,null,2);}
$('mcpTool').addEventListener('change',loadTool);loadTool();
$('mcpBreak').addEventListener('click',()=>{const a=JSON.parse($('mcpArgs').value);delete a[TOOLS[$('mcpTool').value].req[0]];a.invented_field=true;$('mcpArgs').value=JSON.stringify(a,null,2);});
$('mcpRun').addEventListener('click',()=>{const name=$('mcpTool').value,tool=TOOLS[name];let args;try{args=JSON.parse($('mcpArgs').value);}catch(e){$('mcpOut').innerHTML='<div class="nudge">Invalid JSON. Call blocked before reaching the server.</div>';return;}
const missing=tool.req.filter(r=>!(r in args));const extra=Object.keys(args).filter(k=>!tool.req.includes(k)&&k!=='duration_min');
let decision,result;
if(missing.length||extra.length){decision='BLOCKED schema';result='Missing: '+(missing.join(', ')||'none')+' · Unknown fields: '+(extra.join(', ')||'none');}
else if(tool.write&&!$('mcpPerm').checked){decision='BLOCKED permission';result='Write tool needs explicit approval. Nothing executed.';}
else{decision='EXECUTED';result=tool.run(args);}
audit.unshift({name,decision,time:new Date().toLocaleTimeString()});
$('mcpOut').innerHTML='<div class="trace"><div class="step done"><b>Discover</b> <small>'+name+' schema loaded</small></div><div class="step done"><b>Validate</b> <small>'+(missing.length||extra.length?'schema errors found':'schema valid')+'</small></div><div class="step done"><b>'+decision+'</b><p class="note">'+result+'</p></div></div>';
$('mcpAudit').innerHTML='<table><tr><th>Time</th><th>Tool</th><th>Decision</th></tr>'+audit.map(a=>'<tr><td>'+a.time+'</td><td>'+a.name+'</td><td>'+a.decision+'</td></tr>').join('')+'</table>';});
