import json,sys,time,urllib.request,urllib.parse,os,concurrent.futures as cf
OUT=sys.argv[1]
T={ # id: (pattern, min sitelinks)
'il':('?i wdt:P31 wd:Q48336.',0),
'ilce':('?i wdt:P31 wd:Q1147395.',0),
'ulke':('?i wdt:P31 wd:Q3624078. FILTER NOT EXISTS{?i wdt:P576 []}',60),
'baskent':('?c wdt:P31 wd:Q3624078; wdt:P36 ?i. FILTER NOT EXISTS{?c wdt:P576 []}',40),
'trdag':('?i wdt:P31 ?k; wdt:P17 wd:Q43. VALUES ?k{wd:Q8502 wd:Q8072 wd:Q46831 wd:Q169358}',2),
'element':('?i wdt:P31 wd:Q11344; wdt:P1086 ?n. FILTER(?n<119 && ?n>0)',0),
'prog':('?i wdt:P31 ?k. VALUES ?k{wd:Q9143 wd:Q28922885 wd:Q899523 wd:Q28920117}',20),
'trfilm':('?i wdt:P31 wd:Q11424; wdt:P495 wd:Q43.',2),
'trdizi':('?i wdt:P31 wd:Q5398426; wdt:P495 wd:Q43.',2),
'trfutbolcu':('?i wdt:P106 wd:Q937857; wdt:P27 wd:Q43.',12),
'trsarkici':('?i wdt:P106 wd:Q177220; wdt:P27 wd:Q43.',4),
'troyuncu':('?i wdt:P106 ?k; wdt:P27 wd:Q43. VALUES ?k{wd:Q33999 wd:Q10800557 wd:Q10798782}',6),
'tryazar':('?i wdt:P27 wd:Q43; wdt:P106 ?k. FILTER(?k IN(wd:Q36180,wd:Q49757,wd:Q6625963))',7),
'trkulup':('?i wdt:P31 wd:Q476028; wdt:P17 wd:Q43.',5),
'truni':('?i wdt:P17 wd:Q43; wdt:P31 ?k. FILTER(?k IN(wd:Q3918,wd:Q875538,wd:Q902104,wd:Q23002054))',2),
'kulup':('?i wdt:P31 wd:Q476028.',50),
'futbolcu':('?i wdt:P106 wd:Q937857.',75),
'dil':('?i wdt:P31 ?k. VALUES ?k{wd:Q34770 wd:Q1288568}',60),
'para':('?i wdt:P498 []; wdt:P31 wd:Q8142.',15),
'kopek':('?i wdt:P31 wd:Q39367.',15),
'nobeled':('?i wdt:P166 wd:Q37922.',0),
'oscar':('?i wdt:P166 wd:Q102427; wdt:P31 wd:Q11424.',0),
'oyun':('?i wdt:P31 wd:Q7889.',30),
'filozof':('?i wdt:P106 wd:Q4964182.',90),
'fizikci':('?i wdt:P106 wd:Q169470.',75),
'ressam':('?i wdt:P106 wd:Q1028181.',75),
'besteci':('?i wdt:P106 wd:Q36834; wdt:P1303 []. ',90),
'eyalet':('?i wdt:P31 wd:Q35657.',0),
'dinozor':('?i wdt:P31 wd:Q23038290.',25),
'yunantanri':('?i wdt:P31 ?k. VALUES ?k{wd:Q22989102 wd:Q11688446 wd:Q878099}',15),
'araba':('?i wdt:P31 ?k. VALUES ?k{wd:Q786820 wd:Q10429667 wd:Q17412622}',25),
'film':('?i wdt:P31 wd:Q11424.',75),
'dizi':('?i wdt:P31 wd:Q5398426.',45),
'grup':('?i wdt:P31 ?k. VALUES ?k{wd:Q215380 wd:Q5741069}',60),
'roman':('?i wdt:P31 ?k. VALUES ?k{wd:Q7725634 wd:Q8261 wd:Q47461344}',45),
'metropol':('?i wdt:P31 ?k. VALUES ?k{wd:Q1549591 wd:Q200250 wd:Q174844}',110),
'olimpik':('?i wdt:P31 wd:Q31629.',55),
'dunyanehir':('?i wdt:P31 wd:Q4022.',70),
'ada':('?i wdt:P31 wd:Q23442.',70),
'abdbaskan':('?i wdt:P39 wd:Q11696.',50),
'cizgi':('?i wdt:P31 ?k. VALUES ?k{wd:Q29168811 wd:Q202866 wd:Q581714 wd:Q117467246}',30),
'takimyildiz':('?i wdt:P31 wd:Q8928.',0),
'havayolu':('?i wdt:P31 wd:Q46970.',30),
'antikkent':('?i wdt:P31 ?k; wdt:P17 wd:Q43. VALUES ?k{wd:Q15661340 wd:Q839954 wd:Q148837}',5),
'peynir':('?i wdt:P31/wdt:P279? wd:Q10943.',5),
}
def run(k):
    p,m=T[k]
    q=f'''SELECT ?i (SAMPLE(?t) AS ?title) (SAMPLE(?s) AS ?sl) (GROUP_CONCAT(DISTINCT ?al;separator="|") AS ?alts) WHERE{{
 hint:Query hint:optimizer "None".
 {{SELECT DISTINCT ?i ?s WHERE{{ {p} ?i wikibase:sitelinks ?s. FILTER(?s>={m}) }}}}
 ?a schema:about ?i; schema:isPartOf <https://tr.wikipedia.org/>; schema:name ?t.
 OPTIONAL{{?i skos:altLabel ?al. FILTER(lang(?al)="tr")}} }} GROUP BY ?i ORDER BY DESC(?sl) LIMIT 1200'''
    f=f'{OUT}/{k}.json'
    if os.path.exists(f): return k,'cached',''
    for a in range(2):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q}).encode(),headers={'User-Agent':'trivia-builder/1.0 (non-commercial research script)','Accept':'application/sparql-results+json'})
            b=json.load(urllib.request.urlopen(r,timeout=45))['results']['bindings']
            d=[[x['i']['value'].split('/')[-1],x['title']['value'],int(x['sl']['value']),x['alts']['value']] for x in b]
            json.dump(d,open(f,'w'),ensure_ascii=False); return k,len(d),', '.join(x[1] for x in d[:6]+d[-3:])
        except Exception as e:
            err=e; time.sleep(int(getattr(e,'headers',None) and e.headers.get('Retry-After') or 5) if a<1 else 0)
    return k,'ERR',repr(err)
with cf.ThreadPoolExecutor(2) as ex:
    for r in (f.result() for f in cf.as_completed([ex.submit(run,k) for k in T])): print(*r,sep=' | ',flush=True)
