import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from PIL import Image
web = Path("assets/www")
def read(name):
    return json.loads((web/name).read_text(encoding="utf-8"))
toc,pages=read("pages.json")
data=read("content.json")
assert len(pages)==401 and len(toc)>200
assert len(data["topics"])>=94 and len(data["quiz"])>=1401
assert sum(len(d["tasks"]) for d in data["eco"])==26
for i in range(1,402):
    with Image.open(web/"p"/f"{i}.webp") as image:
        assert image.width>=1199, (i,image.width)
        image.load()
for js in ['app','art','figs','quest','quests','sim']:
    assert f'{js}.js' in (web/'index.html').read_text()
    assert (web/f'{js}.js').is_file()
with ZipFile("out/unsigned.apk","w") as apk:
    for root in (Path('android'),Path('assets')):
        for file in sorted(root.rglob('*')):
            if file.is_file():
                name=file.relative_to(root) if root.name=='android' else file
                apk.write(file, name.as_posix(), ZIP_STORED if file.suffix in ('.arsc','.webp') else ZIP_DEFLATED)
print('Verified 401 high-resolution pages, 26 tasks and game assets.')
