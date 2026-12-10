"""Build the versioned project review PDF from the public Markdown source.
Run from website root: python scripts/generate-project-review.py (ReportLab required).
"""
from pathlib import Path
from xml.sax.saxutils import escape
import re
import fitz
from tempfile import TemporaryDirectory
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image, KeepInFrame
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'src/content/docs/project-review.md'
output = ROOT / 'public/docs/digitalinvoice-nrs-mbs-project-review-v1.1.pdf'
logo = ROOT / 'public/images/brand/teecoms-logo-light.png'
URL = 'https://teecomsintegratedsolutions.ng'
navy = colors.HexColor('#163047'); blue = colors.HexColor('#15648D'); gray = colors.HexColor('#425564'); line = colors.HexColor('#D7E2E8'); muted = colors.HexColor('#607785'); pale = colors.HexColor('#EFF5F8')
W,H=A4; width=W-90; usable=H-112
styles={
 'body': ParagraphStyle('body',fontName='Helvetica',fontSize=11.0,leading=15.2,textColor=navy,spaceAfter=8,allowWidows=0,allowOrphans=0),
 'heading': ParagraphStyle('heading',fontName='Helvetica-Bold',fontSize=22,leading=26,textColor=navy,spaceAfter=17),
 'sub': ParagraphStyle('sub',fontName='Helvetica-Bold',fontSize=12,leading=16,textColor=blue,spaceBefore=9,spaceAfter=7),
 'cell': ParagraphStyle('cell',fontName='Helvetica',fontSize=9.7,leading=13.0,textColor=navy),
 'th': ParagraphStyle('th',fontName='Helvetica-Bold',fontSize=9.7,leading=13.0,textColor=colors.white),
 'toc': ParagraphStyle('toc',fontName='Helvetica',fontSize=11,leading=16,textColor=navy),
 'cover': ParagraphStyle('cover',fontName='Helvetica-Bold',fontSize=34,leading=39,textColor=navy,spaceAfter=20),
 'coverdesc': ParagraphStyle('coverdesc',fontName='Helvetica',fontSize=15,leading=21,textColor=gray,spaceAfter=18),
}

def inline(s):
    # Tokenise links, bold and inline code; all remaining text is XML escaped.
    chunks=[]; pos=0
    for m in re.finditer(r'\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`',s):
        chunks.append(escape(s[pos:m.start()])); pos=m.end()
        if m.group(1):
            href=m.group(2); href=URL+href if href.startswith('/') else href
            chunks.append(f'<link href="{escape(href, {chr(34): "&quot;"})}" color="#15648D"><u>{escape(m.group(1))}</u></link>')
        elif m.group(3): chunks.append('<b>'+escape(m.group(3))+'</b>')
        else: chunks.append('<font face="Courier" size="8.5">'+escape(m.group(4))+'</font>')
    chunks.append(escape(s[pos:])); return ''.join(chunks)

def para(s,sty='body'): return Paragraph(inline(s),styles[sty])

def table(rows):
    n=len(rows[0]); assert all(len(r)==n for r in rows)
    ratios={2:[.31,.69],3:[.31,.27,.42],9:[.22,.13,.065,.10,.065,.10,.12,.075,.125]}[n]
    total=sum(ratios); col=[width*x/total for x in ratios]
    if n==3 and rows[0][0]=='Risk': col=[width*.25,width*.55,width*.20]
    if n==9: col=[width*.23,width*.12,width*.07,width*.10,width*.07,width*.10,width*.12,width*.07,width*.12]
    cells=[[para(c,'th' if i==0 else 'cell') for c in r] for i,r in enumerate(rows)]
    t=Table(cells,colWidths=col,hAlign='LEFT',repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),navy),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,pale]),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7 if n<9 else 4),('RIGHTPADDING',(0,0),(-1,-1),7 if n<9 else 4),('TOPPADDING',(0,0),(-1,-1),6 if n<9 else 4),('BOTTOMPADDING',(0,0),(-1,-1),6 if n<9 else 4),('LINEBELOW',(0,-1),(-1,-1),.6,line)]))
    return t

def content(body):
    blocks=[]; lines=body.strip().splitlines(); i=0
    while i<len(lines):
        s=lines[i].strip()
        if not s: i+=1; continue
        if s.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].startswith('|'):
                row=[x.strip() for x in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r'[: -]+',x) for x in row): rows.append(row)
                i+=1
            blocks.extend([table(rows),Spacer(1,11)]); continue
        if s.startswith('![') or s.startswith('### Annex B'): i+=1; continue # Full vector diagrams in annexes.
        if s.startswith('### '): blocks.append(para(s[4:],'sub'))
        elif s.startswith('- '): blocks.append(para('• '+s[2:]))
        else: blocks.append(para(s))
        i+=1
    return blocks

