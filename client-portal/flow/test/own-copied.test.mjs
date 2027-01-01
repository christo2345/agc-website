// Jan 1 2027 (Chris, relay recMeoDj9YKeHSaPQ): a client sees their own projects + the ones they are copied on, one list. No colleagues, no filter.
// Run: python3 make_api_copy.py && node own-copied.test.mjs
import * as S from './sess.mock.mjs'; import * as API from './api.mjs';
const {clientFlowHandle} = API;
Object.assign(S.IF,{firstName:'NAME',email:'EMAIL ADDRESS',projects:'p',copiedProjects:'c'});
const C='recCLIENTaaaaaaaa', id=n=>('rec'+n+'aaaaaaaaaaaaaa').slice(0,17), M=id('MATE'), CO=id('COMP1');
const own='recPROJ1aaaaaaaaa', cop=id('COPIED'), both=id('BOTH'), mate=id('MATEONLY'), off=id('HANDSOFF'), tst=id('TESTJOB');
const pr=(i,agc,client,rel=[])=>({id:i,fields:{'PROJECT NAME:':agc+' / x','AGC #':agc,'PROJECT STATUS':{name:'📆 SCHEDULED 📆'},CLIENT:client,'RELATED CLIENT CONTACT(s)':rel,...(agc==='19604'?{'TEST - DO NOT USE !!!!!!!!!!':true}:{})}});
S.DB['tbluPxLbv2umXMK01']=[{id:C,fields:{NAME:'Me','EMAIL ADDRESS':'me@icon.com',fldPs4JJoesuPXGWO:[CO],p:[own,both],c:[cop,both,off,tst]}},{id:M,fields:{NAME:'Mate','EMAIL ADDRESS':'mate@icon.com',fldPs4JJoesuPXGWO:[CO],p:[cop,mate],c:[]}}];
S.DB['tblziZ2NmNH2m3HfJ']=[pr(own,'19600',[C]),pr(cop,'19601',[M],[C]),pr(both,'19602',[C],[C]),pr(mate,'19603',[M]),pr(off,'17334',[M],[C]),pr(tst,'19604',[M],[C])];
S.DB.client={p:[own,both],c:[cop,both,off,tst]};
const q=b=>clientFlowHandle({headers:{authorization:'Bearer tok_validtokenvalidtoken123',origin:'https://christo2345.github.io'},url:'/_functions/clientFlow',body:{json:async()=>b}});
const nums=r=>(r.body.projects||[]).map(p=>p.fields['AGC #']).sort().join();
let bad=0; const ok=(n,v)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n)};
const a=await q({action:'projects'});
ok('own + copied in one list, each once; hands-off and test hidden',nums(a)==='19600,19601,19602');
ok('no colleague names leave the server',!('people' in a.body)&&!JSON.stringify(a.body).includes('Mate'));
for (const w of ['all',M]) ok('asking for '+(w==='all'?'the whole company':'a colleague')+' changes nothing',nums(await q({action:'projects',person:w}))==='19600,19601,19602');
ok('copied project opens',(await q({action:'project',projectId:cop})).status===200);
for (const [n,w] of [["a colleague's own project",mate],['hands-off',off],['test',tst]]) ok(n+' refused',(await q({action:'project',projectId:w})).status===403);
ok('photos of a colleague refused',(await q({action:'photos',projectId:mate})).status===403);
ok('shipping of a colleague refused',(await q({action:'shipping',projectId:mate,tracking:'1'})).status===403);
ok('colleague code is gone',!('workDomain' in API));
process.exit(bad?1:0);
