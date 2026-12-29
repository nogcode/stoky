# Sweeps a chisel nib along hand-placed strokes; the outline is the union.
import math,re,sys
from shapely.geometry import MultiPoint,Polygon
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
G={ # advance, strokes (y up)
'zero':(500,["M 255 662 C 120 655 66 500 66 340 C 66 150 140 42 250 42 C 375 42 434 190 434 360 C 434 545 370 668 235 660"]),
'one':(385,["M 52 452 C 130 510 205 590 250 668 L 243 38"]),
'two':(490,["M 72 512 C 92 618 165 662 242 662 C 345 662 402 590 392 495 C 378 365 205 190 62 50 L 436 58"]),
'three':(480,["M 82 648 L 392 658 L 214 400 C 330 420 416 345 416 238 C 416 112 316 42 208 42 C 140 42 86 70 48 118"]),
'four':(500,["M 236 664 L 58 226 L 446 236","M 334 430 L 326 36"]),
'five':(480,["M 404 658 L 132 650 L 100 372 C 145 415 190 428 238 428 C 352 428 420 350 420 242 C 420 114 320 42 208 42 C 140 42 86 68 46 112"]),
'six':(490,["M 356 664 C 196 590 70 420 66 236 C 63 118 140 42 246 42 C 352 42 428 118 428 218 C 428 320 352 388 254 384 C 170 380 100 326 72 246"]),
'seven':(470,["M 56 612 C 70 640 80 650 104 650 L 428 656 C 320 460 236 250 196 36","M 128 330 L 388 350"]),
'eight':(490,["M 384 566 C 366 634 306 662 244 662 C 152 662 92 612 92 536 C 92 384 426 376 426 202 C 426 100 344 42 244 42 C 140 42 62 100 62 194 C 62 340 330 390 384 566"]),
'nine':(490,["M 418 470 C 392 372 322 316 238 318 C 132 320 62 392 62 490 C 62 592 142 662 240 662 C 356 662 424 588 418 462 C 412 300 396 170 384 36"]),
'comma':(190,["M 112 62 C 108 -10 84 -66 44 -108"]),
'period':(190,["M 86 50 L 98 54"]),
'slash':(360,["M 316 690 L 52 -30"]),
'minus':(420,["M 60 316 L 360 326"]),
'plus':(440,["M 60 316 L 380 326","M 222 476 L 214 166"]),
'Euro':(520,["M 458 578 C 420 634 370 662 312 662 C 190 662 120 520 120 350 C 120 170 190 42 312 42 C 376 42 426 70 464 122","M 34 448 L 372 456","M 34 256 L 336 264"]),
'H':(510,["M 82 662 L 74 38","M 430 668 L 422 40","M 80 346 L 426 358"]),
'o':(440,["M 224 474 C 116 470 62 370 62 258 C 62 124 126 42 218 42 C 322 42 376 140 376 268 C 376 392 316 480 210 472"]),
'y':(430,["M 62 470 C 62 300 96 180 200 180 C 300 180 350 290 366 474","M 370 470 C 364 280 340 40 250 -90 C 204 -150 130 -158 72 -122"]),
'h':(440,["M 92 690 L 78 38","M 82 330 C 130 440 180 474 236 474 C 330 474 366 410 362 320 L 356 38"]),
'S':(490,["M 420 560 C 380 630 320 662 250 662 C 150 662 90 600 90 520 C 90 370 418 370 418 200 C 418 100 340 42 236 42 C 150 42 90 80 54 140"]),
'space':(200,[]),
}
CM={**{ord('0')+i:n for i,n in enumerate('zero one two three four five six seven eight nine'.split())},44:'comma',46:'period',47:'slash',0x2212:'minus',45:'minus',43:'plus',0x20ac:'Euro',72:'H',104:'h',83:'S',111:'o',121:'y',32:'space',160:'space'}
W,T,A=float(sys.argv[1]),float(sys.argv[2]),math.radians(float(sys.argv[3]))
nib=[(x*math.cos(A)-y*math.sin(A),x*math.sin(A)+y*math.cos(A)) for x,y in[(-W/2,-T/2),(W/2,-T/2),(W/2,T/2),(-W/2,T/2)]]
r=9; nib=list(Polygon(nib).buffer(-r).buffer(r,quad_segs=2).exterior.coords)
def pts(d):
    t=re.findall(r'[MLC]|-?\d+',d);i=0;P=[];c=None
    while i<len(t):
        if t[i] in'MLC':c=t[i];i+=1
        if c in'ML':
            q=(float(t[i]),float(t[i+1]));i+=2;P.append(q);c='L'
        else:
            a,b,e=[(float(t[i+k]),float(t[i+k+1])) for k in(0,2,4)];i+=6;p=P[-1]
            for s in range(1,25):
                u=s/24;v=1-u;P.append(tuple(v**3*p[k]+3*v*v*u*a[k]+3*v*u*u*b[k]+u**3*e[k] for k in(0,1)))
    return P
def glyph(st):
    pen=TTGlyphPen(None);H=[]
    for d in st:
        P=pts(d)
        for p,q in zip(P,P[1:]):H.append(MultiPoint([(x+p[0],y+p[1]) for x,y in nib]+[(x+q[0],y+q[1]) for x,y in nib]).convex_hull)
    if H:
        s=affinity.skew(unary_union(H),5,origin=(0,0)).buffer(4).buffer(-4).simplify(1.1)
        for pg in(s.geoms if s.geom_type=='MultiPolygon' else[s]):
            for ring,cw in[(pg.exterior,True)]+[(x,False) for x in pg.interiors]:
                c=[(round(x),round(y)) for x,y in ring.coords[:-1]]
                if ring.is_ccw==cw:c.reverse()
                pen.moveTo(c[0]);[pen.lineTo(q) for q in c[1:]];pen.closePath()
    return pen.glyph()
gl={'.notdef':TTGlyphPen(None).glyph()}
sb=38
for n,(a,s) in G.items():gl[n]=glyph(s)
fb=FontBuilder(1000,isTTF=True);o=list(gl);fb.setupGlyphOrder(o);fb.setupCharacterMap(CM);fb.setupGlyf(gl)
m={'.notdef':(500,0)}
for n,(a,s) in G.items():m[n]=(a+(2*sb-20 if s else 0),0)
g=fb.font['glyf']
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
for n in G:
    if G[n][1]:
        g[n].recalcBounds(g);w=g[n].xMax-g[n].xMin
        adv=w+34; g[n].coordinates.translate((17-g[n].xMin,0));g[n].recalcBounds(g);m[n]=(round(adv),g[n].xMin)
fb.setupHorizontalMetrics(m);fb.setupHorizontalHeader(ascent=760,descent=-160)
fb.setupNameTable({'familyName':'Mercado Cifras','styleName':'Regular','copyright':'Copyright 2026 The Mercado Cifras Authors','licenseDescription':'This Font Software is licensed under the SIL Open Font License, Version 1.1.','licenseInfoURL':'https://openfontlicense.org'})
fb.setupOS2(sTypoAscender=760,sTypoDescender=-160,sTypoLineGap=0,usWinAscent=760,usWinDescent=160,sCapHeight=700);fb.setupPost()
fb.font.flavor='woff2';fb.save(sys.argv[4])