text=source.read_text(encoding='utf-8'); body=text.split('---',2)[2]
sections=re.split(r'^## ',body,flags=re.M)[1:]
headings=[s.split('\n',1)[0] for s in sections]
assert len(sections)==14

def page(c,d):
    c.saveState(); p=d.page
    if p==1:
        c.setFillColor(blue); c.rect(0,H-13,W,13,fill=1,stroke=0)
        c.setFillColor(pale); c.rect(0,0,W,112,fill=1,stroke=0)
        c.setFillColor(navy); c.setFont('Helvetica-Bold',11); c.drawString(45,69,'TEECOMS INTEGRATED SOLUTIONS LIMITED')
        c.setFont('Helvetica',9); c.drawString(45,51,'RC 1100464  |  Lagos, Nigeria'); c.drawString(45,35,'teecomsintegratedsolutions.ng')
    else:
        c.setStrokeColor(line); c.line(45,H-39,W-45,H-39); c.line(45,40,W-45,40)
        c.setFont('Helvetica-Bold',8); c.setFillColor(blue); c.drawString(45,H-29,'DIGITALINVOICE  /  NRS MBS PROJECT REVIEW')
        c.setFont('Helvetica',8); c.setFillColor(muted); c.drawRightString(W-45,H-29,'VERSION 1.1')
        c.drawString(45,26,'Teecoms Integrated Solutions Limited  |  08 Dec 2026')
        c.drawRightString(W-45,26,f'{p:02d} / 18')
    c.restoreState()

temp=TemporaryDirectory()
base=Path(temp.name)/'review.pdf'
doc=SimpleDocTemplate(str(base),pagesize=A4,leftMargin=45,rightMargin=45,topMargin=54,bottomMargin=51,title='DigitalInvoice: NRS MBS Project Review',author='Teecoms Integrated Solutions Limited',subject='System Integrator and Access Point Provider application - project review')
# The source logo is a wide, transparent PNG supplied with the corporate website.
img=Image(str(logo),width=225,height=225*210/1269); img.hAlign='LEFT'
story=[Spacer(1,35),img,Spacer(1,75),para('DigitalInvoice: NRS MBS Project Review','cover'),Spacer(1,12),para('System Integrator (SI) and Access Point Provider (APP) application','coverdesc'),Spacer(1,22),Table([[para('Document version','th'),para('Status date','th')],[para('1.1','cell'),para('8 December 2026','cell')]],colWidths=[width/2,width/2],style=TableStyle([('BACKGROUND',(0,0),(-1,0),navy),('BACKGROUND',(0,1),(-1,1),pale),('TOPPADDING',(0,0),(-1,-1),11),('BOTTOMPADDING',(0,0),(-1,-1),11),('LEFTPADDING',(0,0),(-1,-1),12)])),Spacer(1,23),para('Project review and conditional readiness assessment. No NRS production licence or successful sandbox test is claimed.'),PageBreak(),para('Contents','heading')]
toc=Table([[para(h,'toc'),para(str(i+3),'toc')] for i,h in enumerate(headings)]+[[para('Annex A. System architecture','toc'),para('17','toc')],[para('Annex B. Clearance and reporting','toc'),para('18','toc')]],colWidths=[width-40,40]); toc.setStyle(TableStyle([('ROWBACKGROUNDS',(0,0),(-1,-1),[pale,colors.white]),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8)])); story += [toc,Spacer(1,18),para('Status basis: project records available on 8 December 2026. The official NRS contracts and acceptance results remain authoritative.'),PageBreak()]
for i,s in enumerate(sections):
    heading,body=s.split('\n',1)
    flow=[para(heading,'heading')]+content(body)
    # One section per page. Shrink only if needed, preserving the page structure.
    story.append(KeepInFrame(width-12,usable-8,flow,mode='shrink',hAlign='LEFT',vAlign='TOP'))
    if i<len(sections)-1: story.append(PageBreak())
doc.build(story,onFirstPage=page,onLaterPages=page)
with fitz.open(base) as review, fitz.open(ROOT/'public/docs/digitalinvoice-architecture-v1.1.pdf') as diagrams:
    assert len(review)==16 and len(diagrams)==2
    for index, title in enumerate(['Annex A — System architecture','Annex B — Clearance and reporting']):
        annex=review.new_page(width=H,height=W)
        annex.insert_text((20,18),title.replace('—','-'),fontsize=9,color=(.08,.19,.28))
        annex.show_pdf_page(fitz.Rect(12,24,H-12,W-23),diagrams,index)
        annex.insert_text((20,W-10),'A4 reference reproduction; see the architecture page for full A3 sheets.',fontsize=8,color=(.32,.42,.48))
        annex.insert_text((H-55,W-10),f'{17+index} / 18',fontsize=8)
    review.save(output,garbage=4,deflate=True)
temp.cleanup()
print(output)
