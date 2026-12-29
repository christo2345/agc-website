const fs=require('fs'),cr=require('crypto');const h=s=>cr.createHash('sha256').update(s).digest('hex').slice(0,16);
const blk=fs.readFileSync('block.js','utf8');const BX=fs.readFileSync('box.txt','utf8'),PL0=BX.slice(0,BX.indexOf('\n')+1),PB=BX.slice(PL0.length);
exports.patch=c=>{const one=(a,b)=>{if(c.split(a).length!==2)throw Error(c.split(a).length-1+' x '+a.slice(0,70));c=c.replace(a,()=>b)};
 const W="  const pWrap = async (d, o, liveOnly) => {\n";one(W,(/const pBox = /.test(c)?'':(/const PL = /.test(c)?'':PL0)+PB)+blk+W);
 c=c.replace("    const body = composed || msg; if (!body.length)","    let body = composed || msg; if (!body.length)");
 const B="    let body = composed || msg; if (!body.length) throw new Error('empty body');\n";
 one(B,B+"    let asked = false; if (!ask && !K.person) { try { const nb = await pAsks(body, agc); if (nb) { body = nb; asked = true; } } catch (e) { console.log('asks: ' + e); } }   // 🟧 relay recTs0kFOqHxcBUVw\n");
 one("green(body.join('<br><br>'), HL)","(asked ? body.map(p => /<!--box-->/.test(p) ? p : green(p, HL)).join('<br><br>').replace(/<!--box--><br>/g, '').replace(/<!--box-->/g, '') : green(body.join('<br><br>'), HL))");
 one("    const pre = plain(body[0]).split(","    const pre = plain(body.find(p => !/<!--box-->/.test(p)) || body[0]).split(");
 if(/ \? 4 : 3\) : __poH; \};\n/.test(c))one(" ? 4 : 3) : __poH; };\n"," ? 4 : 3) : !partner && projTied && K.k === 'track' ? __MT.insert(__poH, 5) : __poH; };   /* client tracking = Payload in transit (relay recTs0kFOqHxcBUVw) */\n");
 else{const m=c.match(/\n    const __stage = [^\n]*?\) : 0;/);if(m)one(m[0],m[0].slice(0,-2)+"!partner && K.k === 'track' && projTied ? 5 : 0;   /* client tracking = Payload in transit (relay recTs0kFOqHxcBUVw) */");}
 return c};
if(require.main===module){fs.mkdirSync('pat',{recursive:true});for(const f of fs.readdirSync('all')){const c=fs.readFileSync('all/'+f,'utf8');try{const n=exports.patch(c);fs.writeFileSync('pat/'+f,n);let ok='ok';try{new (Object.getPrototypeOf(async()=>{}).constructor)('input','output','base',n)}catch(e){ok='SYNTAX '+e.message}console.log(f,h(c),'->',h(n),ok,'tracker',/K\.k === 'track' && projTied \? 5|'track' \? __MT/.test(n))}catch(e){console.log(f,'FAIL',e.message)}}}
