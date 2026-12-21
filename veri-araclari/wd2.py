"""Geniş veri çekimi. python3 wd2.py <çıktı klasörü> <eski wd klasörü>
Satır: [grup, Q, ad, trwiki başlığı, dil sayısı, eş adlar]"""
import json,sys,time,urllib.request,urllib.parse,urllib.error,os,concurrent.futures as cf
OUT,ESKI=sys.argv[1:3]
J={}
def tur(id,q,m=0,ek='',trw=False): # sınıf(lar)a göre
    J[id]=(f'VALUES ?k{{{" ".join("wd:"+x for x in q.split())}}} ?i wdt:P31 ?k. {ek}',m,trw)
def alt(id,q,m=0): J[id]=(f'?i wdt:P279+ wd:{q}.',m,False)
def is_(id,q,m,ek=''): J[id]=(f'VALUES ?k{{{" ".join("wd:"+x for x in q.split())}}} ?i wdt:P106 ?k. {ek}',m,True)
TR='?i wdt:P17 wd:Q43.';VT='?i wdt:P27 wd:Q43.'
# gruplu sorular
J['g_ilce']=('?i wdt:P31 wd:Q1147395; wdt:P131 ?g.',0,False)
J['g_dogum']=('?g wdt:P31 wd:Q48336. ?y wdt:P131? ?g. ?i wdt:P19 ?y; wdt:P27 wd:Q43.',3,True)
J['g_trfilmoyuncu']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q11424; wdt:P161 ?g.',0,False)
J['g_trdizioyuncu']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q5398426; wdt:P161 ?g.',0,False)
J['g_trfilmyon']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q11424; wdt:P57 ?g.',0,False)
J['g_kanal']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q5398426; wdt:P449 ?g.',0,False)
J['g_kita']=('?i wdt:P31 wd:Q3624078; wdt:P30 ?g. FILTER NOT EXISTS{?i wdt:P576 []}',60,False)
J['g_sehir']=('VALUES ?k{wd:Q1549591 wd:Q1637706} ?i wdt:P31 ?k; wdt:P17 ?g.',25,False)
J['g_yabfilmoyuncu']=('?i wdt:P31 wd:Q11424; wikibase:sitelinks ?z. FILTER(?z>35) ?i wdt:P161 ?g.',36,False)
J['g_yabfilmyon']=('?i wdt:P31 wd:Q11424; wikibase:sitelinks ?z. FILTER(?z>18) ?i wdt:P57 ?g.',19,False)
J['g_yazarkitap']=('VALUES ?k{wd:Q7725634 wd:Q47461344 wd:Q8261 wd:Q25379} ?i wdt:P31 ?k; wdt:P50 ?g.',6,False)
J['g_trsarki']=('?g wdt:P27 wd:Q43; wdt:P106 wd:Q177220. ?i wdt:P175 ?g.',0,False)
J['g_futbolulke']=('?i wdt:P106 wd:Q937857; wikibase:sitelinks ?z. FILTER(?z>40) ?i wdt:P27 ?g.',41,True)
def ilk(f,n): return ' '.join('wd:'+x[0] for x in json.load(open(f'{ESKI}/{f}.json'))[:n])
J['g_trkulup']=(f'VALUES ?g{{{ilk("trkulup",14)}}} ?i wdt:P54 ?g; wdt:P106 wd:Q937857.',3,False)
J['g_kulup']=(f'VALUES ?g{{{ilk("kulup",30)}}} ?i wdt:P54 ?g; wdt:P106 wd:Q937857.',28,False)
J['g_onyil_film']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q11424; wdt:P577 ?t. BIND(CONCAT(SUBSTR(STR(YEAR(?t)),1,3),"0") AS ?g)',0,False)
J['g_onyil_dizi']=('?i wdt:P495 wd:Q43; wdt:P31 wd:Q5398426; wdt:P580 ?t. BIND(CONCAT(SUBSTR(STR(YEAR(?t)),1,3),"0") AS ?g)',0,False)
J['g_onyil_yab']=('?i wdt:P31 wd:Q11424; wikibase:sitelinks ?z. FILTER(?z>32) ?i wdt:P577 ?t. BIND(CONCAT(SUBSTR(STR(YEAR(?t)),1,3),"0") AS ?g)',33,False)
J['g_filmtur']=('?i wdt:P31 wd:Q11424; wikibase:sitelinks ?z. FILTER(?z>35) ?i wdt:P136 ?g.',36,False)
# Türkiye
for i,p in dict(trfilm='?i wdt:P495 wd:Q43; wdt:P31 wd:Q11424.',trdizi='?i wdt:P495 wd:Q43; wdt:P31 wd:Q5398426.').items(): J[i]=(p,0,False)
is_('trfutbolcu','Q937857',3,VT);is_('trsarkici','Q177220',1,VT);is_('troyuncu','Q33999 Q10800557 Q10798782',2,VT);is_('tryazar','Q36180 Q49757 Q6625963 Q214917',2,VT)
is_('trbasket','Q3665646',2,VT);is_('trvoley','Q15117302',1,VT);is_('trgures','Q12369333 Q11124885',1,VT);is_('trressam','Q1028181',1,VT);is_('trgazeteci','Q1930187',2,VT);is_('trbilim','Q169470 Q593644 Q170790 Q901 Q864503 Q39631 Q201788',2,VT);is_('trmimar','Q42973',1,VT);is_('tryonetmen','Q2526255',2,VT);is_('trkomedyen','Q245068 Q947873',1,VT);is_('trteknik','Q628099',3,VT)
tur('cami','Q32815',1,TR);tur('kale','Q23413 Q57821',1,TR);tur('muze','Q33506 Q207694 Q3329412',1,TR);tur('havaalani','Q1248784 Q644371',1,TR);tur('stadyum','Q483110 Q1154710',1,TR);tur('millipark','Q46169',0,TR);tur('trada','Q23442',1,TR);tur('gazete','Q11032 Q1110794',1,TR);tur('dergi','Q41298',0,TR);tur('trkanal','Q2001305 Q1616075 Q15265344',0,TR);tur('sirket','Q4830453 Q6881511 Q783794 Q891723',1,TR);tur('trbanka','Q22687 Q837171',0,TR);tur('lise','Q9826 Q3914 Q159334',1,TR);tur('truni','Q3918 Q875538 Q902104 Q23002054 Q62078547',0,TR);tur('trdag','Q8502 Q8072 Q46831 Q169358',1,TR);tur('trgol','Q23397 Q131681',0,TR);tur('trnehir','Q4022',0,TR);tur('antikkent','Q15661340 Q839954 Q148837',2,TR);tur('trkulup','Q476028',1,TR);tur('saray','Q16560',0,TR);tur('trgrup','Q215380',1,'?i wdt:P495 wd:Q43.')
# Dünya, tür
D='''col:Q8514:20|deniz:Q165:25|dunyagol:Q23397:35|selale:Q34038:12|dunyadag:Q8502:35|yanardag:Q8072 Q169358:25|bogaz:Q37901:12|ada:Q23442:40|takimada:Q33837:30|dunyanehir:Q4022:45|kopru:Q12280 Q12570:20|gokdelen:Q11303:15|dunyamuze:Q33506 Q207694:30|cizgiroman:Q188784 Q63998451:15|pokemon:Q3966183:3|anime:Q63952888:12|manga:Q21198342 Q8274:15|oyun:Q7889:12|film:Q11424:42|dizi:Q5398426:22|cizgi:Q29168811 Q202866 Q581714 Q117467246:12|roman:Q7725634 Q8261 Q47461344:22|tiyatro:Q25379 Q116476516:15|opera:Q1344 Q58483083:15|tablo:Q3305213:12|grup:Q215380 Q5741069:22|kulup:Q476028:25|dil:Q34770 Q1288568:35|para:Q8142:8|yazi:Q8192 Q9779:20|kopek:Q39367:5|kedi:Q43577:3|at:Q2442470:3|araba:Q786820 Q10429667 Q17412622:8|arabamodel:Q3231690 Q59773381:12|motosiklet:Q23866334:3|ucak:Q15056993 Q11436:15|telefon:Q19723451 Q22645:8|havayolu:Q46970:12|mineral:Q12089225 Q7946:18|bilesik:Q11173 Q113145171:55|uydu:Q2537 Q1086783:20|yildiz:Q523:25|galaksi:Q318:20|uzayaraci:Q40218 Q26529 Q62832:15|hastalik:Q12136 Q112193867 Q929833:30|ilac:Q12140:25|dans:Q107357104 Q11639:5|muzikturu:Q188451:25|dinsel:Q9174 Q13414953:20|fobi:Q175854:3|birim:Q47574 Q3647172:20|kokteyl:Q134768:4|sirketler:Q4830453 Q6881511 Q783794 Q891723:45|yazilim:Q7397 Q166142 Q9135:35|websitesi:Q35127 Q3220391:30|prog:Q9143 Q28922885 Q899523 Q28920117:14|yunantanri:Q22989102 Q11688446 Q878099 Q22988604:8|misirtanri:Q146083:8|iskandinav:Q16513881:6|mitolojik:Q2239243 Q24336466:12|savas:Q198 Q178561:35|antlasma:Q131569 Q625298:22|imparatorluk:Q48349 Q3024240:35|festival:Q220505 Q868557 Q132241:15|bayram:Q1197685 Q57598:15|satrancacilis:Q103632:4|sporlar:Q31629:18|kart:Q142714:5|masaoyunu:Q131436:12|universite:Q3918 Q875538 Q902104:50|burc:Q8928:1'''
for a in D.split('|'):
    i,q,m=a.split(':');tur(i,q,int(m))
