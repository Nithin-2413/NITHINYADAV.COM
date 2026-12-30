import re,pathlib,base64,json
d=pathlib.Path('dist')
s=(d/'index.html').read_text()
for notice in pathlib.Path('licenses').glob('*.txt'):s+='\n<!-- '+notice.read_text().replace('--','—')+' -->'
def asset(ext):return next((d/'assets').glob('*.'+ext))
js=asset('js').read_text()
css=asset('css').read_text()
for f in (d/'assets').iterdir():
 if f.suffix in ['.woff2','.webp']:
  js=js.replace('/assets/'+f.name,'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode())
  css=css.replace('/assets/'+f.name,'data:'+('font/woff2' if f.suffix=='.woff2' else 'image/webp')+';base64,'+base64.b64encode(f.read_bytes()).decode())
s=re.sub('<link rel="stylesheet"[^>]+>',lambda m:'<style>'+css+'</style>',s)
s=re.sub('<script type="module"[^>]*></script>',lambda m:'<script type="module">'+js+'</script>',s)
frames={str(f.relative_to(d/'frames').with_suffix('')):'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (d/'frames').rglob('*.webp')}
s=s.replace('</body>','<script>window.__nithinFilm='+json.dumps(frames)+'</script></body>')
pathlib.Path('../Nithin.html').write_text(s)
