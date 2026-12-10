"""Generate editable A3 SVG diagrams, 300 dpi PNGs and a two-page vector PDF.
Dependencies: cairosvg, Pillow, PyMuPDF. Run from any directory.
"""
from pathlib import Path
from html import escape
from io import BytesIO
import math
import cairosvg
import fitz
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/docs'; D=OUT/'diagrams'; D.mkdir(parents=True,exist_ok=True)
W,H=1680,1188
INK='#173247'; BLUE='#216487'; MUTED='#536a79'; BORDER='#b9cbd3'; PALE='#eff5f7'; WHITE='#ffffff'; GATE='#92571e'; GATE_BG='#fff5e7'

class Sheet:
    def __init__(self,title,desc,page):
        self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc"><title id="title">{escape(title)}</title><desc id="desc">{escape(desc)}</desc>']
        self.rect(0,0,W,H,WHITE,WHITE,0)
        self.rect(40,32,1600,6,BLUE,BLUE,0)
        self.text(40,65,'TEECOMS INTEGRATED SOLUTIONS LIMITED  /  DIGITALINVOICE',17,True,BLUE)
        self.text(1640,65,'NRS MBS • SI + APP APPLICATION',17,True,BLUE,'end')
        self.text(40,105,title,35,True)
        self.text(40,132,desc,17,False,MUTED)
        self.line([(40,1137),(1640,1137)],BORDER,1)
        self.text(40,1164,'Design reference v1.1  |  08 December 2026  |  No NRS sandbox access or production clearance claimed',16,False,MUTED)
        self.text(1640,1164,f'{page} / 2',16,True,INK,'end')
    def rect(self,x,y,w,h,fill=WHITE,stroke=BORDER,sw=1.6,r=0,dash=False):
        self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"'+(' stroke-dasharray="8 5"' if dash else '')+'/>')
    def text(self,x,y,s,size=18,bold=False,color=INK,anchor='start'):
        self.a.append(f'<text x="{x}" y="{y}" font-family="DejaVu Sans, Arial, sans-serif" font-size="{size}" font-weight="{700 if bold else 400}" fill="{color}" text-anchor="{anchor}">{escape(str(s))}</text>')
    def line(self,p,color=BLUE,sw=2,dash=False):
        self.a.append(f'<polyline points="'+ ' '.join(f'{x},{y}' for x,y in p)+f'" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"'+(' stroke-dasharray="7 5"' if dash else '')+'/>')
    def arrowhead(self,a,b,c):
        x,y=b; dx=x-a[0];dy=y-a[1];l=math.hypot(dx,dy);ux=dx/l;uy=dy/l
        pts=[(x,y),(x-11*ux+5*uy,y-11*uy-5*ux),(x-11*ux-5*uy,y-11*uy+5*ux)]
        self.a.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in pts)+f'" fill="{c}"/>')
    def arrow(self,p,n=None,label=None,at=None,gate=False,bidir=False):
        c=GATE if gate else BLUE; self.line(p,c,2.4,gate); self.arrowhead(p[-2],p[-1],c)
        if bidir:self.arrowhead(p[1],p[0],c)
        if n is not None:
            x,y=at; txt=f'{n}  {label}' if label else str(n)
            # Opaque backing makes labels legible at line crossings.
            width=8.6*len(txt)+12; self.rect(x-width/2,y-15,width,20,WHITE,WHITE,0,3)
            self.text(x,y,txt,14,True,c,'middle')
    def boundary(self,x,y,w,h,title,sub,gate=False):
        self.rect(x,y,w,h,WHITE,GATE if gate else BORDER,2,8,gate)
        self.rect(x+1,y+1,w-2,45,GATE_BG if gate else PALE,WHITE,0,7)
        self.text(x+13,y+19,title,17,True,GATE if gate else INK)
        self.text(x+13,y+37,sub,13,False,MUTED)
    def node(self,x,y,w,h,title,lines=(),gate=False):
        self.rect(x,y,w,h,GATE_BG if gate else PALE,GATE if gate else BLUE,1.6,4,gate)
        self.text(x+w/2,y+23,title,17,True,INK,'middle')
        for i,l in enumerate(lines):self.text(x+w/2,y+44+18*i,l,14,False,MUTED,'middle')
    def actor(self,x,y,w,h,title,lines=()):
        self.rect(x,y,w,h,WHITE,BORDER,1.4,5)
        cx=x+24;cy=y+22
        self.a.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="none" stroke="{BLUE}" stroke-width="2.2"/>')
        self.line([(cx,cy+7),(cx,cy+26)],BLUE,2.2);self.line([(cx-10,cy+14),(cx+10,cy+14)],BLUE,2.2); self.line([(cx-8,cy+36),(cx,cy+26),(cx+8,cy+36)],BLUE,2.2)
        self.text(x+43,y+24,title,16,True)
        for i,l in enumerate(lines):self.text(x+43,y+43+i*17,l,13,False,MUTED)
    def database(self,x,y,w,h):
        self.rect(x,y+12,w,h-24,PALE,BLUE,1.6)
        self.a.append(f'<ellipse cx="{x+w/2}" cy="{y+h-12}" rx="{w/2}" ry="12" fill="{PALE}" stroke="{BLUE}" stroke-width="1.6"/><rect x="{x+1}" y="{y+17}" width="{w-2}" height="{h-30}" fill="{PALE}"/><ellipse cx="{x+w/2}" cy="{y+12}" rx="{w/2}" ry="12" fill="{WHITE}" stroke="{BLUE}" stroke-width="1.6"/>')
        self.text(x+w/2,y+42,'Database',17,True,INK,'middle');self.text(x+w/2,y+60,'MySQL / MariaDB',14,False,MUTED,'middle');self.text(x+w/2,y+77,'Records + evidence',14,False,MUTED,'middle')
    def finish(self):return '\n'.join(self.a+['</svg>'])