# Dünya, meslek
for i,q,m in [('futbolcu','Q937857',48),('basketbolcu','Q3665646',25),('tenisci','Q10833314',30),('f1','Q10841764',22),('satrancci','Q10873124',25),('boksor','Q11338576',30),('yonetmen','Q2526255',55),('yaboyuncu','Q33999 Q10800557',75),('yabsarkici','Q177220',75),('yabyazar','Q36180 Q6625963',85),('sair','Q49757',75),('ressam','Q1028181',50),('besteci','Q36834',70),('fizikci','Q169470',50),('kimyager','Q593644',45),('matematikci','Q170790',50),('gokbilimci','Q11063',45),('filozof','Q4964182',60),('mucit','Q205375',40),('astronot','Q11631',30),('mimar','Q42973',35),('ekonomist','Q188094',45),('psikolog','Q212980',30),('kasif','Q11900058',35),('teknikdirektor','Q628099',45),('manken','Q4610556',45)]: is_(i,q,m)
J['nobeled']=('?i wdt:P166 wd:Q37922.',0,False);J['nobelfizik']=('?i wdt:P166 wd:Q38104.',0,False);J['nobelbaris']=('?i wdt:P166 wd:Q35637.',0,False)
J['romaimp']=('?i wdt:P39 wd:Q842606.',10,False);J['papa']=('?i wdt:P39 wd:Q19546.',40,False);J['abdbaskan']=('?i wdt:P39 wd:Q11696; wdt:P31 wd:Q5.',50,False);J['ukbasbakan']=('?i wdt:P39 wd:Q14211.',20,False)
J['taxon']=('?i wdt:P1843 ?n. FILTER(LANG(?n)="tr")',0,False)
# alt sınıf ağaçları: gündelik şeyler
for i,q,m in [('a_yemek','Q746549',6),('a_tatli','Q182940',4),('a_corba','Q41415',2),('a_ekmek','Q7802',3),('a_peynir','Q10943',3),('a_meyve','Q3314483',3),('a_sebze','Q11004',3),('a_baharat','Q42527',5),('a_icecek','Q40050',6),('a_giysi','Q11460',6),('a_mobilya','Q14745',5),('a_meslek','Q28640',8),('a_enstruman','Q34379',4),('a_silah','Q728',12),('a_tasit','Q42889',12),('a_alet','Q39546',12),('a_renk','Q1075',6),('a_dans','Q11639',4),('a_ayakkabi','Q22676',2),('a_sapka','Q80151',2),('a_makarna','Q178',3),('a_oyuncak','Q11422',4),('a_kumas','Q28823',4),('a_gemi','Q11446',12),('a_mutfak','Q3773693',4),('a_spor','Q349',12)]: alt(i,q,m)
UA={'User-Agent':'trivia-builder/1.0 (non-commercial research script)','Accept':'application/sparql-results+json'}
def run(k):
    p,m,trw=J[k];f=f'{OUT}/{k}.json'
    if os.path.exists(f): return k,'cached',''
    g='?g' if k.startswith('g_') else '';oy=k.startswith('g_onyil')
    q=f'''SELECT {g} {"(SAMPLE(?gl) AS ?gad)" if g and not oy else ""} ?i (SAMPLE(?l) AS ?ad) (SAMPLE(?t) AS ?tt) (SAMPLE(?s) AS ?sl) (GROUP_CONCAT(DISTINCT ?al;separator="|") AS ?alts) WHERE{{
 hint:Query hint:optimizer "None".
 {{SELECT DISTINCT {g} ?i ?s WHERE{{ {p} ?i wikibase:sitelinks ?s. FILTER(?s>={m}) }}}}
 ?i rdfs:label ?l. FILTER(LANG(?l)="tr")
 {"?g rdfs:label ?gl. FILTER(LANG(?gl)='tr')" if g and not oy else ""}
 {"" if trw else "OPTIONAL{"} ?a schema:about ?i; schema:isPartOf <https://tr.wikipedia.org/>; schema:name ?t. {"" if trw else "}"}
 OPTIONAL{{?i skos:altLabel ?al. FILTER(LANG(?al)="tr")}} }} GROUP BY {g} ?i ORDER BY DESC(?sl) LIMIT 12000'''
    if k=='taxon': q='''SELECT ?i ?ad ?tt ?sl ?alts ?sinif WHERE{ hint:Query hint:optimizer "None". ?i wdt:P1843 ?ad. FILTER(LANG(?ad)="tr") ?i wikibase:sitelinks ?sl. OPTIONAL{?a schema:about ?i; schema:isPartOf <https://tr.wikipedia.org/>; schema:name ?tt} VALUES ?sinif{wd:Q7377 wd:Q5113 wd:Q127282 wd:Q1390 wd:Q756 wd:Q10811 wd:Q10908} ?i wdt:P171* ?sinif. }'''
    err=''
    for a in range(3):
        try:
            b=json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q}).encode(),headers=UA),timeout=62))['results']['bindings']
            v=lambda x,n:x.get(n,{}).get('value','')
            d=[[v(x,'sinif').split('/')[-1] or v(x,'gad') or v(x,'g'),v(x,'i').split('/')[-1],v(x,'ad'),v(x,'tt'),int(v(x,'sl') or 0),v(x,'alts')] for x in b]
            json.dump(d,open(f,'w'),ensure_ascii=False);return k,len(d),', '.join((x[0]+':' if x[0] else '')+x[2] for x in d[:6]+d[-3:])
        except Exception as e:
            err=repr(e);r=getattr(e,'headers',None);time.sleep(int((r and r.get('Retry-After')) or 4))
    return k,'ERR',err
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as ex:
        for x in cf.as_completed([ex.submit(run,k) for k in J]): print(*x.result(),sep=' | ',flush=True)
    print('BITTI')
