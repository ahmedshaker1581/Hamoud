import base64,pathlib,hashlib,json,shutil
r=pathlib.Path('/home/claude/game');s=r/'src'
def f(name,path,rng): return "@font-face{font-family:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(name,base64.b64encode((r/'node_modules/@fontsource'/path).read_bytes()).decode(),rng)
ar='U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF';la='U+0000-00FF,U+2000-206F'
fonts=''.join([f('Lalezar','lalezar/files/lalezar-arabic-400-normal.woff2',ar),f('Lalezar','lalezar/files/lalezar-latin-400-normal.woff2',la),f('Baloo','baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-700-normal.woff2',ar),f('Baloo','baloo-bhaijaan-2/files/baloo-bhaijaan-2-latin-700-normal.woff2',la)])
ph=(r/'node_modules/phaser/dist/phaser-arcade-physics.min.js').read_text();A=sorted((r/'art_final').glob('*.webp'))
js=''.join('<script>\n'+(s/n).read_text()+'</script>\n' for n in ['art.js','anch.js','wear.js','audio.js','levels.js','game.js','ui.js'])
def page(art,head=''): return (s/'page.html').read_text().replace('/*FONTS*/',fonts).replace('<style>',head+'<style>',1).replace('<!--SCRIPTS-->','<script>/* Phaser 3.90.0, MIT License, https://phaser.io */\n'+ph+'</script>\n<script>\nconst ART = '+json.dumps(art)+';\n</script>\n'+js)
o=r/'out';h={p.stem:hashlib.md5(p.read_bytes()).hexdigest()[:8] for p in A}
one=page({p.stem:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in A});(o/'index.html').write_text(one);(o/'hamouda-loly.html').write_text(one)
w=o/'site';shutil.rmtree(w,ignore_errors=True);(w/'art').mkdir(parents=True);[shutil.copy(p,w/'art') for p in A]
site=page({p.stem:f'art/{p.name}?v={h[p.stem]}' for p in A},'<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="حمودة وأصحابه">\n');(w/'index.html').write_text(site)
v=hashlib.md5(site.encode()).hexdigest()[:8]
(w/'manifest.json').write_text(json.dumps(dict(name='مغامرات حمودة وأصحابه',short_name='حمودة وأصحابه',lang='ar',dir='rtl',start_url='./',scope='./',display='fullscreen',display_override=['fullscreen','standalone'],orientation='any',background_color='#1d1233',theme_color='#1d1233',icons=[dict(src=f'icon-{n}.png',sizes=f'{n}x{n}',type='image/png',purpose='any') for n in(192,512)]),ensure_ascii=False))
(w/'sw.js').write_text("const C='hamouda-"+v+"';\nself.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.json','icon-192.png'])).then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('hamouda-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));\nself.addEventListener('message',e=>e.waitUntil(caches.open(C).then(async c=>{for(const u of e.data){try{if(!await c.match(u))await c.add(u)}catch(_){}}})));\nself.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;if(u.pathname.includes('/art/'))e.respondWith(caches.open(C).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));else e.respondWith(fetch(e.request).then(r=>{const q=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,q));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});\n")
from PIL import Image,ImageDraw
im=Image.new('RGB',(512,512),(74,42,120));d=ImageDraw.Draw(im)
for i in range(512,0,-4): t=i/512;d.ellipse([256-i*.62,230-i*.62,256+i*.62,230+i*.62],fill=(int(255-150*t),int(190-130*t),int(80+60*t)))
q=Image.open(r/'art3/hamo0.png').crop((0,0,480,384)).crop(( 130,10,370,260)).resize((500,520),Image.LANCZOS);im.paste(q,(6,20),q)
for n in(180,192,512): im.resize((n,n),Image.LANCZOS).save(w/f'icon-{n}.png')
(w/'.nojekyll').write_text('');print('single',len(one)//1024,'KB  site html',len(site)//1024,'KB')
