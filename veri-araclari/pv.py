# trwiki pageviews (last 60 days), 50 titles/request, one at a time, honours Retry-After
import json,sys,time,glob,os,urllib.request,urllib.parse,urllib.error
W,O=sys.argv[1:3]; pv=json.load(open(O)) if os.path.exists(O) else {}
UA={'User-Agent':'trivia-builder/1.0 (non-commercial research script)'}
end=time.time()+3300
while time.time()<end:
    ts=[]
    O1='il ilce trdizi trsarkici troyuncu trfilm trkulup trfutbolcu tryazar ulke baskent trnehir trgol trdag truni antikkent sadrazam element dizi film futbolcu'.split()
    CAP={'trfilm':600,'troyuncu':600,'trdizi':450}
    fs=sorted(glob.glob(W+'/*.json'),key=lambda f:(O1+[os.path.basename(f)[:-5]]).index(os.path.basename(f)[:-5]))
    for f in fs: ts+=[x[1] for x in json.load(open(f))][:CAP.get(os.path.basename(f)[:-5],9999)]
    todo=[t for t in dict.fromkeys(ts) if t not in pv]
    if not todo:
        if os.path.exists(W+'/DONE'): break
        time.sleep(5); continue
    b=todo[:50]; acc={t:0 for t in b}; cont={}
    try:
        while True:
            q=dict(action='query',prop='pageviews',pvipdays=60,titles='|'.join(b),format='json',formatversion=2,maxlag=5,**cont)
            r=json.load(urllib.request.urlopen(urllib.request.Request('https://tr.wikipedia.org/w/api.php',data=urllib.parse.urlencode(q).encode(),headers=UA),timeout=30))
            if 'error' in r: raise RuntimeError(r['error'].get('code'))
            for p in r['query']['pages']:
                if p.get('pageviews'): acc[p['title']]=sum(v or 0 for v in p['pageviews'].values())
            if 'continue' not in r: break
            cont=r['continue']; time.sleep(1)
        pv.update(acc); json.dump(pv,open(O,'w'),ensure_ascii=False); print(len(pv),len(todo)-50,flush=True); time.sleep(1)
    except urllib.error.HTTPError as e:
        w=int(e.headers.get('Retry-After') or 30)+2; print('http',e.code,'wait',w,flush=True); time.sleep(w)
    except Exception as e: print(repr(e),flush=True); time.sleep(10)
