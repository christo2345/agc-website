# House look v2 (Chris, Dec 24): background = email card colour, floor streaks white, lines on documents white. Travelling lights are green (anim*.py).
import cv2,numpy as np,sys,re
from anim import C
from playwright.sync_api import sync_playwright
CARD=np.array([0x0e,0x0c,0x0b],np.float32)      # BGR of #0b0c0e
SL=[(1423,540),(1422,610),(1440,637),(1470,647),(1850,662),(1882,660),(1907,637),(1920,590),(1920,540)]
MAP=[(1050,480),(1068,554),(1327,601),(1480,560),(1683,629),(2016,561),(2016,480)]
PAS=[(1280,540),(1300,562),(1420,597),(1470,622),(1485,634),(1520,643),(1550,636),(1640,617),(1800,602),(1950,590),(1978,577),(1990,540)]
OBJ={1:[[(1640,540),(1615,618),(1562,628),(1560,662),(1610,673),(1890,673),(1941,661),(1939,628),(1882,618),(1845,540)]],2:[MAP],13:[MAP],
3:[[(1470,540),(1530,612),(1580,647),(1625,667),(1645,674),(1700,657),(1760,612),(1825,540)]],
4:[[(1390,540),(1398,590),(1408,612),(1450,630),(1520,642),(1650,648),(1780,643),(1890,627),(1937,607),(1957,577),(1970,540)]],
5:[[(1483,540),(1482,602),(1525,614),(1628,647),(1668,660),(1699,652),(1762,632),(1782,585),(1782,540)]],6:[],
7:[[(1903,540),(1903,608),(1880,630),(1880,652),(1920,660),(2110,659),(2110,628),(2082,603),(2082,540)],[(1400,540),(1420,582),(1440,540)],[(1705,540),(1724,582),(1740,540)]],
8:[SL],14:[SL],
9:[[(1480,540),(1500,592),(1540,540)],[(1795,540),(1820,592),(1845,540)]],
10:[[(1450,540),(1520,607),(1580,642),(1640,660),(1700,666),(1760,659),(1820,632),(1870,597),(1925,540)]],
11:[[(1530,540),(1497,603),(1473,648),(1478,664),(1505,671),(1522,662),(1539,610),(1578,540)],[(1658,540),(1657,640),(1663,657),(1682,661),(1700,654),(1704,610),(1702,540)],[(1762,540),(1798,610),(1816,660),(1835,671),(1860,657),(1852,630),(1835,600),(1804,540)]],
12:[[(1210,540),(1218,605),(1238,642),(1270,657),(1320,659),(1357,652),(1387,620),(1402,575),(1402,540)],[(1418,540),(1423,600),(1438,637),(1470,652),(1530,652),(1567,632),(1582,600),(1572,540)],[(1563,540),(1573,610),(1598,652),(1640,670),(1690,672),(1732,657),(1757,620),(1770,575),(1770,540)],[(1773,540),(1783,610),(1808,647),(1850,664),(1895,663),(1932,637),(1952,590),(1955,540)],[(1938,540),(1943,610),(1963,642),(2000,655),(2030,655),(2062,632),(2080,590),(2085,540)]],
15:[[(1228,540),(1231,602),(1243,632),(1268,647),(1270,657),(1300,660),(1335,654),(1850,665),(1860,669),(1915,670),(1922,662),(1945,662),(1987,660),(1992,647),(2012,632),(2020,600),(2020,540)]],
16:[[(1263,540),(1260,607),(1273,632),(1300,643),(1372,643),(1395,645),(1505,646),(1515,649),(1560,658),(1880,670),(1912,667),(1937,642),(1950,590),(1952,540)]],
17:[[(1343,540),(1343,666),(1430,666),(1436,657),(1910,668),(1915,674),(2040,674),(2040,540)]],18:[PAS],19:[PAS],
20:[[(1412,540),(1414,634),(1440,634),(1524,540)],[(1622,540),(1710,634),(1734,634),(1738,540)],[(1900,540),(1900,612),(2084,612),(2084,540)]]}
S=[((1525,176),(1712,154)),((1519,248),(1834,217)),((1514,296),(1830,271)),((1510,344),(1827,324)),((1507,392),(1779,381)),((1501,464),(1628,462))]
P=[((1649,217),(1911,161)),((1640,253),(1884,205)),((1632,290),(1788,260)),((1595,459),(1706,442)),((1587,496),(1735,477))]
DOC={8:S,14:S,15:[((1537,181),(1690,165)),((1526,241),(1791,219)),((1520,285),(1785,267)),((1515,331),(1780,316)),((1508,378),(1675,372))],
16:[((1634,189),(1803,178)),((1622,254),(1906,241)),((1613,302),(1898,294)),((1604,351),(1890,347)),((1595,401),(1883,401)),((1585,466),(1739,468)),
((1484,222),(1570,215)),((1475,278),(1560,273)),((1467,322),(1552,320)),((1459,366),(1544,365)),((1452,410),(1535,410)),((1442,470),(1526,471)),
((1365,250),(1432,244)),((1356,300),(1424,297)),((1349,340),(1416,338)),((1342,380),(1408,379)),((1335,420),(1401,420)),((1326,474),(1392,474))],18:P,19:P}
Y,X=np.mgrid[0:724,0:2172].astype(np.float32)
def ss(v): v=np.clip(v,0,1); return v*v*(3-2*v)
def style(n):
    a=cv2.resize(cv2.imread(f'../hero{n}/bg.png'),(2172,724),interpolation=cv2.INTER_AREA).astype(np.float32)
    h=cv2.cvtColor(a/255,cv2.COLOR_BGR2HSV);V=a.max(2);lum=a@np.array([.114,.587,.299],np.float32)
    green=ss((h[...,0]-50)/14)*ss((175-h[...,0])/20)*ss((h[...,1]-.12)/.2)
    m=np.zeros((724,2172),np.uint8)
    for p in OBJ[n]: cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA)
    cv2.fillPoly(m,[np.array([(0,530),(110,597),(220,645),(330,680),(430,704),(580,734),(0,734)],np.int32)],255,cv2.LINE_AA)
    c=((h[...,1]>.35)&(h[...,0]>60)&(h[...,0]<150)&(V>42)&(X<640)&(Y>520)&~((Y<690)&(X>430))).astype(np.uint8);k,lab,st,_c=cv2.connectedComponentsWithStats(c);sw=(lab==1+int(np.argmax(st[1:,4])))   # the green curve, bottom left
    m=np.maximum(m,cv2.dilate(sw.astype(np.uint8)*255,np.ones((5,5))))
    floor=ss((Y-575)/42)*(1-cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)/255)*green
    d=np.zeros((724,2172),np.uint8)
    for (x0,y0),(x1,y1) in DOC.get(n,[]):
        u=np.array([x1-x0,y1-y0],float);L=np.hypot(*u);u/=L;v=np.array([-u[1],u[0]]);p0=np.array([x0,y0])-u*8;p1=np.array([x1,y1])+u*(4 if n==16 and x1<1575 else 9)
        cv2.fillPoly(d,[np.int32([p0+v*11,p1+v*11,p1-v*11,p0-v*11])],255,cv2.LINE_AA)
    if n==16:                                  # lines end where the next slate begins
        f=X<1571-(Y-215)*.192-1;b=X<1428-(Y-244)*.174-1;d2=d.copy();d2[(X>1440)&(X<1600)&~f]=0;d2[(X>1300)&(X<1440)&~b]=0
        d=np.where((X>1577-(Y-215)*.05)&(X>1580-(Y-150)*.02),d,d2) if False else np.where(X>1583,d,d2).astype(np.uint8)
    doc=cv2.GaussianBlur(d,(0,0),1).astype(np.float32)/255*green
    wf=(.62*V+.38*lum);wd=np.clip(V*1.22,0,250)
    o=a*(1-floor[...,None])+(wf[...,None]*np.array([.985,1,.985],np.float32))*floor[...,None]
    o=o*(1-doc[...,None])+(wd[...,None]*np.array([.98,.99,.98],np.float32))*doc[...,None]
    # the big green haze behind the object becomes a soft dark grey (Chris, Dec 24); the small round lights and the object keep their green
    b=((V>78)&(X>980)&(Y<640)).astype(np.uint8);b=cv2.copyMakeBorder(b,40,40,40,40,cv2.BORDER_CONSTANT);b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))[40:-40,40:-40]
    c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);pm=np.zeros((724,2172),np.uint8);cv2.drawContours(pm,[q for q in c if cv2.contourArea(q)>60],-1,255,-1,cv2.LINE_AA)
    pm=cv2.GaussianBlur(pm,(0,0),1.6).astype(np.float32)/255
    for x,y,q,_p,_g in (C[n][2] if n in C else [(1212,127,36,0,0),(2131,87,38,0,0),(2154,256,38,0,0),(2017,269,28,0,0)]): pm=np.maximum(pm,np.clip((q+5-np.hypot(X-x,Y-y))/5,0,1))
    pp=m.copy()
    if n in (18,19): cv2.fillPoly(pp,[np.array([(1140,480),(1285,80),(1320,64),(1613,158),(2005,50),(2042,85),(1985,580),(1520,650),(1140,520)],np.int32)],255,cv2.LINE_AA)
    pm=np.maximum(pm,pp.astype(np.float32)/255)
    hz=green*(1-pm)*(1-doc)*(1-floor);gv=(lum*.62)[...,None]*np.array([1.02,1.0,.98],np.float32);o=o*(1-hz[...,None])+gv*hz[...,None]
    if n in (2,13):       # map lines and the map itself: whitish grey; border, pins, routes and lights keep their colour (Chris, Dec 24)
        mp=np.zeros((724,2172),np.uint8);cv2.fillPoly(mp,[np.array([(1277,218),(1492,246),(1653,194),(1812,237),(2102,187),(1999,546),(1685,614),(1489,541),(1328,586),(1084,542)],np.int32)],255,cv2.LINE_AA)
        pin=cv2.morphologyEx(((V>95)&(h[...,1]>.35)&(h[...,0]>58)).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));pin=cv2.GaussianBlur(cv2.dilate(pin,np.ones((7,7))).astype(np.float32),(0,0),1.5)
        w=cv2.GaussianBlur(mp,(0,0),1).astype(np.float32)/255*(1-np.clip(pin*1.3,0,1))*ss((h[...,0]-52)/10)*(h[...,0]<200)*ss((h[...,1]-.03)/.1)
        gy=(.55*V+.45*lum)[...,None]*np.array([1.0,.985,.97],np.float32);o=o*(1-w[...,None])+gy*w[...,None]
    o=np.clip(o-3,0,None)*255/252
    o=255-(255-o)*(255-CARD)/255           # black becomes the card colour, light stays light
    cv2.imwrite(f'../hero{n}/bg2.png',np.clip(cv2.resize(o,(2400,800),interpolation=cv2.INTER_CUBIC)+.5,0,255).astype('uint8'))
if __name__=='__main__':
    ns=list(map(int,sys.argv[1:])) or list(range(1,20))
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport=dict(width=1200,height=400),device_scale_factor=2)
        for n in ns:
            style(n);t=open(f'../hero{n}/t.html').read().replace('bg.png','bg2.png');open(f'../hero{n}/t2.html','w').write(t)
            q.goto(f'file:///home/claude/wk/hero{n}/t2.html');q.wait_for_timeout(500);q.screenshot(path=f'../hero{n}/still2x.png')
        b.close()
