const fs=require('fs');const blk=fs.readFileSync(''+__dirname+'/block.js','utf8');
const mk=(id,m)=>({id,getCellValue:f=>m[f]??null,getCellValueAsString:f=>m[f]==null?'':(Array.isArray(m[f])?m[f].map(x=>x.name).join(', '):String(m[f]))});
let notes=[],reads=0;
const T={tbluPxLbv2umXMK01:[mk('recAAAAAAAAAAAAAA',{fldpi1M74PzpRsBWW:'Ann@acme.com',fldMX0cbjQPdab5oq:'abc123DEF4',fldzQMhCPPyEudeas:[{id:'p1',name:' 19240 / Job'}]}),mk('recBBBBBBBBBBBBBB',{fldpi1M74PzpRsBWW:'bob@x.com',fldMX0cbjQPdab5oq:'zzz999YYY8'})],
 tblINZSYWi3Sbc5Gw:[mk('a1',{fld3ILNizPRUeA3ei:'ap@x.com, ap2@x.com',fldUNwPa5ZBm8Vg2r:[{id:'recBBBBBBBBBBBBBB'}]})],tblUoB6l1p7PE1EcY:[]};
globalThis.base={getTable:t=>({selectRecordsAsync:async()=>{reads++;return{records:T[t]}},createRecordAsync:async f=>{notes.push(f);T[t].push(mk('n'+notes.length,f))}})};
let sent;globalThis.fetch=async(u,o)=>{sent=o&&o.body?JSON.parse(o.body).drafts:null;const j={drafts:{id:'d',conversation:'conv1'}};return{ok:true,clone(){return this},json:async()=>j}};
console.log=()=>{};eval(blk);const L0=0;const L=s=>process.stdout.write(s+'\n');
(async()=>{
 const U='https://public.missiveapp.com/v1/drafts';
 for(const f of fs.readdirSync('/tmp/s')){const s=fs.readFileSync('/tmp/s/'+f,'utf8');const m=[...s.matchAll(/"((?:[^"\\]|\\.)*agc-acct-tiles(?:[^"\\]|\\.)*)"/g)].flatMap(x=>{try{return [JSON.parse('"'+x[1]+'"')]}catch(e){return []}}).filter(x=>/creditapplication/.test(x));
  for(const t of m){
   const go=async(to,subj,b)=>{await fetch(U,{method:'POST',body:JSON.stringify({drafts:{subject:subj,to_fields:[{address:to}],body:b,add_assignees:['21be7d6f-404e-4f04-9c57-05011ee75162']}})});return sent.body};
   const a=await go('ann@acme.com','x',t),b=await go('ap2@x.com','x',t),c=await go('new@acme.com','Re: AGC 19240','<p>hi</p>'+t),n=await go('who@z.com','x',t);
   L(f.slice(0,17)+' '+[a.match(/c=recA/g)?.length,b.match(/c=recB/g)?.length,c.match(/c=recA/g)?.length,/creditapp|CREDIT APP/i.test(n),(n.match(/width="50%"/g)||[]).length,(n.match(/<td/g)||[]).length-(n.match(/<\/td/g)||[]).length,(n.match(/<table/g)||[]).length-(n.match(/<\/table/g)||[]).length].join(' '));
   fs.writeFileSync('/tmp/n.html','<body style="background:#000;width:640px">'+n+'<br>'+a);fs.writeFileSync('/tmp/lens.txt',[t.length].join());}}
 // text links
 const q='<p>All good. Pay soon. Not set up for terms yet? Apply through our <a href="https://www.americangraphiccontractors.com/creditapplication"><b>secure online form</b></a>.</p><p>To apply for terms with AGC visit: <a href="https://www.americangraphiccontractors.com/creditapplication">x/creditapplication</a></p><p>Keep</p>';
 await fetch(U,{method:'POST',body:JSON.stringify({drafts:{subject:'x',to_fields:[{address:'no@z.com'}],body:q}})});L(sent.body);
 await fetch(U,{method:'POST',body:JSON.stringify({drafts:{subject:'x',to_fields:[{address:'bob@x.com'}],body:'<p>Bonjour votre merci nous avec pour une votre</p>'+q}})});L(sent.body.slice(-330));
 T.tbluPxLbv2umXMK01.push(mk('recD1D1D1D1D1D1D1',{fldpi1M74PzpRsBWW:'dup@x.com',fldMX0cbjQPdab5oq:'aaa111bbb',fldzQMhCPPyEudeas:[{name:'19001 / a'},{name:'19002 / b'}]}),mk('recD2D2D2D2D2D2D2',{fldpi1M74PzpRsBWW:'dup@x.com',fldMX0cbjQPdab5oq:'aaa111bbb',fldzQMhCPPyEudeas:[{name:' 19003 / a'}]}));for(const sj of ['AGC 19003','AGC 19500','hello']){await fetch(U,{method:'POST',body:JSON.stringify({drafts:{subject:sj,to_fields:[{address:'dup@x.com'}],body:q}})});L(sj+' -> '+sent.body.match(/c=(\w+)/)[1]);}
 T.tblINZSYWi3Sbc5Gw.push(mk('aD',{fldLC8jAwy1Bh7vK1:'30 DAYS',fld3ILNizPRUeA3ei:'ap@big.com'}),mk('aC',{fldLC8jAwy1Bh7vK1:'C.O.D.'}),mk('aS',{fldLC8jAwy1Bh7vK1:'C.O.D.',fldPn9MYp19xHZmt8:'Submitted'}),mk('aN',{fldPn9MYp19xHZmt8:'Not started'}));const cc=(i,e,a)=>mk('rec'+i.repeat(14),{fldpi1M74PzpRsBWW:e,fldMX0cbjQPdab5oq:'aaa111bbb',fldPs4JJoesuPXGWO:a?[{id:a}]:null});
 T.tbluPxLbv2umXMK01.push(cc('T','joe@big.com','aD'),cc('N','new@big.com',null),cc('O','cod@big.com','aC'),cc('G','x@gmail.com','aD'),cc('H','y@gmail.com',null),cc('S','applied@s.com','aS'),cc('E','fresh@n.com','aN'));const tile=fs.readFileSync(__dirname+'/tile.html','utf8');const nn=notes.length;
 for(const e of ['joe@big.com','new@big.com','stranger@big.com','ap@big.com','cod@big.com','y@gmail.com','applied@s.com','fresh@n.com','stranger@none.com']){await fetch(U,{method:'POST',body:JSON.stringify({drafts:{subject:'x',conversation:'k'+e,to_fields:[{address:e}],body:tile+q}})});L(e+' -> '+(/CREDIT APP|credit-app|creditapp/i.test(sent.body)?'tile '+(sent.body.match(/c=(\w+)/)||[])[1]:'no tile')+' notes '+(notes.length-nn));}
 L('notes '+notes.length+' reads '+reads);})();
