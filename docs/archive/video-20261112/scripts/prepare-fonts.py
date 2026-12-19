"""Extract SC face from installed Noto TTC, subset only project text; retain OFL."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
ROOT=Path(__file__).resolve().parents[1]
text=''.join(p.read_text() for p in (ROOT/'src').rglob('*') if p.suffix in ('.tsx','.ts','.json'))+''.join(chr(x) for x in range(32,127))+'✓•→─├└。：「」，、'
for name, source in [('sans-regular','NotoSansCJK-Regular.ttc'),('sans-bold','NotoSansCJK-Bold.ttc'),('serif-bold','NotoSerifCJK-Bold.ttc')]:
    font=TTFont('/usr/share/fonts/opentype/noto/'+source,fontNumber=2)
    missing={c for c in text if ord(c)>127 and ord(c) not in font.getBestCmap() and not c.isspace()}
    assert not missing, f'Missing characters: {missing}'
    options=subset.Options(); options.flavor='woff2'; options.name_IDs=['*']; options.name_legacy=True; options.name_languages=['*']
    sub=subset.Subsetter(options=options); sub.populate(text=text); sub.subset(font)
    font.flavor='woff2'; font.save(ROOT/'public/fonts'/f'{name}.woff2')
    print(name, 'Simplified Chinese face; all project glyphs available')
license_path=ROOT/'public/fonts/LICENSE-Noto-CJK.txt'
if not license_path.exists():license_path.write_text(Path('/usr/share/doc/fonts-noto-cjk/copyright').read_text())
