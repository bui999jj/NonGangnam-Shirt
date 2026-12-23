"""지역 분위기 사진 만들기: 원본 3장을 가상 카메라로 돌려 각도가 다른 20장을 img/region/ 에 저장
실행: python3 _build/region-photos.py <파티룸.jpg> <소파룸.jpg> <촛불룸.jpg>"""
import sys, os, math
import numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
OUT = (1000, 625)
SRC = dict(zip('PSC', sys.argv[1:4]))
# 이름: (원본, 바라보는 곳x, y(0~1), 화각 상한(도), 기울기(도), 좌우반전, 밝기, 색온도)
V = {
 '부천셔츠룸':      ('P', .46, .62, 62,  0, 0, 1.08, 0),
 '부천룸싸롱':      ('C', .42, .74, 60, -3, 0, 1.12, 0),
 '인천계양셔츠룸':  ('S', .58, .50, 58,  2, 0, 1.05, 0),
 '인천계양룸싸롱':  ('C', .66, .60, 50,  0, 0, 1.15, 0),
 '신촌셔츠룸':      ('P', .42, .43, 56,  0, 0, 1.10, 0),
 '신촌룸싸롱':      ('S', .30, .45, 60, -2, 0, 1.05, 0),
 '마포공덕셔츠룸':  ('S', .72, .42, 52,  0, 0, 1.05, 0),
 '마포공덕룸싸롱':  ('C', .60, .50, 75,  0, 1, 1.15, .02),
 '강서셔츠룸':      ('P', .78, .56, 48,  2, 0, 1.12, 0),
 '강서룸싸롱':      ('C', .72, .72, 46,  4, 0, 1.12, 0),
 '마곡셔츠룸':      ('S', .48, .42, 44,  0, 0, 1.06, .02),
 '마곡룸싸롱':      ('C', .36, .77, 40,  5, 1, 1.12, 0),
 '신림셔츠룸':      ('P', .24, .60, 48, -3, 0, 1.15, 0),
 '신림룸싸롱':      ('S', .63, .52, 34, -5, 0, 1.03, 0),
 '여의도셔츠룸':    ('S', .50, .60, 80,  0, 0, 1.06, 0),
 '여의도룸싸롱':    ('C', .64, .62, 34, -4, 1, 1.15, -.02),
 '구로셔츠룸':      ('P', .50, .69, 33,  4, 0, 1.08, 0),
 '구로룸싸롱':      ('S', .22, .58, 46,  5, 0, 1.08, 0),
 '일산셔츠룸':      ('P', .50, .36, 75, -2, 0, 1.08, 0),
 '일산룸싸롱':      ('S', .80, .50, 40, -4, 0, 1.08, 0),
}
def rot(yaw, pitch, roll):
    cy, sy, cp, sp, cr, sr = [f(a) for a in (yaw, pitch, roll) for f in (math.cos, math.sin)]
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]) @ np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]) @ np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])
def shoot(im, tx, ty, fov, roll):
    w, h = im.size; f = .62 * max(w, h); ow, oh = OUT
    K = np.array([[f,0,w/2],[0,f,h/2],[0,0,1]])
    def hom(a, x, y):
        fo = ow / 2 / math.tan(math.radians(a) / 2)
        R = rot(math.atan2((x-.5)*w, f), -math.atan2((y-.5)*h, math.hypot(f, (x-.5)*w)), math.radians(roll))
        M = K @ R @ np.array([[1/fo,0,-ow/2/fo],[0,1/fo,-oh/2/fo],[0,0,1]]); return M / M[2,2]
    def ok(M):
        for p in ((0,0),(ow,0),(0,oh),(ow,oh)):
            q = M @ np.array([*p, 1.]);
            if q[2] <= 0: return 0
            if not (1 <= q[0]/q[2] <= w-2 and 1 <= q[1]/q[2] <= h-2): return 0
        return 1
    a, x, y = fov, tx, ty
    while not ok(hom(a, x, y)):            # 화면 밖이 보이면 가운데로 조금 옮기고, 그래도 안 되면 화각을 줄임
        best = next(((x2, y2) for t in np.arange(0, .32, .02) for x2 in {x-t, x, x+t} for y2 in {y-t, y, y+t} if ok(hom(a, x2, y2))), None)
        if best: x, y = best; break
        a -= 1.5
        if a < 20: raise SystemExit('화각 실패')
    M = hom(a, x, y)
    return im.transform(OUT, Image.PERSPECTIVE, tuple((M / M[2,2]).flatten()[:8]), Image.BICUBIC), a
os.makedirs('img/region', exist_ok=True)
for name, (s, x, y, fov, roll, flip, br, warm) in V.items():
    im = ImageOps.exif_transpose(Image.open(SRC[s])).convert('RGB')
    if flip: im, x = ImageOps.mirror(im), 1 - x
    o, a = shoot(im, x, y, fov, roll)
    o = ImageEnhance.Brightness(o).enhance(br)
    if warm: r, g, b = o.split(); o = Image.merge('RGB', (r.point(lambda v: v*(1+warm)), g, b.point(lambda v: v*(1-warm))))
    o = o.filter(ImageFilter.UnsharpMask(1.6, 70, 3))
    p = f'img/region/{name}.jpg'; o.save(p, quality=78, optimize=True, progressive=True)
    print(name, s, f'화각 {a:.0f}', os.path.getsize(p)//1024, 'KB')
