"""撮影/出力2 のPNGを docs/img のwebpにする。"""
from PIL import Image
import pathlib
from concurrent.futures import ThreadPoolExecutor as P
W=pathlib.Path(__file__).resolve().parent; I=W/'出力2'; O=W.parent.parent/'docs/img'
def go(a):
    src,dst,box=a; m=Image.open(I/src).convert('RGB'); (m.crop(box) if box else m).save(O/dst,lossless=True,method=6)
J=[]
for l in('ja','en'):
    for s,(w,h) in(('pc',(2880,1360)),('sp',(780,1880))):
        for n in('add','overlay','diff','fixed'): J.append((f'{n}-{l}-{s}.png',f'{n}-{l}-{s}.webp',None))
        # 画像を左へずらすと右端に重なっていない帯が出るため、8px分を切る
        for n in(1,2,3,4): J.append((f'n{n}-{l}-{s}.png',f'n{n}-{l}-{s}.webp',(0,0,w-16,h)))
        J.append((f'fixed-{l}-{s}.png',f'n0-{l}-{s}.webp',(0,0,w-16,h)))
    for t,src in(('light','overlay'),('dark','dark')): J.append((f'{src}-{l}-pc.png',f'panel-{l}-{t}.webp',(2084,64,2836,1178)))
with P(6) as p: list(p.map(go,J))
Image.open(I/'diff-en-pc.png').convert('RGB').crop((288,0,2880,1360)).resize((1200,630),Image.LANCZOS).save(O/'og.png')
print(len(J),'枚', sum(f.stat().st_size for f in O.iterdir())//1024,'KB')
