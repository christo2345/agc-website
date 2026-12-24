// Builds one page with every tracker (client + partner) from the kit, for the frame renderer
const fs=require('fs');const KIT=process.argv[2],EMAIL=process.argv[3],OUT=process.argv[4];
const s=fs.readFileSync(KIT,'utf8');
const get=n=>{const a=s.indexOf('const '+n+' = (() => {'),e=s.indexOf('})();',a)+5;return new Function(s.slice(a,e)+';return '+n)()};
let h='';for(const [w,n] of [['client','__MT'],['partner','__IT']]){const T=get(n);for(let k=1;k<=7;k++){h+=`<table id="${w}-${k}" width="1000" cellpadding="0" cellspacing="0" border="0">`+T.bar(k).replace(/<style>.*?<\/style>/,'').split('https://christo2345.github.io/agc-website/email/').join('file://'+EMAIL+'/')+'</table>'}}
fs.writeFileSync(OUT,'<!doctype html><meta charset=utf-8><style>body{margin:0;background:#000}.pb-cn,.pb-tada{position:relative;z-index:5}</style>'+h);
