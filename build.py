"""Optional single-file build. The regular site runs without a build step."""
from pathlib import Path
from sys import argv
import re
root=Path(__file__).resolve().parent
page=(root/'index.html').read_text(encoding='utf-8')
for filename,tag in [('style.css','style'),('core.js','script'),('paths.js','script'),('coaching.js','script'),('app.js','script')]:
    src=(root/filename).read_text(encoding='utf-8')
    if re.search(r'</(script|style)|<!--',src,re.I):
        raise SystemExit(f'{filename}: contains text that would end the inline <{tag}> early')
    marker=f'<link rel="stylesheet" href="{filename}">' if tag=='style' else f'<script src="{filename}"></script>'
    assert page.count(marker)==1
    page=page.replace(marker,f'<{tag}>\n{src}\n</{tag}>')
dest=Path(argv[1]) if len(argv)>1 else root/'Xendaro_Open.html'
dest.write_text(page,encoding='utf-8')
