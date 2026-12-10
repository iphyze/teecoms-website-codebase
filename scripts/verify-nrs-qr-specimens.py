"""Check local specimen QR encoding; this is not an NRS/MBS360 verification."""
from pathlib import Path
import json, pymupdf, cv2, numpy as np
root=Path(__file__).resolve().parents[1]/'public/docs/samples'
manifest=json.loads((root/'samples-manifest.json').read_text())
qr=cv2.QRCodeDetector()
for item in manifest['items']:
    if not item['qrPresent']: continue
    assert item['specimen'] and not item['nrsIssued'] and not item['nrsValidated']
    expected=item['qrPayload']; assert len(expected)==344
    with pymupdf.open(root/item['pdf']) as doc:
        page=doc[0]
        text=' '.join(page.get_text().split())
        assert 'Not issued by NRS.' in text and item['irn'] in text
        embedded=False; rect=None
        for im in page.get_images(full=True):
            img=cv2.imdecode(np.frombuffer(doc.extract_image(im[0])['image'],np.uint8),cv2.IMREAD_GRAYSCALE)
            if img is None or img.shape[0]!=img.shape[1] or img.shape[0]<250: continue
            for sz in [img.shape[0],400,600,500,700,800,300]:
                val,_,_=qr.detectAndDecode(cv2.resize(img,(sz,sz),interpolation=cv2.INTER_NEAREST))
                if val==expected:
                    embedded=True; rect=page.get_image_rects(im[0])[0]; break
            if embedded: break
        if not embedded and item.get('renderedBy'):
            # Vector QR: locate black square paths using page drawing bounds,
            # then rasterise only the candidate square at several resolutions.
            for drawing in page.get_drawings():
                candidate=drawing['rect']
                if not (70 < candidate.width < 150 and abs(candidate.width-candidate.height)<3): continue
                candidate=pymupdf.Rect(candidate.x0-8,candidate.y0-8,candidate.x1+8,candidate.y1+8)&page.rect
                for zoom in (4,5,6,8):
                    pix=page.get_pixmap(matrix=pymupdf.Matrix(zoom,zoom),clip=candidate,colorspace=pymupdf.csGRAY)
                    image=np.frombuffer(pix.samples,np.uint8).reshape(pix.height,pix.width)
                    val,_,_=qr.detectAndDecode(image)
                    if val==expected: embedded=True;rect=candidate;break
                if embedded: break
        assert embedded, item['pdf']
        png=cv2.imread(str(root/item['preview'])); sx=png.shape[1]/page.rect.width; sy=png.shape[0]/page.rect.height
        crop=png[int(rect.y0*sy):int(rect.y1*sy)+1,int(rect.x0*sx):int(rect.x1*sx)+1]; ok=False
        for scale in [1,1.25,1.5,.75,1.75,.5,2]:
            img=cv2.resize(crop,None,fx=scale,fy=scale,interpolation=cv2.INTER_NEAREST)
            img=cv2.copyMakeBorder(img,24,24,24,24,cv2.BORDER_CONSTANT,value=(255,255,255))
            val,_,_=qr.detectAndDecode(img)
            if val==expected: ok=True;break
        assert ok, item['preview']
    print('PASS: embedded PDF QR and PNG crop decode to identical encrypted specimen payload:',item['title'])
