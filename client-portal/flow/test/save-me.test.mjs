// Jan 1 2027 (Client Flow 0.5.0): My Details saves the client's own name, phones, website and address, and nothing else. Staff view writes nothing.
// Run: python3 make_api_copy.py && node save-me.test.mjs
import * as S from './sess.mock.mjs'; import * as API from './api.mjs';
const C='recCLIENTaaaaaaaa', CT='tbluPxLbv2umXMK01';
S.DB[CT]=[{id:C,fields:{NAME:'Me','EMAIL ADDRESS':'me@icon.com'}}]; S.DB.client={p:[],c:[]};
const q=(b,t='tok_validtokenvalidtoken123')=>API.clientFlowHandle({headers:{authorization:'Bearer '+t,origin:'https://christo2345.github.io'},url:'/_functions/clientFlow',body:{json:async()=>b}});
let bad=0; const ok=(n,v)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n)};
const W=()=>S.WRITES||[]; const n0=()=>W().length;
let r=await q({action:'saveMe',fields:{Phone:'(604) 555-0199','EXT:':'12'}});
ok('saves phone and extension on the own record only',r.status===200&&r.body.ok&&n0()===1&&W()[0].url.endsWith('/'+CT+'/'+C)&&W()[0].body.fields.Phone==='(604) 555-0199'&&W()[0].body.fields['EXT:']===12);
for (const [n,f] of [['email',{'EMAIL ADDRESS':'x@y.com'}],['company',{BUSINESS:'x'}],['role',{ROLE:'x'}],['client portal password or any other field',{'PORTAL PASSWORD':'x'}],['nothing',{}],['empty name',{NAME:' '}],['short phone',{Phone:'123'}],['extension with letters',{'EXT:':'12a'}],['very long address',{'ADDRESS:':'x'.repeat(301)}],['prototype',JSON.parse('{"__proto__x":"1"}')],['a list',['x']]])
  { const b=n0(); r=await q({action:'saveMe',fields:f}); ok(n+' refused',!r.body.ok&&!!r.body.error&&n0()===b); }
{ const b=n0(); r=await q({action:'saveMe',id:'recOTHERaaaaaaaaa',fields:{Website:'agc.com'}}); ok('another record id changes nothing',r.body.ok&&W()[b].url.endsWith('/'+C)); }
r=await q({action:'saveMe',fields:{Website:'<b>x</b>'}}); ok('no tags are stored',!/[<>]/.test(W().at(-1).body.fields.Website));
S.STAFF.on=true; for (const a of ['saveMe','shipping','creditSubmit']) { const b=n0(); r=await q({action:a,fields:{Phone:'(604) 555-0199'}}); ok('staff view: '+a+' refused',r.status===403&&n0()===b); } S.STAFF.on=false;
process.exit(bad?1:0);
