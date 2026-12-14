import json,urllib.request,urllib.parse,os,re,time
H={'User-Agent':'PharmLearnApp/1.0 (educational; omid)'}
def get(u):
  return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=20))
have=set(os.path.splitext(f)[0] for f in os.listdir('data/media'))
out={}
for line in open('content/drugs.txt'):
  if line.startswith('#'):continue
  img,gen=line.split('|')[:2]
  if img in have: continue
  key=re.split(r'[ /(]',gen)[0].lower()
  if key in('insulin','acetylsalicylic','conjugated','desiccated','calcium','folic','ferrous','potassium','docusate','testosterone'): key=gen.split(' ')[0].lower() if key!='insulin' else gen.split()[1].lower()
  for q in [key+' tablets',key+' capsule',key]:
    try:
      r=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=10,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=480)))
    except Exception as e: print('err',e); time.sleep(2); continue
    pages=sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index'])
    pages=[p for p in pages if key in p['title'].lower() and not re.search(r'structure|formula|skeletal|3d|ball|molecule|synthesis|chemical|crystal|spectrum|chart|graph|map',p['title'].lower())]
    if pages:
      p=pages[0];ii=p['imageinfo'][0];md=ii.get('extmetadata',{})
      lic=md.get('LicenseShortName',{}).get('value','')
      try:
        data=urllib.request.urlopen(urllib.request.Request(ii['thumburl'],headers=H),timeout=30).read()
        open(f'public/img/{img}.jpg','wb').write(data)
        out[img]=dict(src=ii['descriptionurl'],license=lic,title=p['title'])
        print(img,p['title'],lic)
      except Exception as e: print('dl err',e)
      break
  time.sleep(0.3)
json.dump(out,open('content/commons.json','w'),indent=1)
