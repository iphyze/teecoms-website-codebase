"""Create clearly labelled offline QR specimens from the shipped app-rendered PDFs.
Requires PHP/OpenSSL, PyMuPDF and qrcode. No private or portal keys are used.
Run from the workspace containing frontend/ and backend/.
The source layout PDFs are kept unchanged; this fallback is NOT a fresh React render.
"""
from pathlib import Path
from datetime import datetime, timezone
import subprocess, json, io, fitz, qrcode
ROOT=Path(__file__).resolve().parents[1]
BACKEND=ROOT.parent/'backend'
DIR=ROOT/'public/docs/samples'
KEYS=BACKEND/'tests/fixtures/nrs-doc-sample-crypto-keys.json'
QR=BACKEND/'includes/nrsQr.php'
LABEL='Specimen invoice: QR generated with the sample key from the NRS QR documentation. Not issued by NRS.'
SPECS={'b2b-tax-invoice':('SAMPLE-INV-B2B-001','SAMPLEINVB2B001','2026-11-05'), 'b2c-simplified-invoice':('SAMPLE-INV-B2C-002','SAMPLEINVB2C002','2026-11-05'), 'credit-note':('SAMPLE-CN-003','SAMPLECN003','2026-11-06')}
# The three layouts use fictional invoice numbers; the old source files are immutable.
# Use a punctuation-free specimen alias for the QR IRN; keep the original display numbers.
manifest=json.loads((DIR/'samples-manifest.json').read_text())
for item in manifest['items']:
    kind=item['pdf'].removeprefix('digitalinvoice-').split('-current-')[0].split('-specimen-')[0]
    if kind not in SPECS: continue
    original,number,day=SPECS[kind]; irn=f'{number}-A7F4C2D9-{day.replace("-","")}'
    timestamp=int(datetime.fromisoformat(day+'T12:00:00+00:00').timestamp())
    php='require $argv[1]; echo nrsQrGenerate($argv[3], (int)$argv[4], json_decode(file_get_contents($argv[2]), true, 512, JSON_THROW_ON_ERROR));'
    payload=subprocess.check_output(['php','-r',php,str(QR),str(KEYS),irn,str(timestamp)],text=True).strip()
    assert len(payload)==344
    qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=10,border=4);qr.add_data(payload);qr.make(fit=True)
    image=qr.make_image(fill_color='black',back_color='white'); buf=io.BytesIO();image.save(buf,format='PNG')
    # Always read the immutable v1.0 app-produced layout, including for regeneration.
    base=f'digitalinvoice-{kind}-current-v1.0'
    with fitz.open(DIR/(base+'.pdf')) as doc:
        p=doc[0]; navy=(.04,.12,.27); muted=(.27,.34,.48); border=(.69,.76,.84)
        # Retain the exact original invoice/credit-note display number and identify
        # the punctuation-free test alias in the panel; no real number is changed.
        found=p.search_for('Fictional document preview'); assert found,kind
        y=found[0].y0-15; h=150; assert y+h+32 < p.rect.height-18,(kind,y)
        # Replace the old verification panel and footer area as one clean block.
        p.add_redact_annot(fitz.Rect(38,y-2,p.rect.width-38,p.rect.height-18),fill=(1,1,1))
        p.apply_redactions(images=0,graphics=1)
        panel=fitz.Rect(40,y,p.rect.width-40,y+h)
        p.draw_rect(panel,color=border,fill=(1,1,1),width=.8)
        p.insert_text((panel.x0+12,y+19),'NRS verification QR specimen',fontname='hebo',fontsize=11,color=navy)
        p.insert_text((panel.x0+12,y+35),'IRN: '+irn,fontsize=8.7,color=navy)
        p.insert_textbox(fitz.Rect(panel.x0+12,y+44,panel.x1-157,y+80),'Scan with the NRS MBS360 app to verify (production invoices only). IRN uses a punctuation-free specimen reference.',fontsize=8.4,color=muted)
        ret=p.insert_textbox(fitz.Rect(panel.x0+12,y+87,panel.x1-155,y+140),LABEL,fontsize=9,fontname='hebo',color=navy)
        assert ret>=0
        p.insert_image(fitz.Rect(panel.x1-142,y+7,panel.x1-7,y+142),stream=buf.getvalue())
        p.insert_textbox(fitz.Rect(40,y+h+12,p.rect.width-40,y+h+37),'FICTIONAL DIGITALINVOICE SAMPLE - No real transaction has occurred.',fontname='hebo',fontsize=8,align=1,color=navy)
        name=f'digitalinvoice-{kind}-specimen-v1.2'
        out=DIR/(name+'.pdf'); doc.save(out,garbage=4,deflate=True)
    with fitz.open(out) as d:
        d[0].get_pixmap(matrix=fitz.Matrix(4,4),alpha=False).save(DIR/(name+'.png'))
    item.update(pdf=name+'.pdf',preview=name+'.png',state='specimen',specimen=True,qrPresent=True,nrsIssued=False,nrsValidated=False,irn=irn,qrMethod='NRS-v1.1-RSA-PKCS1-v1_5',qrPayload=payload,source='Shipped DigitalInvoice PDF layout with offline specimen verification panel added')
    print('Created',name)
manifest.update(source='Existing app-produced DigitalInvoice layouts; specimen verification panels added offline',disclaimer=LABEL)
(DIR/'samples-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