s=Sheet('System architecture and NRS MBS data flow','Logical trust boundaries • numbered exchanges • solid = local design; dashed = NRS-gated or planned',1)
# The diagram uses a fixed 420 x 297 mm sheet. The legend is part of the same page.
s.boundary(285,150,800,480,'DigitalInvoice | Teecoms trust boundary','React/Vite application • PHP API • shared cPanel hosting')
s.boundary(1175,150,465,480,'NRS Merchant Buyer Solution','External system • access not issued',True)
s.text(40,176,'EXTERNAL ACTORS',16,True,BLUE)
s.actor(40,203,200,74,'Taxpayer staff',['Create / approve'])
s.node(40,311,200,68,'ERP client',['Authorised read API'])
s.actor(40,452,200,75,'Buyer / customer',['Portal / document'])
s.node(315,203,190,75,'Web app',['Staff + portal UI'])
s.node(575,203,220,96,'Application API',['Session / RBAC / CSRF','ERP OAuth + webhooks'])
s.database(865,203,180,96)
s.node(575,400,220,77,'B2C reporting queue',['24h tracker; dry run'])
s.node(315,420,190,77,'QR / PDF service',['Evidence-gated output'])
s.node(865,360,180,157,'NRS integration',['UBL payload builder','Preflight + code cache','Sandbox HTTP client','Lifecycle claim / retry','No live sender'])
s.node(315,554,190,59,'Notifications',['Email dispatch'])
s.node(1198,203,419,66,'Reference resources',['GET /resources/*'])
s.node(1198,297,419,125,'SI / clearance endpoints',['POST /irn/validate • /validate • /sign','GET /confirm/{irn} • /download/{irn}','PATCH /update/{irn} (planned)'])
s.node(1198,455,419,90,'APP exchange / reporting',['GET health / lookup / pull','POST / PATCH /transmit/{irn}','Fiscalization contract pending'],True)
s.node(1198,559,419,54,'MBS360 verification',['NRS-operated QR verification'],True)
s.node(315,657,190,61,'Email provider',['Authenticated SMTP'])
s.node(575,657,220,61,'Paystack',['Subscription payments'])
# Connections; all labels map to the on-page protocol legend.
s.arrow([(240,240),(315,240)],1,'Entry',(277,231),bidir=True)
s.arrow([(505,240),(575,240)],2,'API',(540,231),bidir=True)
s.arrow([(240,345),(550,345),(550,280),(575,280)],3,'Read + events',(398,336),bidir=True)
s.arrow([(795,250),(865,250)],4,'SQL',(830,240),bidir=True)
s.arrow([(740,299),(740,328),(955,328),(955,360)],5,'Preflight',(890,319),bidir=True)
s.arrow([(1045,380),(1122,380),(1122,235),(1198,235)],6,'Codes',(1122,226),gate=True,bidir=True)
s.arrow([(1045,408),(1148,408),(1148,358),(1198,358)],7,'SI',(1114,399),gate=True,bidir=True)
s.arrow([(635,299),(635,400)],8,'Queue',(635,382))
s.arrow([(795,438),(865,438)],9,'Job',(830,429),gate=True)
s.arrow([(1045,480),(1198,480)],10,'APP',(1122,470),gate=True,bidir=True)
s.arrow([(950,517),(950,535),(538,535),(538,458),(505,458)],11,'Verified evidence',(737,526),bidir=False)
s.arrow([(315,458),(240,477)],12,'PDF',(278,449))
s.arrow([(360,497),(360,554)],13,'Notify',(397,536))
s.arrow([(410,613),(410,657)],13,'Mail',(450,644))
# Paystack traffic from the API, through the unobstructed vertical service lane.
s.arrow([(795,283),(810,283),(810,590),(685,590),(685,657)],14,'Billing',(751,581),bidir=True)
# Crossing at x810 is not a junction. Buyer QR scan is a separate external path.
s.arrow([(140,527),(140,735),(1407,735),(1407,613)],15,'QR scan / result',(1053,726),gate=True,bidir=True)
s.text(40,752,'DATA-FLOW LEGEND',18,True,BLUE)
s.text(1640,752,'All NRS paths below are relative to /api/v1/invoice unless otherwise noted.',14,False,MUTED,'end')
rows=[
('1','Staff ↔ web app','Invoice details, approval inputs','HTTPS / TLS 1.2+ target; browser session'),
('2','Web app ↔ API','JSON, roles, documents and status','HTTPS; session cookie, CSRF, RBAC'),
('3','ERP ↔ API','Read requests/results; outbound events','HTTPS; OAuth 2.0 scopes; HMAC webhooks'),
('4','API ↔ database','Tenant records, cache, lifecycle/events','Parameterized SQL; selected encrypted secrets'),
('5','API ↔ NRS integration','Approved snapshot, IRN, local preflight','Internal PHP call; permissions and validation'),
('6','Integration ↔ NRS resources','Code-list requests and dated snapshots','HTTPS JSON; NRS x-api-key / x-api-secret'),
('7','Integration ↔ NRS SI','IRN, UBL JSON, sign/confirm, encrypted download; update planned','HTTPS JSON; NRS headers; sign claim'),
('8','API → B2C queue','Approved invoice ID and deadline','Internal database queue; local tracking'),
('9','Queue → integration','Due report job and retry/reconciliation state','Planned worker; no live reporting'),
('10','Integration ↔ NRS APP','Health, lookup, transmit, pull, ack; reporting','HTTPS JSON; NRS headers; planned'),
('11','Integration → QR/PDF','Matched IRN and accepted signing evidence','Internal API; encrypted evidence; environment gate'),
('12','QR/PDF → buyer (via UI)','PDF and status; official or labelled sandbox QR if eligible','HTTPS; authorised document access'),
('13','Document workflow → email','Notification and document link','Internal dispatch; authenticated SMTP/TLS'),
('14','API ↔ Paystack','Subscription checkout, callback and webhook','HTTPS; provider signature validation'),
('15','Buyer ↔ MBS360','Scan genuine QR; verification result','External NRS app; not verified by Teecoms'),]
xs=[40,100,490,1110,1640]; y=767;rh=21.5
s.rect(40,y,1600,26,INK,INK,0)
for x,t in zip(xs,['#','From → to','Data exchanged','Protocol / security']):s.text(x+8,y+18,t,14,True,WHITE)
for i,row in enumerate(rows):
    yy=y+26+i*rh;s.rect(40,yy,1600,rh,PALE if i%2==0 else WHITE,WHITE,0)
    for j,v in enumerate(row):s.text(xs[j]+8,yy+16,v,13.4,j==0,GATE if j==0 and row[0] in {'6','7','9','10','15'} else INK)
