# One self-contained HTML file: double-click it in Windows, no install.
import subprocess,base64,re,sys
src,out=sys.argv[1],sys.argv[2]
js=subprocess.run(['npx','esbuild',f'{src}/game.js','--bundle','--minify','--format=iife','--target=chrome100','--log-level=error'],capture_output=True,text=True)
if js.returncode:sys.exit(js.stderr)
h=open(f'{src}/index.html').read()
h=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(f'{src}/'+m[1],'rb').read()).decode()+')',h)
import glob,os,json
aud={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(f'{src}/audio/*.mp3'))}
h=h.replace('<script type="module" src="game.js"></script>','<script>window.AUD='+json.dumps(aud)+'</script><script>'+js.stdout.replace('</script','<\\/script')+'</script>')
open(out,'w').write(h);print(round(len(h)/1e6,1),'MB')
