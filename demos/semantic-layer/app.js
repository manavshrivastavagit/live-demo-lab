/* Enterprise Semantic Layer, Text-to-SQL
   Live Demo Lab, Manav Shrivastava. Synthetic data only.
   Sections: data, state, rendering, handlers, init. Shared styles: ../../assets/styles.css */

"use strict";
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const warehouse={regions:[["North",4820000,12400],["South",3910000,10850],["East",2740000,7600],["West",4480000,11900]],
products:[["Voice AI Suite",3120000],["Copilot Desktop",2680000],["Semantic Layer",1940000],["Vision QA",1210000],["Agent Hub",980000]],
months:[["Jan",1180000],["Feb",1245000],["Mar",1390000],["Apr",1420000],["May",1515000],["Jun",1640000]],
categories:[["Software",2.1],["Hardware",6.8],["Services",3.4],["Accessories",9.2]],
channels:[["Direct",6840000],["Partner",4120000],["Online",2980000]]};
const presets=["Revenue by region this quarter","Top products by revenue","Orders by month","Return rate by category","Revenue by channel","Average order value by region","Delete all customer records"];
$("sPresets").innerHTML=presets.map(p=>`<button class="secondary" data-q="${esc(p)}">${esc(p)}</button>`).join("");
document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{$("sQ").value=b.dataset.q;sRun();});
function bars(rows,fmt){const max=Math.max(...rows.map(r=>r[1]));
return rows.map(r=>`<div class="bar-row"><span>${esc(r[0])}</span><div class="bar"><i style="width:${Math.round(100*r[1]/max)}%"></i></div><span>${fmt(r[1])}</span></div>`).join("");}
const money=v=>"INR "+(v/100000).toFixed(1)+" lakh";
function sRun(){const q=$("sQ").value.toLowerCase();let title,rows,fmt,sql,metric;
if(/delete|drop|update|insert|truncate/.test(q)){
$("sOut").innerHTML=`<div class="nudge"><b>Guardrail blocked this request.</b> The semantic layer is read-only. Write operations are refused, logged, and never reach the warehouse.</div>
<pre>trace: intent=write_operation guardrail=READ_ONLY result=BLOCKED</pre>`;return;}
else if(/product/.test(q)){title="Revenue by product";rows=warehouse.products;fmt=money;metric="net_revenue";
sql="SELECT product_name, SUM(net_revenue) AS revenue\nFROM semantic.sales\nGROUP BY product_name ORDER BY revenue DESC";}
else if(/month|trend/.test(q)){title="Revenue by month";rows=warehouse.months;fmt=money;metric="net_revenue";
sql="SELECT month, SUM(net_revenue) AS revenue\nFROM semantic.sales GROUP BY month ORDER BY month";}
else if(/return/.test(q)){title="Return rate by category";rows=warehouse.categories;fmt=v=>v+"%";metric="return_rate";
sql="SELECT category, return_rate FROM semantic.returns ORDER BY return_rate DESC";}
else if(/channel/.test(q)){title="Revenue by channel";rows=warehouse.channels;fmt=money;metric="net_revenue";
sql="SELECT channel, SUM(net_revenue) AS revenue\nFROM semantic.sales GROUP BY channel ORDER BY revenue DESC";}
else if(/average|aov|order value/.test(q)){title="Average order value by region";rows=warehouse.regions.map(r=>[r[0],Math.round(r[1]/r[2])]);fmt=v=>"INR "+v;metric="avg_order_value";
sql="SELECT region, net_revenue / order_count AS avg_order_value\nFROM semantic.sales_by_region";}
else if(/region|revenue|sales|quarter/.test(q)){title="Revenue by region";rows=warehouse.regions.map(r=>[r[0],r[1]]);fmt=money;metric="net_revenue";
sql="SELECT region, SUM(net_revenue) AS revenue\nFROM semantic.sales\nWHERE quarter = current_quarter()\nGROUP BY region ORDER BY revenue DESC";}
else{$("sOut").innerHTML=`<div class="nudge"><b>Outside governed scope.</b> No semantic metric matches that question, so the layer refuses instead of guessing. Try revenue, products, months, returns, channel or average order value.</div>`;return;}
$("sOut").innerHTML=`<h3>${title}</h3>${bars(rows,fmt)}
<table><thead><tr><th>Dimension</th><th>Value</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${fmt(r[1])}</td></tr>`).join("")}</tbody></table>
<h3>Generated SQL, governed metric: ${metric}</h3><pre>${esc(sql)}</pre>
<h3>MCP tool trace</h3><pre>1. semantic.resolve_metric("${metric}") -> definition v12, owner Finance Analytics
2. semantic.check_access(user_role) -> allowed, row security applied
3. warehouse.execute(sql, read_only=true) -> ${rows.length} rows
4. lineage.record(metric, sql_hash, user) -> audit log written</pre>
<p class="note">Lineage: semantic.sales from curated warehouse tables, refreshed hourly, PII columns excluded from the semantic model.</p>`;}
$("sRun").onclick=sRun;
sRun();
