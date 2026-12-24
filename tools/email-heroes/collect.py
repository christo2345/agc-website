import shutil,glob,numpy as np
from PIL import Image
M={1:'1-transmission-received',2:'2-flight-plan-sent',3:'3-cleared-for-launch',4:'4-crew-assigned',5:'5-payload-in-transit',6:'6-launch-day',7:'7-mission-complete',8:'invoice',9:'mission-cancelled',10:'mission-request',11:'quote-request',12:'photos-needed',13:'new-mission-details',14:'payment-received',15:'purchase-order-received',16:'account-statement',17:'welcome-aboard',18:'time-to-renew',19:'documents-approved',20:'t-minus-one'}
for n,k in M.items(): shutil.copy(glob.glob(f'../hero{n}/*.gif')[0],f'agc-hero-{k}.gif')
shutil.copy('../ooo/agc-holiday-hero-2026-twinkle.gif','.');fs=['agc-hero-'+k+'.gif' for k in M.values()]+['agc-holiday-hero-2026-twinkle.gif'];fr={7:12,9:5,10:8,17:46,18:6,19:0,6:22}
o=Image.new('RGB',(2000,3663))
for j,f in enumerate(fs): g=Image.open(f);g.seek(fr.get(j+1,13));o.paste(g.convert('RGB').resize((1000,333),Image.LANCZOS),((j%2)*1000,(j//2)*333))
o.crop((0,0,2000,1665)).save('/tmp/q1.png');o.crop((0,1665,2000,3330)).save('/tmp/q2.png')