s.text(40,1129,'Logical connections only; intersecting lines are not junctions. TLS 1.2+ is a design target; hosting TLS evidence and NRS authorisation remain outstanding.',13,False,MUTED)

p=Sheet('B2B clearance and B2C reporting','Target operating sequences • locally implemented controls distinguished from external and planned steps',2)
# B2B sequence occupies the left half; B2C flow on the right.
p.boundary(40,150,925,940,'A  |  B2B / B2G clearance sequence','Manual sandbox lifecycle candidate; production automation and APP exchange not active')
p.boundary(988,150,652,940,'B  |  B2C simplified invoice reporting','24-hour reporting obligation; current queue is dry-run only')
lanes=[132,352,590,838]
for x,title,sub in zip(lanes,['Taxpayer','DigitalInvoice','NRS MBS','Buyer / APP'],['Staff / approval','API + SI/APP','External service','External recipient']):
    p.node(x-92,207,184,58,title,[sub],title in {'NRS MBS','Buyer / APP'})
    p.line([(x,265),(x,902)],BORDER,1.4,True)
def seq(y,a,b,n,label,gate=False,bidir=False):
    p.arrow([(lanes[a],y),(lanes[b],y)],gate=gate,bidir=bidir)
    p.text((lanes[a]+lanes[b])/2,y-8,f'{n}. {label}',14,True,GATE if gate else INK,'middle')
