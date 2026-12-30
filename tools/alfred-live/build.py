import re
s=open('/home/claude/agc-website/index.html').read()
a=s.index('(()=>{if(document.documentElement.classList.contains("lite"))'); b=s.index('/*! Bundled license information',a)
j=s[a:b]
def rep(x,y):
    global j; assert j.count(x)==1,(x,j.count(x)); j=j.replace(x,y)
T=14
i=j.index('if(i>IG.u){let P=IG.P'); e=j.index('let c=i/1e3,g=IG.t;',i); j=j[:i]+'IG.t=window.POSE(i/1e3);'+j[e:]
rep('Math.sin(c*.9)*.025',f'Math.sin(c*2*ar/{T})*.025'); rep('Math.sin(c*1.3+1)*.02',f'Math.sin(c*3*ar/{T}+1)*.02')
rep('Math.sin(i/1e3*1.1)*.0025',f'Math.sin(i/1e3*2*ar/{T})*.0025')
rep('Bu>=2&&(','Bu>=2&&window.DRAW&&(')
# icon: whole number of turns per loop, same movement
rep('e=t(3.6),n=t(2.8)','e=t(3.5),n=t(2.8)'); rep('go.rotation.z=-ar*i/22',f'go.rotation.z=-ar*i/{T}'); rep('+ar*i/30',f'+ar*i/{T}')
rep('Math.sin(i*.43)*.22',f'Math.sin(i*ar/{T})*.22'); rep('Math.sin(i*.6)*.55',f'Math.sin(i*ar/{T})*.55')
open('p.html','w').write('''<meta charset=utf-8><style>body{margin:0;background:#0b0c0e}#alfStage{position:relative;width:1000px;height:1035px}canvas{position:absolute;inset:0;width:100%;height:100%}</style>
<div id=alfStage><canvas id=alfC></canvas><div id=alfHint></div></div><script>
var NOW=1000,CB=null;performance.now=()=>NOW;const RAF=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{CB=f;return 1};
const S=[[0,.5,0,0],[2.4,.62,-.2,.06],[5,-.42,.04,-.08],[7.6,.1,-.34,.05],[10,.5,.26,-.04],[12,.5,0,0]];
window.POSE=t=>{t%=14;let p=S[0];for(const x of S)if(t>=x[0])p=x;return p.slice(1)};
window.STEP=ms=>{const n=Math.round(ms/20);for(let k=0;k<n;k++){window.DRAW=k==n-1;NOW+=20;const f=CB;CB=null;f&&f(NOW)}};
window.SHOT=()=>document.getElementById('alfC').toDataURL('image/png');
</script><script>'''+j.replace('</script','<\\/script')+'</script>')
