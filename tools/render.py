"""Build the high-resolution reader from the private PDF when needed."""
from pathlib import Path
import json
import pymupdf
from PIL import Image
root = Path('assets/www')
files = list(Path('.').glob('*.pdf'))
if len(files) != 1:
    raise SystemExit('Place one original PMBOK 8 PDF in the repository root, beside README.md.')
with pymupdf.open(files[0]) as doc:
    if len(doc) != 401:
        raise SystemExit('This edition needs 401 PDF pages for the lesson references.')
    (root/'p').mkdir(exist_ok=True)
    pages = []
    for number, page in enumerate(doc, 1):
        scale = 1200 / page.rect.width
        pix = page.get_pixmap(matrix=pymupdf.Matrix(scale,scale))
        Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(
            root/'p'/f'{number}.webp', quality=79, method=2)
        pages.append(' '.join(page.get_text().split()))
        if number % 50 == 0:
            print(f'Rendered {number}/401', flush=True)
    (root/'pages.json').write_text(json.dumps([doc.get_toc()[1:],pages],ensure_ascii=False),encoding='utf-8')
