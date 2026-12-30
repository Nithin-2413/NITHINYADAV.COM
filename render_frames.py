from playwright.sync_api import sync_playwright
import base64,pathlib,time
with sync_playwright() as a:
 b=a.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for layout,w,h in [('wide',864,540),('tall',396,820)]:
  p=b.new_page(viewport=dict(width=w,height=h))
  p.on('pageerror',lambda e:print(e))
  p.goto('http://localhost:5122')
  p.wait_for_function('window.renderStill!==undefined')
  folder=pathlib.Path('public/frames')/layout
  folder.mkdir(exist_ok=True,parents=True)
  for i in list(range(0,121,20))+[122,123,124,125]+[i for i in range(121) if i%20]:
   url=p.evaluate(f"renderStill({i/20 if i<121 else i-120},{'true' if i>120 else 'false'})")
   (folder/f'{i}.webp').write_bytes(base64.b64decode(url.split(',')[1]))
   if i%20==0:print(layout,i)
  p.close()
