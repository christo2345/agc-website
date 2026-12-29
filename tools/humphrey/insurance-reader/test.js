const fs=require('fs');
const load=(f,fix)=>{let s=fs.readFileSync(f,'utf8');if(fix){const i=s.indexOf('const settle = '),j=s.indexOf('\n',i);s=s.slice(0,i)+'const settle = ms => new Promise(r=>setTimeout(r,ms/20));'+s.slice(j)}
 return new Function('input','output','base','__fetch','console','return (async()=>{const globalThis={fetch:__fetch};const __g=globalThis;let fetch=(...a)=>__g.fetch(...a);\n'+s+'\n})()')};
const S1=load('n1.js',true),S3=load('n3.js'),O1=load('wac5Ml5wyt48ZcfPX.js');
const sel=n=>n;
function mk(fields){const store={inst:fields,logs:[],posts:[{id:'p1',username:'AGC Insurance'},{id:'p2',username:'AGC Insurance'},{id:'p3',username:'Other'}],drafts:[],deleted:[],vision:0};
 const str=v=>v==null?'':typeof v==='string'?v:v.name||(Array.isArray(v)?v.map(x=>x.name||x.filename).join(', '):String(v));
 const rec=(id,f)=>({id,getCellValue:k=>f[k]??null,getCellValueAsString:k=>str(f[k])});
 const pm=[rec('pm1',{fldDvmVpPi0NUxlS7:'INSURANCE FILE | m1.pdf',fldcEAklRbl5kO9Al:'Test Partner · conv 00000000-0000-0000-0000-000000000000'})];
 const base={getTable:t=>({selectRecordAsync:async(id)=>t==='tblMBJZ7INhXhjDAC'?rec(id,{...store.inst}):null,selectRecordsAsync:async()=>({records:t==='tblBY5uiFLoDMsxtq'?pm:[]}),
  updateRecordAsync:async(id,f)=>{Object.assign(store.inst,f)},createRecordAsync:async f=>{store.logs.push(f)},getField:()=>({options:{choices:[]}})})};
 const fetch=async(u,o={})=>{u=String(u);const J=(j,ok=true)=>({ok,status:ok?200:500,json:async()=>j,text:async()=>'' ,arrayBuffer:async()=>new Uint8Array(0).buffer});
  if(u.startsWith('file:')){const n=u.slice(5);if(!fs.existsSync('t/'+n))return J({},false);const b=fs.readFileSync('t/'+n);return{ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}
  if(/images:annotate/.test(u)){store.vision++;return J({responses:[{fullTextAnnotation:{text:'CERTIFICATE '+'American Graphic Contractors LLC additional insured expiry 2027-05-30 policy ABC'}}]})}
  if(/vision/.test(u)){store.vision++;return J({responses:[]})}
  if(/\/posts\/p/.test(u)&&o.method==='DELETE'){store.deleted.push(u.split('/').pop());return J({})}
  if(/\/v1\/posts$/.test(u)){store.posts.push({id:'new',username:'AGC Insurance'});store.card=JSON.parse(o.body).posts;return J({posts:{id:'new'}})}
  if(/\/posts\?/.test(u))return J({posts:store.posts});
  if(/\/drafts$/.test(u)&&o.method==='POST'){store.drafts.push(o.body);return J({drafts:{id:'d'}})}
  if(/messages\?/.test(u))return J({messages:[...(globalThis.EXTRA||[]),{id:'m',delivered_at:5,from_field:{address:'partner@example.com',name:'Partner'}}]});
  return J({})};
 return{store,base,fetch}}
const run=async(fn,w,cfg)=>{const o={};await fn({config:()=>cfg,secret:()=>'x'},{set:(k,v)=>o[k]=v},w.base,w.fetch,{log:(...a)=>process.env.V&&console.log(...a)});return o};
const F=ns=>ns.map(n=>({id:'att'+n,filename:n==='agc.pdf'?'LCOI_P1_E_AMERICAN_GRAPHI_30.pdf':n,url:'file:'+n,type:'application/pdf'}));
const inst=(ns,x={})=>({fld1tWSQG0N6eUkAy:'Test Partner',fldNTqtWxhTl5a4bX:F(ns),fldGA6jUmGH6bxYrN:{name:'ACTIVE'},fldTAF0xqoJSqNo5h:{name:'YES'},fldNqCuxttmg4GsWn:'partner@example.com',...x});
const ai=(n,x={})=>({found:'yes',expiry_date:'2027-11-24',agc_named:n,liability_limit:'2000000',insurer:'Federated',policy_number:'P1',insured_name:'Test',installer_message:n==='additional_insured'?'APPROVED':'Your COI does not name AGC.',notes:'',workers_comp_expiry:'',effective_date:'',...x});
(async()=>{
 let w=mk(inst(['agc.pdf','wcb.pdf','m2.pdf','m1.pdf'],{fldM0RJaRAUwTPa7W:'attagc.pdf\nattwcb.pdf'}));
 let old=await run(O1,mk({...w.store.inst}),{recordId:'r'});console.log('OLD reads:',old.files);
 // two triggers 0.2s apart, second file added between
 const all=w.store.inst.fldNTqtWxhTl5a4bX;w.store.inst.fldNTqtWxhTl5a4bX=all.slice(0,3);
 const a=run(S1,w,{recordId:'r'});await new Promise(r=>setTimeout(r,200));w.store.inst.fldNTqtWxhTl5a4bX=all;const b=run(S1,w,{recordId:'r'});
 const c=run(S1,w,{recordId:'r'});
 const R=await Promise.all([a,b,c]);console.log('NEW go:',R.map(x=>x.go));const y=R.find(x=>x.go==='yes');console.log(y.files,'\n AGC text first:',/^\[FILE: LCOI/.test(y.text),y.text.includes('Additional insured: American'));
 let r3=await run(S3,w,{recordId:'r',go:'yes',files:y.files,...ai('additional_insured')});console.log('1 approved:',r3.status,w.store.inst.fldGA6jUmGH6bxYrN,'deleted',w.store.deleted,'claims left',/CLAIM/.test(w.store.inst.fldM0RJaRAUwTPa7W));
 // AI wrongly says not named though AGC text
 w=mk(inst(['agc.pdf','m1.pdf']));r3=await run(S3,w,{recordId:'r',go:'yes',files:y.files,...ai('not_named')});console.log('2 cant (AGC in text):',r3.status,'| drafts',w.store.drafts.length,w.store.card.attachments[0].title,w.store.inst.fldTAF0xqoJSqNo5h);
 // unread file
 w=mk(inst(['m1.pdf','missing.pdf']));let o=await run(S1,w,{recordId:'r'});r3=await run(S3,w,{recordId:'r',go:o.go,files:o.files,...ai('not_named')});console.log('3 unread:',o.files,'\n  ',r3.status,'| drafts',w.store.drafts.length);console.log('  line:',w.store.inst.fldC2J46HJGu6SoGD);
 // truly not named, all read
 w=mk(inst(['m1.pdf','m2.pdf']));o=await run(S1,w,{recordId:'r'});r3=await run(S3,w,{recordId:'r',go:o.go,files:o.files,...ai('not_named')});console.log('4 real not named:',o.files,r3.status,w.store.inst.fldGA6jUmGH6bxYrN,'drafts',w.store.drafts.length);
 // jpeg called pdf
 fs.writeFileSync('t/pic.pdf',Buffer.concat([Buffer.from([255,216,255,224]),Buffer.alloc(500)]));w=mk(inst(['pic.pdf']));o=await run(S1,w,{recordId:'r'});console.log('5 picture:',o.go,o.files);
 // everything unreadable
 w=mk(inst(['missing.pdf']));o=await run(S1,w,{recordId:'r'});r3=await run(S3,w,{recordId:'r',go:o.go,files:o.files});console.log('6 none:',o.go,o.files,r3.status,'claim',w.store.inst.fldM0RJaRAUwTPa7W);
 // already read
 w=mk(inst(['m1.pdf'],{fldM0RJaRAUwTPa7W:'attm1.pdf'}));o=await run(S1,w,{recordId:'r'});console.log('7 already:',o.go,o.files);

 for(const [n,pv] of [['holiday reply','Happy Holidays from all of us at American Graphic Contractors'],['real AGC reply','Hi there, got it.']]){globalThis.EXTRA=[{id:'h',delivered_at:9,subject:'RE: COI',preview:pv,from_field:{address:'projects@americangraphiccontractors.com'}}];
 for(const [k,f] of [['OLD',load('wacuGbzt1DAINrfm0.js')],['NEW',S3]]){const w=mk(inst(['m1.pdf']));const r=await run(f,w,{recordId:'r',go:'yes',files:'m1.pdf (text)',...ai('not_named')});console.log('HOL',k,n,'drafts',w.store.drafts.length,(r.status.match(/✍️[^·]*/)||[''])[0])}}
})();
