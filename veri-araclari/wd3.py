"""film/roman kimliklerinden oyuncu, yönetmen, yazar, tür çeker. python3 wd3.py <wd2 klasörü>"""
import json,sys,os,time,urllib.request,urllib.parse,concurrent.futures as cf
D=sys.argv[1]
def al(q):
    for a in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q}).encode(),headers={'User-Agent':'trivia-builder/1.0 (non-commercial research script)','Accept':'application/sparql-results+json'}),timeout=60))['results']['bindings']
        except Exception as e: h=getattr(e,'headers',None);time.sleep(int((h and h.get('Retry-After')) or 4))
    return []
for ad,kay,prop in [('g_yabfilmoyuncu','film','P161'),('g_yabfilmyon','film','P57'),('g_yazarkitap','roman','P50'),('g_yazaroyun','tiyatro','P50'),('g_oyunseri','oyun','P179'),('g_ressamtablo','tablo','P170')]:
    f=f'{D}/{ad}.json'
    if not os.path.exists(f'{D}/{kay}.json') or (os.path.exists(f) and os.path.getsize(f)>9): print(ad,'atlandı');continue
    R={x[1]:x for x in json.load(open(f'{D}/{kay}.json'))};I=list(R);P=[I[i:i+250] for i in range(0,len(I),250)]
    q=lambda b:f'SELECT ?i ?gl WHERE{{VALUES ?i{{{" ".join("wd:"+x for x in b)}}} ?i wdt:{prop} ?g. ?g rdfs:label ?gl. FILTER(LANG(?gl)="tr")}}'
    with cf.ThreadPoolExecutor(2) as ex: B=[b for r in ex.map(lambda b:al(q(b)),P) for b in r]
    O=[[b['gl']['value']]+R[b['i']['value'].split('/')[-1]][1:] for b in B]
    O.sort(key=lambda x:-x[4]);json.dump(O,open(f,'w'),ensure_ascii=False);print(ad,len(O),flush=True)
