import re,pathlib,base64
d=pathlib.Path('dist')
s=(d/'index.html').read_text()
for notice in pathlib.Path('licenses').glob('*.txt'):s+='\n<!-- '+notice.read_text().replace('--','—')+' -->'
def asset(ext):return next((d/'assets').glob('*.'+ext))
css=asset('css').read_text()
for f in (d/'assets').iterdir():
 if f.suffix in ['.woff2','.webp']:
  css=css.replace('/assets/'+f.name,'data:'+('font/woff2' if f.suffix=='.woff2' else 'image/webp')+';base64,'+base64.b64encode(f.read_bytes()).decode())
s=re.sub('<link rel="stylesheet"[^>]+>',lambda m:'<style>'+css+'</style>',s)
s=re.sub('<script type="module"[^>]*></script>',lambda m:'<script type="module">'+asset('js').read_text()+'</script>',s)
pathlib.Path('../Nithin.html').write_text(s)
