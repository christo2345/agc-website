# puts rank-panel.js into the PARTNER ONBOARDING script (wflRdqoVcQcbcEReA, step wacAuB952JBVMQ0HA). Usage: python3 patch.py script.js out.js
# With RANK_EMAIL = 'off' every changed line does exactly what it did before. Stops when the script has moved on.
import sys
s=open(sys.argv[1],encoding='utf-8').read(); P=open(__file__.replace('patch.py','rank-panel.js'),encoding='utf-8').read()
def rep(o,n):
    global s
    assert s.count(o)==1,(s.count(o),o[:90]); s=s.replace(o,n)
rep("async function onboardingFollowUp() {\n", P+"async function onboardingFollowUp() {\n")
# 1) the email text: the rank view decides the opening, and adds basic info / agreement when AGC Flow has them open
rep("    globalThis.P1_ONB = {existing:", """    let rk = null; globalThis.P1_RANK = null;   // 🏆 Mission Rank (off until Mission Rank is open to all partners and Chris says go)
    if (__RK.on(r.id)) { try {
      const agr = x.open.some(o => catOf(o) === 'agr'), asked = [...new Set(x.open.filter(o => !INTERNAL.test(o)).map(catOf).filter(Boolean))], received = [...new Set(x.open.filter(o => INTERNAL.test(o)).map(catOf).filter(k => k && !asked.includes(k)))];
      rk = __RK.view(await __RK.load(), r.id, asked, received);
      const head = []; if (rk.open.includes('basic')) head.push('Basic info || Open Basic Info and fill in every part.');
      if (rk.open.includes('agr') && !agr) head.push(label('the signed AGC partner agreement', us));
      const at = {agr: 1, tax: 2, bank: 3, ins: 4}, pos = t => /^Basic info/.test(t) ? 0 : at[catOf(t)] || 5; items.unshift(...head); items.sort((p, q) => pos(p) - pos(q));
      globalThis.P1_RANK = {html: p => __RK.panel(rk, p), ask: rk.open.length ? __RK.ST[rk.open[0]].ask + ' in <span style="white-space:nowrap;">MY PORTAL</span>' : ''};
    } catch (e) { rk = null; globalThis.P1_RANK = null; console.log('mission rank left out: ' + (e && e.message || e)); } }
    globalThis.P1_ONB = {existing:""")
rep("',</div><div><br></div><div>Your AGC onboarding is almost done. Log into", "',</div><div><br></div><div>' + (rk ? __RK.opening(rk.open.length) : 'Your AGC onboarding is almost done.') + ' Log into")
rep("const OWN = /Finish your AGC onboarding|Your AGC onboarding is almost done/i", "const OWN = /Finish your AGC onboarding|Your AGC onboarding is (?:almost done|under way|ready for you)/i")
# 2) the finished email: next step + panel
rep("    const projectHtml = ask ? green(pE(ask), ORANGE) :", "    const __rk = K.k === 'onbOpen' ? globalThis.P1_RANK : null;\n    const projectHtml = __rk && __rk.ask ? __rk.ask : ask ? green(pE(ask), ORANGE) :")
rep("    return __stage ? __MT.insert(__html, __stage) : __html; };", "    if (__rk) return __RK.insert(__html, __rk.html(inst ? inst.portal : ''));   // 🏆 Mission Rank\n    return __stage ? __MT.insert(__html, __stage) : __html; };")
open(sys.argv[2],'w',encoding='utf-8').write(s); print('ok',len(s))
