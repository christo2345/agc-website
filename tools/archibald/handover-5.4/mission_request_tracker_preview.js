const fs=require('fs');const AF=Object.getPrototypeOf(async()=>{}).constructor;
const str=x=>x==null?'':typeof x==='object'?Array.isArray(x)?x.map(str).join(', '):x.valuesByLinkedRecordId?Object.values(x.valuesByLinkedRecordId).flat().map(str).join(', '):str(x.name??x.value):String(x);
const mk=(id,v)=>({id,name:str(v._n),getCellValue:f=>{const x=v[f];return x&&x.valuesByLinkedRecordId?Object.values(x.valuesByLinkedRecordId).flat():x??null},getCellValueAsString:f=>str(v[f])});
const link=u=>'[CLICK HERE]('+u+')\n';
const PH='https://drive.google.com/drive/folders/TEST',FL='https://drive.google.com/drive/folders/TEST',PO=(process.env.TEST_PORTAL||'https://www.americangraphiccontractors.com/vendor-portal?id=TEST');
const pid='recwv4ziXavleulJo',iid='rec2oUAo2Nv9Xqqoj',sid='recz80vYPMI5hzb3q';
const T={tblziZ2NmNH2m3HfJ:[mk(pid,{fldVgQYCCSxaSal29:'Thursday, October 1, 2026, BEFORE STORE OPENING',fldf9ERm4dF9yEDB1:'Thursday, October 1, 2026',fldQNt116RYLhv393:link(FL),fldtqB2FDZAkFU5JJ:'Chris',fld44KuWIqRkEqaN5:link(PH),fldZZsyNhKYCyL9fP:1,fld2jPpuCG3ooais9:'',fldX3JuLARQL4lEek:' 18341 / TEST PROJECT -  !!! DO NOT DELETE !!!',fld6QwDlpronKay94:'$2.00',fldKo8kw9SUoof6CS:'BY THE FT2',fldB7ZkBUoGPppXW9:'(CAD)',fldXGVM8F7OIX0UFj:[{id:sid,name:'Edmonton International Airport - YEG'}],fld2vCkGYGAFZg7vY:[{id:iid,name:"Test Testerson's Installation Company - Canada"}],fldun3cFC3XoZgKbq:18341,fldp7LXcMCmtlBLnH:'CAD',fldrb3xNJ25Q9pe3t:[{id:'recfJZpe1wzm6pjku',name:'Christian Maassen'}],fldA1kSKZSDYL7mpp:'2026-10-01',fldPnFe4t9nNsf2Nd:{name:'BEFORE STORE OPENING'},fldfqVZWxYyRJjKas:'test@example.com',fldpptEmODCPnnZHv:'(000) 000-0000'})],
 tblMBJZ7INhXhjDAC:[mk(iid,{fldCruLA8P1U5UVyj:PO,fldNqCuxttmg4GsWn:'misterdecals@gmail.com',fldOwk1SeW6c3SNTQ:[{id:pid,name:'18341 / TEST PROJECT'}]})],
 tblmO5352IqyYu7Pd:[mk(sid,{fldP5w2HM9xtsWGDi:'Edmonton International Airport - YEG',fldtZ6JaEUKZpzFrA:'1000 Airport Rd, Edmonton International Airport, AB T9E 0V3, Canada',fldteqlH31FVA5dMd:'+1780-890-8900'})],
 tblJgtBhj1HMe6ynw:[mk('recfJZpe1wzm6pjku',{fld7rNEsbv0Q6dj0y:'Christian Maassen'})]};
const base={getTable:t=>({getField:()=>({options:{}}),selectRecordsAsync:async()=>({records:T[t]||[],getRecord:i=>(T[t]||[]).find(r=>r.id===i)}),selectRecordAsync:async i=>(T[t]||[]).find(r=>r.id===i)||null})};
let src=fs.readFileSync('req1.js','utf8');const m=src.match(/const PREVIEW_PROJECT\s*=\s*[^;]*;/);console.log(m&&m[0]);src=src.replace(m[0],"const PREVIEW_PROJECT = '"+pid+"';");
const out={};
(async()=>{await new AF('input','base','output','console',src)({config:()=>({recordId:pid}),secret:()=>'t'},base,{set:(k,v)=>out[k]=v},{log:(...a)=>console.log('  ',...a)});
 // tiles: live function from the draft step
 const r2=fs.readFileSync('req2.js','utf8');const a=r2.indexOf('async function __agcLinkBoxFor'),b=r2.indexOf('globalThis.fetch = async',a);
 const box=await new AF('base','__agcLB','console',r2.slice(a,b)+';return __agcLinkBoxFor({to_fields:[{address:"misterdecals@gmail.com"}],subject:"AGC 18341",body:""});')(base,{inst:null,proj:null},{log(){}});
 let html=out.html.split('%%AGC_LINKBOX%%').join('<tr><td style="padding:14px 0 0 0;">'+box.replace('padding: 56px 0px 0px 0px;','padding: 0px;').replace(/max-width: 600px;/g,'max-width: 1100px;')+'</td></tr>');
 fs.writeFileSync('mr_before.html',html);
 const kit=fs.readFileSync((process.env.KIT||'p1kit.js'),'utf8');const k1=kit.indexOf('const __IT = (() => {'),k2=kit.indexOf('})();',k1)+5;const IT=new Function(kit.slice(k1,k2)+'return __IT;')();
 console.log('anchor found:',html.includes(IT.ANCHOR),'x',html.split(IT.ANCHOR).length-1);
 const after=IT.insert(html,1);fs.writeFileSync('mr_after.html',after);console.log(html.length,after.length,'changed only by tracker:',after.replace(/<style><\/style>/,'').length-html.length);
})().catch(e=>console.log(e));
