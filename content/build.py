import json,os,shutil,re,html
fam={f['id']:f for f in json.load(open('content/families.json'))}
commons=json.load(open('content/commons_ok.json')) if os.path.exists('content/commons_ok.json') else {}
deck={}
for mid,f in json.load(open('data/notes.json')):
  if mid==1607392340: deck[re.search(r'src="([^"]+)\.jpg',f[4]).group(1)]=dict(brand=f[0],generic=f[1],cls=f[2],ind=f[3])
os.makedirs('public/img',exist_ok=True)
def svg(d,f):
  b=d['brands'].split(',')[0].split('(')[0].strip()[:18]; c=f['color']
  g=html.escape(d['generic'][:34]); b=html.escape(b)
  return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity=".7"/></linearGradient></defs>
<rect width="480" height="320" fill="#f1f5f9"/><polygon points="70,80 380,80 430,50 120,50" fill="{c}" opacity=".55"/><polygon points="380,80 430,50 430,240 380,270" fill="{c}" opacity=".8"/>
<rect x="70" y="80" width="310" height="190" rx="6" fill="#fff" stroke="{c}" stroke-width="3"/><rect x="70" y="80" width="310" height="44" fill="url(#g)"/>
<text x="84" y="110" font-family="Arial,Helvetica" font-size="17" fill="#fff" font-weight="700">{html.escape(f['emoji'])} {html.escape(f['name'][:26])}</text>
<text x="225" y="182" text-anchor="middle" font-family="Georgia,serif" font-size="{34 if len(b)<12 else 26}" font-weight="700" fill="{c}">{b}</text>
<text x="225" y="214" text-anchor="middle" font-family="Arial" font-size="15" fill="#334155">{g}</text>
<rect x="84" y="236" width="80" height="18" rx="9" fill="{c}" opacity=".25"/><circle cx="350" cy="245" r="12" fill="{c}" opacity=".35"/><text x="360" y="300" font-family="Arial" font-size="11" fill="#94a3b8" text-anchor="end">illustration</text></svg>'''
out=[]
for line in open('content/drugs.txt'):
  if line.startswith('#') or not line.strip():continue
  img,gen,br,fid,pr,act,use,note=[x.strip() for x in line.rstrip('\n').split('|')]
  d=dict(id=img.replace('_','-'),generic=gen,brands=br,family=fid,cls=fam[fid]['name'],pron=pr,action=act,uses=use,note=note,deckBrand=deck[img]['brand'],deckClass=deck[img]['cls'])
  if os.path.exists(f'data/media/{img}.jpg'):
    shutil.copy(f'data/media/{img}.jpg',f'public/img/{img}.jpg'); d['img']=f'/img/{img}.jpg'; d['imgSrc']='Anki deck'
  elif img in commons and os.path.exists(f'public/img/{img}.jpg'):
    d['img']=f'/img/{img}.jpg'; d['imgSrc']=commons[img]['src']; d['imgLic']=commons[img]['license']
  else:
    open(f'public/img/{img}.svg','w').write(svg(d,fam[fid])); d['img']=f'/img/{img}.svg'; d['imgSrc']='generated'
  out.append(d)
json.dump(out,open('content/drugs.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(out),Counter(x['imgSrc'] if x['imgSrc'] in('Anki deck','generated') else 'commons' for x in out))
