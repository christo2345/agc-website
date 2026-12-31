// Credit application inside the portal, server part on mock data: python3 make_api_copy.py && node credit.test.mjs
import * as S from './sess.mock.mjs'; import {clientFlowHandle} from './api.mjs';
const C='recCLIENTaaaaaaaa'; let bad=0; const ok=(n,x)=>{console.log(x?'PASS':'FAIL',n); if(!x) bad=1;};
Object.assign(S.DB,{tbluPxLbv2umXMK01:[{id:C,fields:{NAME:'Test','PORTAL CODE':'SECRETCODE'}}]}); const seen=[];
globalThis.CREDIT={init:async(...a)=>{seen.push(a);return{status:'Not started',linked:true,company:'Test Co',prefill:{legal:'Test Co',email:'t@x.com',limit:'LEAK'},limit:'LEAK'}},submit:async(...a)=>{seen.push(a);return{ok:true,status:'Submitted',row:'LEAK'}}};
const req=(b,tok='tok_validtokenvalidtoken123')=>({headers:{authorization:'Bearer '+tok,origin:'https://christo2345.github.io'},url:'/_functions/clientFlow',body:{json:async()=>b}});
const a=await clientFlowHandle(req({action:'creditInit',client:'recOTHERaaaaaaaaa',c:'recOTHERaaaaaaaaa'})); ok('opens for the signed-in client only',a.status===200&&seen[0][0]===C&&seen[0][1]==='SECRETCODE'); ok('prefill, no code, no extra field',a.body.prefill.legal==='Test Co'&&!/LEAK|SECRET/.test(JSON.stringify(a.body)));
const b=await clientFlowHandle(req({action:'creditSubmit',client:'recOTHERaaaaaaaaa',answers:{legal:'x'},captcha:'T',openedMs:20000})); ok('sends for the signed-in client only',b.body.ok===true&&seen[1][0]===C&&seen[1][1].answers.legal==='x'&&seen[1][2]==='T'&&!/LEAK/.test(JSON.stringify(b.body)));
globalThis.CREDIT.submit=async()=>({ok:false,error:'Already in.'}); const c=await clientFlowHandle(req({action:'creditSubmit',answers:{}})); ok('a refusal stays a refusal',c.body.ok===false&&c.body.error==='Already in.');
const d=await clientFlowHandle(req({action:'creditSubmit',answers:{}},'bad')); ok('not signed in: refused',d.status===401); process.exit(bad);