seq(302,0,1,1,'Create / approve')
# local self call shown by a short loop
p.arrow([(352,323),(457,323),(457,352),(352,352)])
p.text(430,315,'2. Build UBL',14,True,INK,'middle')
seq(386,1,2,3,'GET resources if needed',True,True)
seq(431,1,2,4,'POST IRN validate',True,True)
seq(476,1,2,5,'POST validate',True,True)
seq(521,1,2,6,'POST sign (claim once)',True,True)
seq(566,1,2,7,'GET confirm',True,True)
seq(611,1,2,8,'GET download',True,True)
p.arrow([(352,634),(457,634),(457,663),(352,663)])
p.text(435,629,'9. Match IRN; store QR',14,True,INK,'middle')
seq(698,1,2,10,'APP transmit',True,True)
seq(743,2,3,11,'Notify / pull / ack',True,True)
seq(788,1,3,12,'Deliver eligible invoice / PDF',True)
seq(833,0,1,13,'Record payment')
seq(878,1,2,14,'PATCH update',True,True)
p.rect(58,920,889,144,GATE_BG,GATE,1,5)
p.text(74,945,'Failure and verification rules',17,True,GATE)
for i,t in enumerate(['Run preflight against synced codes before step 4; correct failures before retry.','An uncertain signing outcome must be reconciled; never issue a blind duplicate sign.','Download is encrypted NRS data, not a ready-made PDF. Match the IRN before display.','APP health/lookup and authorised recipient acknowledgement are planned; no live exchange.','Payment updates, JAdES/CSID responsibility and automatic clearance require NRS confirmation.']):p.text(74,969+i*19,t,14,False,INK)
# B2C process: linear primary path and explicit exception branch.
X=1012; BW=604
bsteps=[(208,'1. Issue / approve simplified invoice','Record issue and approval time; build UBL payload.',False),(294,'2. Create local reporting job','Current due timestamp = approval + 24h; dry-run tracking.',False),(380,'3. Preflight and deadline validation','Check codes, IRN and totals; enforce issue-time deadline (target).',False),(466,'4. Submit to NRS under authorised contract','Use confirmed fiscalization / reporting route; not operational.',True),(552,'5. Acceptance / rejection','Persist matched acceptance evidence; only then mark reported.',True),(638,'6. QR and document delivery','After acceptance only; sandbox clearly labelled.',True)]
for i,(yy,t,sub,g) in enumerate(bsteps):
    p.node(X,yy,BW,61,t,[sub],g)
    if i<len(bsteps)-1:p.arrow([(X+BW/2,yy+61),(X+BW/2,bsteps[i+1][0])],gate=bsteps[i+1][3])
