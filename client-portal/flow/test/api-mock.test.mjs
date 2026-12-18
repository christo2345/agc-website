
import * as S from './sess.mock.mjs'; import {clientFlowHandle} from './api.mjs';
const C='recCLIENTaaaaaaaa', P1='recPROJ1aaaaaaaaa', P2='recPROJ2aaaaaaaaa', P3='recPROJ3aaaaaaaaa';
Object.assign(S.DB,{tblziZ2NmNH2m3HfJ:[
 {id:P1,fields:{'PROJECT NAME:':'19500 / Test', 'AGC #':'19500','PROJECT STATUS':{name:'📆 SCHEDULED 📆'},'INSTALLER STATUS':{name:'✅ CONFIRMED BY EMAIL ✅'},'DATE SCHEDULED:':'2027-01-20','CLIENT':[C],'TOTAL COST':500,'PRICE 1':500,'PRODUCT / SERVICE 1':['recSVCaaaaaaaaaaa'],'PROJECT CURRENCY':'CAD','INSTALLER(S)':['recINSTaaaaaaaaaa'],'TOTAL BUDGET':300,'🎓 SENIOR PM NOTES':'secret','INSTALLATION ITEMS':['recITEM1aaaaaaaaa','recITEM2aaaaaaaaa'],'📒 QBO INVOICE #':'1001','📒 QBO STATUS':{name:'🟡 OPEN'},'📒 QBO TOTAL':500,'DATE INVOICED:':'2026-12-01'}},
 {id:P2,fields:{'PROJECT NAME:':'17329 / handsoff','AGC #':'17329','PROJECT STATUS':{name:'📆 SCHEDULED 📆'},'CLIENT':[C]}},
 {id:P3,fields:{'PROJECT NAME:':'19501 / US job','AGC #':'19501','PROJECT STATUS':{name:'🕝 AWAITING APPROVAL 🕝'},'DATE SCHEDULED:':'2027-02-01','RELATED CLIENT CONTACT(s)':[C],'TOTAL COST':900,'PROJECT CURRENCY':'USD','📒 QBO INVOICE #':'1002','📒 QBO STATUS':{name:'🔴 OVERDUE'},'📒 QBO TOTAL':900,'DATE INVOICED:':'2026-11-01','DAYS OVERDUE':12}}],
 tblhu16nLPnZm4VaD:[{id:'recITEM1aaaaaaaaa',fields:{ITEM:'Window cling','QTY:':2,'UNIT PRICE':40,'DOUBLE CHECKED?':true,'LINKED PROJECT':[P1],'AGC COMMENT':'internal'}},{id:'recITEM2aaaaaaaaa',fields:{ITEM:'Unconfirmed','LINKED PROJECT':[P1]}}],
 tblIA61JoHA5owTg2:[{id:"recSVCaaaaaaaaaaa",fields:{"SERVICE TYPE":"Window graphics install"}}]});
const req=(b,tok='tok_validtokenvalidtoken123')=>({headers:{authorization:'Bearer '+tok,origin:'https://christo2345.github.io'},url:'/_functions/clientFlow',body:{json:async()=>b}});
const r1=await clientFlowHandle(req({action:'projects'})); console.log(r1.status, JSON.stringify(r1.body));
const r2=await clientFlowHandle(req({action:'project',projectId:P1})); console.log(r2.status, JSON.stringify(r2.body));
const r3=await clientFlowHandle(req({action:'project',projectId:P2})); console.log('handsoff',r3.status);
const r4=await clientFlowHandle(req({action:'statement'})); console.log(r4.status, JSON.stringify(r4.body));
const r5=await clientFlowHandle(req({action:'projects'},'bad')); console.log('noauth',r5.status);
const all=JSON.stringify([r1.body,r2.body,r4.body]); for (const bad of ['secret','TOTAL BUDGET','INSTALLER(S)','recINST','UNIT PRICE','internal','300']) console.log('leak?',bad, all.includes(bad));
