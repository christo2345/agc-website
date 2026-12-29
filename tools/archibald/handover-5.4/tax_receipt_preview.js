const fs=require('fs');const AF=Object.getPrototypeOf(async()=>{}).constructor;const v=JSON.parse(fs.readFileSync('partner.json','utf8'));
const str=x=>x==null?'':typeof x==='string'?x:Array.isArray(x)?x.map(str).join(', '):x.name||x.value||String(x);
const mk=(id,vals)=>({id,name:id,getCellValue:f=>vals[f]??null,getCellValueAsString:f=>str(vals[f])});
const recs={tblrVn898qlCNo878:[mk('a',{fldGtaf7STRt1Rkv1:'title.client',fldJiuhIxtnpeZl6v:'Client Success Manager'}),mk('b',{fldGtaf7STRt1Rkv1:'title.partner',fldJiuhIxtnpeZl6v:'Partner Success Manager'})],tblMBJZ7INhXhjDAC:[mk('recPARTNERTEST001',v)]};
const base={getTable:t=>({getField:()=>({options:{}}),selectRecordsAsync:async()=>({records:recs[t]||[],getRecord:i=>(recs[t]||[]).find(r=>r.id===i)}),selectRecordAsync:async i=>(recs[t]||[]).find(r=>r.id===i)||null})};
let cap;globalThis.fetch=async(u,o)=>{if(/\/drafts/.test(u)&&o)cap=JSON.parse(o.body).drafts;else console.log('fetch',u);return{ok:true,status:200,json:async()=>({}),text:async()=>''}};
const kit=fs.readFileSync('kit.js','utf8');const G=t=>'<span style="color:#92C64B; font-weight:800;">'+t+'</span>';
const tail=`
const plain='Your W-8BEN-E is safely aboard. Ground Control has added it to your partner file in AGC Flow.';
P1_BRAND_TYPE.kind='taxRcpt';
globalThis.P1_RCPT={inst:{id:'recPARTNERTEST001',portal:PORTAL,company:'Test Partner',first:'Test'},title:'Tax form received',pill:'Partner file',box:'Form W-8BEN-E',ask:'',warn:false,rows:[['Signed',G('Dec 28, 2026')],['Valid until',G('Dec 31, 2029')]],lines:['Your '+G('W-8BEN-E')+' is safely aboard. Ground Control has added it to your partner file in AGC Flow.'],miss:[],plain,hero:{src:'https://christo2345.github.io/agc-website/email/agc-hero-tax-form-received.gif',alt:"Tax form received. Thank you, we've got it."}};
await fetch('https://public.missiveapp.com/v1/drafts',{method:'POST',body:JSON.stringify({drafts:{conversation:'x',subject:'Tax form received',body:'<p>Hi Test,</p><p>'+plain+'</p>',to_fields:[{address:'partner@example.com',name:'Test'}],from_field:{address:'accounting@americangraphiccontractors.com',name:'AGC Accounting'},add_default_signature:false}})});
console.log('err:',globalThis.P1_RCPT_ERR);`;
const portal=str(v.fldCruLA8P1U5UVyj).replace(/\\/g,'');console.log('portal field:',portal.slice(0,60));
new AF('input','base','output','G','PORTAL',kit+tail)({config:()=>({}),secret:()=>'t'},base,{set(){}},G,portal).then(()=>{console.log(cap&&cap.subject,cap&&cap.body.length);fs.writeFileSync('receipt.html',cap.body);}).catch(e=>console.log(e));