p.rect(X,730,BW,115,GATE_BG,GATE,1.5,5,True)
p.text(X+13,754,'Exception / deadline monitoring',17,True,GATE)
for i,t in enumerate(['Rejected or uncertain: keep not-reported state; reconcile.','Retry only safe operations; escalate overdue or blocked jobs.','Deadline must be measured from issuance as NRS requires.','Current approval-based timer is not proof of 24h compliance.']):p.text(X+13,778+i*17,t,14,False,INK)
p.arrow([(X+BW,582),(X+BW+11,582),(X+BW+11,718),(X+BW-45,718),(X+BW-45,730)],gate=True)
p.rect(X,868,BW,196,PALE,BORDER,1.4,5)
p.text(X+13,894,'Control and evidence legend',17,True,INK)
p.line([(X+14,919),(X+62,919)],BLUE,2.5);p.text(X+74,924,'Solid: local capability or local processing',14)
p.line([(X+14,945),(X+62,945)],GATE,2.5,True);p.text(X+74,950,'Dashed: external, sandbox-gated or planned',14)
for i,t in enumerate(['No authenticated sandbox calls have been run.','No production licence or operational NRS sender is claimed.','NRS credentials: server-only, separate per environment.','Sources: NRS v1.1 docs (schema, exchange, QR, use cases);','DigitalInvoice API v1.2 and project review v1.1.']):p.text(X+13,978+i*17,t,14,False,MUTED)
p.text(40,1120,'B2B/B2C sequences are conditional designs, not remote acceptance evidence. See the project review for readiness gates and the API guide for endpoint contracts.',14,False,MUTED)

names=['digitalinvoice-nrs-system-data-flow-v1.1','digitalinvoice-nrs-clearance-reporting-v1.1']
merged=fitz.open()
for name,sheet in zip(names,[s,p]):
    svg=sheet.finish().encode('utf-8'); (D/(name+'.svg')).write_bytes(svg)
    # Existing docs renderer expects a dark-mode companion. Keep the same
    # white print sheet in either theme for readability and consistent evidence.
    (D/(name+'-dark.svg')).write_bytes(svg)
    pdf=cairosvg.svg2pdf(bytestring=svg)
    with fitz.open(stream=pdf,filetype='pdf') as page:merged.insert_pdf(page)
    raw=cairosvg.svg2png(bytestring=svg,output_width=4961,output_height=3508)
    with Image.open(BytesIO(raw)) as im:im.convert('RGB').save(D/(name+'.png'),dpi=(300,300),optimize=True)
merged.set_metadata({'title':'DigitalInvoice: NRS MBS System Architecture and Data Flow v1.1','author':'Teecoms Integrated Solutions Limited','subject':'SI and APP application — conditional NRS integration design'})
merged.save(OUT/'digitalinvoice-architecture-v1.1.pdf',garbage=4,deflate=True)
print('Generated two editable SVGs, two 300 dpi PNGs and a two-page vector A3 PDF.')
