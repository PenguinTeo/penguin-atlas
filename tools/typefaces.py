"""Subset open fonts to the characters used on the site. Keep OFL notices.
Usage: python tools/typefaces.py DIRECTORY_WITH_ORIGINAL_FONTS
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from io import BytesIO
import sys, base64, re
source=Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]
site=root/'atlas'
def pack(leaf,characters):
    font=TTFont(source/(leaf+'.ttf'),recalcTimestamp=False)
    options=subset.Options()
    options.layout_features+=['tnum','lnum','ss01']
    options.name_IDs += [13,14]
    options.flavor='woff2'
    sub=subset.Subsetter(options=options)
    sub.populate(text=characters)
    sub.subset(font)
    font.flavor='woff2'
    out=BytesIO()
    font.save(out)
    print(leaf,len(out.getvalue()),len(font.getBestCmap()))
    return base64.b64encode(out.getvalue()).decode()
text=''.join(p.read_text() for p in [site/'index.html',*sorted(site.glob('js-*.js')),root/'tools/comparison.html'] if p.name!='js-flock.js')
text+='企鹅大全立体展厅资料身高观察实拍参考羽毛旧版新版本高清模型下载'
chinese=''.join(sorted({c for c in text if 0x3000<=ord(c)<=0x9fff or 0xff00<=ord(c)<=0xffef}))
latin=''.join(chr(c) for c in range(32,0x180))+''.join(chr(c) for c in range(0x2000,0x206f))+'−×℃°…∙·←↑→↓↗↘'
def face(name,weight,style,code):
    return "@font-face{font-family:'"+name+"';font-style:"+style+";font-weight:"+weight+";font-display:swap;src:url('data:font/woff2;base64,"+code+"') format('woff2')}"
css='/*\n'+(source/'Noto.txt').read_text()+'\n'+(source/'Jakarta.txt').read_text()+'\n*/\n'
css+=face('Atlas SC','100 900','normal',pack('Noto',chinese))+'\n'
css+=face('Jakarta','200 800','normal',pack('Jakarta',latin))+'\n'
css+=face('Jakarta','200 800','italic',pack('JakartaI',latin))+'\n'
(site/'type.css').write_text('\n'.join(line.rstrip() for line in css.splitlines())+'\n')
