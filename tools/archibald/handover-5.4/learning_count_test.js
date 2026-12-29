const P=JSON.parse(require('fs').readFileSync('pairs.json'));
const S=v=>(v==null?'':String(v)).trim();
const ent=t=>t.replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&#39;|&rsquo;|&lsquo;|&#8217;/gi,"'").replace(/&ldquo;|&rdquo;|&#8220;|&#8221;/gi,'"').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(Number(n)));
function sentText(html){let h=S(html);const cut=[h.search(/<div[^>]*class="?[^">]*missive_signature/i),h.search(/<div[^>]*class="?[^">]*(missive_quote|gmail_quote)/i),h.search(/<blockquote/i)].filter(i=>i>=0);if(cut.length)h=h.slice(0,Math.min(...cut));
let t=ent(h.replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(div|p|li|h\d|tr)>/gi,'\n').replace(/<li[^>]*>/gi,'- ').replace(/<[^>]+>/g,''));const k=t.search(/\n\s*On .{4,160}wrote:|\n\s*From:\s.{2,160}\n/i);if(k>0)t=t.slice(0,k);return t.split('\n').map(x=>x.replace(/\s+$/,'')).join('\n').replace(/\n{3,}/g,'\n\n').trim();}
const words=t=>S(t).toLowerCase().replace(/\*\*/g,'').replace(/[’‘]/g,"'").replace(/[^a-z0-9@'#$.:\/-]+/g,' ').split(' ').map(w=>w.replace(/^[.:]+|[.:]+$/g,'')).filter(Boolean);
function ratio(a,b){const x=words(a).slice(0,700),y=words(b).slice(0,700);let prev=new Array(y.length+1).fill(0);for(let i=1;i<=x.length;i++){const cur=[0];for(let j=1;j<=y.length;j++)cur[j]=x[i-1]===y[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);prev=cur;}return 2*prev[y.length]/(x.length+y.length);}
function cmp(t,fix){let x=S(t);
 if(fix) x=x.replace(/<!--[\s\S]*?-->/g,'').replace(/<(title|head|xml|o:OfficeDocumentSettings)\b[\s\S]*?<\/\1>/gi,'').replace(/&(emsp|ensp|thinsp|zwnj);/gi,' ');
 if(/<(div|p|br|table|td|span|a)\b/i.test(x))x=sentText(x);else x=ent(x);
 if(/^\s*🎨/u.test(x)){x=x.replace(/^\s*🎨[^·\n]{0,80}·\s*/u,'');const k=x.search(/●|&#9679;/);if(k>0&&k<160)x=x.slice(k);}
 x=x.replace(/[\u034F\u00AD\u200B-\u200D\u2060\uFEFF]/g,'').replace(/\[([^\]\n]{1,200})\]\((https?:[^)\s]{1,600})\)/g,'$1').replace(/\*\*/g,'');
 if(fix) x=x.replace(/\b(MY)\s+(PORTAL)\b|\b(UPLOAD)\s+(PHOTOS)\b|\b(PROJECT)\s+(FILES)\b/g,m=>m.replace(/\s+/g,' ')).replace(/Everything for this job\.?[\s\S]{0,600}?PROJECT FILES/g,' ').replace(/JOB PACKET V\d+\.pdf/g,'JOB PACKET.pdf');
 x=x.replace(/Your private portal link\.?\s*Please don't forward this email\.?/gi,' ').replace(/%%AGC_[A-Z_]+%%/g,' ').replace(/[●•■◼▪]|&#9679;/g,' ')
 .replace(/Everything for this job\.?[\s\S]{0,600}?(forward this email\.?|PROJECT FILES|UPLOAD PHOTOS)/gi,' ').replace(/One Partner\.?\s*Every Location\s*\.?[\s\S]*$/i,' ')
 .replace(/(^|\n)\s*Budget\s*(·\s*AGC [\d, ]+)?[·:]?\s*\n?\s*\$\s?[\d,.]+[^\n]*(\n\s*(by the job|per [a-z ]+|total|flat)[^\n]*)?/gi,'$1').replace(/Add to my calendar/gi,' ').replace(/(^|\n)\s*(MY PORTAL|UPLOAD PHOTOS|PROJECT FILES)\s*(?=\n|$)/g,'$1');
 return x.split('\n').map(y=>y.replace(/[ \t]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();}
for(const p of P){const o=Math.round(100*ratio(cmp(p.ours),cmp(p.sent))),a=cmp(p.ours,1),b=cmp(p.sent,1),n=ratio(a,b);const A=words(a),B=words(b);
 console.log(p.t.match(/\d{5}/)[0],'log',p.s,'now',o,'fixed',(100*n).toFixed(1),n>=.97?'AS IS':'edited','| only ours:',A.filter(w=>!B.includes(w)).slice(0,8).join(' '),'| only sent:',B.filter(w=>!A.includes(w)).slice(0,8).join(' '));}
// a real rewrite must still be caught
const q=P[0]; console.log('CONTROL real edit:',(100*ratio(cmp(q.ours,1),cmp(q.sent.replace(/Ground control here[^\n]*/,'Hey Peter, can you take this one on Monday? Let me know today.'),1))).toFixed(1));
