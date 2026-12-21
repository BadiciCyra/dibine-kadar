"""veri.js üretir. python3 derle.py <ham-klasör> <elle klasörü> <çıktı veri.js>
Kayıt: [id, kategori, soru, cevaplar, kolay, aile, çekirdek sayısı]; cevap: "ad|eş ad|eş ad"
Kelime kuralları: [id, soru, tür, değer, kolay, aile]"""
import json,re,sys,os,collections,statistics
HAM,ELLE,CIK=sys.argv[1:4]
T=str.maketrans('çğıöşüâîûéèêëáàäãåóòôõíìïúùñćčšžřýłőűāēīōū','cgiosuaiueeeeaaaaaooooiiiuunccszrylouaeiou')
sade=lambda s:re.sub('[^a-z0-9]','',s.replace('İ','i').replace('I','ı').lower().translate(T))
yukle=lambda k:json.load(open(f'{HAM}/wd2/{k}.json')) if os.path.exists(f'{HAM}/wd2/{k}.json') else []
eski=lambda k:[['']+[x[0],re.sub(r'\s*\([^)]*\)$','',x[1]),x[1],x[2],x[3]] for x in json.load(open(f'{HAM}/wd/{k}.json'))] if os.path.exists(f'{HAM}/wd/{k}.json') else []
pv=json.load(open(HAM+'/pv.json'))
# okunma sayısı bilinmeyenler için dil sayısından kaba tahmin
kova=collections.defaultdict(list)
SL={}
for f in os.listdir(HAM+'/wd2'):
    if f.endswith('.json'):
        for x in json.load(open(f'{HAM}/wd2/{f}')):
            if x[3]: SL[x[3]]=x[4]
for t,n in pv.items():
    if t in SL: kova[min(SL[t]//4,25)].append(n)
tah={k:statistics.median(v)*.6 for k,v in kova.items()}
def un(x): # popülerlik
    if x[3] in pv: return pv[x[3]]+1
    k=min(x[4]//4,25);t=next((tah[j] for j in range(k,-1,-1) if j in tah),5)
    return t if x[3] else t*.08
temiz=lambda s:re.sub(r'\s*\([^)]*\)$','',s).replace('|',' ').strip()
SONEK=r'\s+(Camii|Cami|Camisi|Kalesi|Hisarı|Gölü|Barajı|Baraj Gölü|Çölü|Dağı|Dağları|Tepesi|Nehri|Irmağı|Çayı|Deresi|Şelalesi|Yanardağı|Köprüsü|Müzesi|Adası|Adaları|Takımadaları|Sarayı|Denizi|Boğazı|Stadyumu|Stadı|Uluslararası Havalimanı|Havalimanı|Havaalanı|Üniversitesi|Lisesi|Bankası|Gazetesi|Dergisi|Muharebesi|Savaşı|Antlaşması|Köpeği|Kedisi|Atı|Peyniri|Çorbası|Kebabı|Pilavı|dili|FK|SK|FC|CF|AC|SC|A\.?Ş\.?|Spor Kulübü|Motor Company|Airlines|Hava Yolları|Museum|Group|Holding|filmi|hastalığı)$'
EKES={'Amerika Birleşik Devletleri':'ABD|Amerika','Birleşik Krallık':'İngiltere|Büyük Britanya','Hollanda Krallığı':'Hollanda','Danimarka Krallığı':'Danimarka','Çin Halk Cumhuriyeti':'Çin','Birleşik Arap Emirlikleri':'BAE','İrlanda Cumhuriyeti':'İrlanda','Kuzey Makedonya':'Makedonya','Ford Motor Company':'Ford','Volkswagen':'VW|Vosvos','Grand Theft Auto V':'GTA 5|GTA V','Grand Theft Auto: San Andreas':'GTA San Andreas|San Andreas','Grand Theft Auto VI':'GTA 6','Grand Theft Auto IV':'GTA 4','Grand Theft Auto: Vice City':'GTA Vice City|Vice City','Orta Doğu Teknik Üniversitesi':'ODTÜ','İstanbul Teknik Üniversitesi':'İTÜ','Yıldız Teknik Üniversitesi':'YTÜ','Türk Hava Yolları':'THY','Bayern Münih':'Bayern','Atlético Madrid':'Atletico','Mustafa Kemal Atatürk':'Atatürk|Mustafa Kemal','Mevlânâ Celâleddîn-i Rûmî':'Mevlana'}
SIYASI='Fethullah Gülen|Abdullah Öcalan|Adnan Oktar'.split('|')
def liste(rows,kisi=False,at=(),tavan=9999):
    e={}
    for x in rows:
        a=temiz(x[2]);s=sade(a)
        if len(s)<2 or len(a)>60 or a in at or a in SIYASI or re.search(r'liste(si|leri)$|^Q\d+$|\btarihi$|^(Vikipedi|Yemek|Şablon|Kategori):|futbol takımı$',a) or re.search('[\u0400-\u9fff]',a): continue
        u=un(x)
        if s not in e or u>e[s][0]: e[s]=[u,a,x[3],x[5]]
    C=[]
    for s,(u,a,t,alt) in sorted(e.items(),key=lambda z:-z[1][0])[:tavan]:
        es=[];g={s}
        k=re.sub(r'^(FC|AC|A\.C\.|AS|SS|SSC|RC|CD|CF|SK|VfB|VfL|FK|RCD|SL)\s+(?=\w{4})','',a);aday=[EKES.get(a,'')]+([k] if k!=a else [])
        p=a.split()
        if kisi and len(p)>1: aday.append(p[-1] if len(sade(p[-1]))>3 else '');aday+=[' '.join(p[-2:])] if len(p)>2 else []
        kis=re.sub(SONEK,'',a)
        if kis!=a: aday.append(kis)
        if ':' in a: aday.append(a.split(':')[0])
        for z in '|'.join(aday+[temiz(t),alt]).split('|'):
            z=temiz(z);y=sade(z)
            if len(y)>1 and (len(y)>2 or z in EKES.get(a,'')) and y not in g and len(z)<45 and len(es)<5: es.append(z);g.add(y)
        C.append('|'.join([a]+es))
    return C
K=[];kimlik=set()
def ekle(id,kat,soru,C,kolay=0,aile=None,cek=None,enaz=12):
    if len(C)<enaz or id in kimlik: return False
    kimlik.add(id);K.append([id,kat,soru,C,int(kolay),aile or 'tek',cek or len(C)]);return True
# ---------- elle yazılan konular + geniş kabul ----------
def oku(f):
    L=[l.strip() for l in open(f'{ELLE}/{f}') if l.strip() and l[0]!='#'];return list(zip(L[::2],L[1::2]))
BUDA=set('höşmerim köftesi|kahve çekirdeği suyu|bubi|sarıkız örümceği|akrebin kıskacında|sağır eşek|horozdan kaçmak|cins kedi ölüsünü göstermez|canavarotu|ininde aslan|yılan hikayesi|kedinin boynuna ciğer asılmaz|unlu bit|maymuncuk|antenli mercan|animatör otel|fırat türküsü değil|kelepçe bileklik|çay kaşığı mama'.split('|'))
OZEL='osmanlipadisah osmanlisadrazam savas turkdevlet takimyildiz trnehir trgol osmanlisultan padisahhanim tarkarakter mizah gazoz zincir masal cizgifilm'.split()
buyuk=lambda s:{'i':'İ','ı':'I'}.get(s[0],s[0].upper())+s[1:]
def ozel(s): return re.sub(r'^(I{1,3}|IV|V|VI) ',r'\1. ',' '.join(x.upper() if re.fullmatch('i{1,3}|iv|v|vi',x) else buyuk(x) for x in s.split()))
EK=dict((a[1:],b) for a,b in oku('elle2.txt'))
GENIS={'tatli':['a_tatli'],'corba':['a_corba'],'meyve':['a_meyve'],'sebze':['a_sebze'],'baharat':['a_baharat'],'icecek':['a_icecek','kokteyl'],'giysi':['a_giysi','a_ayakkabi','a_sapka'],'ev':['a_mobilya'],'mutfakesya':['a_mutfak'],'enstruman':['a_enstruman'],'renk':['a_renk'],'spor':['sporlar'],'tasit':['a_gemi'],'alet':['a_alet'],'trnehir':['trnehir'],'trgol':['trgol'],'savas':['savas'],'hastaliksoz':['hastalik'],'madde':['mineral'],'halkoyunu':[],'hayvan':['T:Q7377'],'kus':['T:Q5113'],'balik':['T:Q127282'],'bocek':['T:Q1390'],'agac':[],'cicek':[],'cizgifilm':['cizgi'],'takimyildiz':['takim'],'gazoz':[],'masal':[],'il':[],'turku':[]}
tax=yukle('taxon')
KOLAY='il enstruman meyve sebze yemek tatli corba icecek kahvalti mutfakesya ev meslek renk giysi hayvan organ spor sokakoyunu akraba okul agac cicek kus balik bocek atasozu deyimorgan baharat okulcanta buzdolabi banyo market tasit alet dugun bayramgel masal tarkarakter cizgifilm gazoz zincir nezaket sosyaluyg gokyuzu hastaliksoz yansima'.split()
for a,b in oku('elle.txt')+oku('elle3.txt'):
    i,kat,soru=a.split(';');yaz=ozel if i in OZEL else buyuk
    def coz(b):
        for c in b.split(','):
            es=[x.strip() for x in c.split('=') if x.strip()]
            if es and es[0] not in BUDA: yield es
    A=list(coz(b));B=list(coz(EK.get(i,'')))
    sirali=sorted([(n/max(1,len(A)),0,x) for n,x in enumerate(A)]+[(.3+.7*n/max(1,len(B)),1,x) for n,x in enumerate(B)],key=lambda z:z[:2])
    C=[];g=set()
    for _,_,es in sirali:
        y=[e for e in es if sade(e) not in g]
        if sade(es[0]) in g: continue
        g|={sade(e) for e in y};C.append('|'.join([yaz(y[0])]+y[1:]))
    cek=len(C)
    for w in GENIS.get(i,[]):
        rows=[x for x in tax if x[0]==w[2:]] if w[:2]=='T:' else yukle(w)
        for c in liste(rows,tavan=2500):
            if sade(c.split('|')[0]) not in g: g.add(sade(c.split('|')[0]));C.append(buyuk(c))
    ekle(i,kat,soru,C,i in KOLAY,None,cek)
# ---------- Wikidata listeleri ----------
G,TA,B,ST,M,SP,E,KU,D,MU='Coğrafya','Tarih','Bilim','Sinema ve TV','Müzik','Spor','Edebiyat ve sanat','Kültür','Doğa','Mutfak'
W=f'''ilce|{G}|Türkiye'den bir ilçe|1|0
ulke|{G}|Bir ülke|1|0
baskent|{G}|Bir başkent|1|0
trdag|{G}|Türkiye'de bir dağ, sıradağ veya yanardağ|0|0
trada|{G}|Türkiye'nin bir adası|0|0
col|{G}|Dünyadan bir çöl|0|0
deniz|{G}|Bir deniz, körfez veya okyanus|1|0
dunyagol|{G}|Dünyadan büyük bir göl|0|0
selale|{G}|Bir şelale|0|0
dunyadag|{G}|Dünyadan ünlü bir dağ|0|0
yanardag|{G}|Bir yanardağ|0|0
bogaz|{G}|Bir boğaz|0|0
ada|{G}|Dünyadan bir ada|0|0
takimada|{G}|Bir takımada|0|0
dunyanehir|{G}|Dünyadan bir nehir|0|0
eyalet|{G}|ABD'nin bir eyaleti|0|0
metropol|{G}|Dünyadan büyük bir şehir|1|0
gokdelen|{G}|Bir gökdelen|0|0
kopru|{G}|Ünlü bir köprü|0|0
havaalani|{G}|Türkiye'de bir havalimanı|0|0
cami|{KU}|Türkiye'de bir cami|1|0
kale|{TA}|Türkiye'de bir kale veya hisar|0|0
muze|{KU}|Türkiye'de bir müze|0|0
saray|{TA}|Türkiye'de bir saray veya tarihî yapı|0|0
antikkent|{TA}|Türkiye'de bir antik kent veya arkeolojik alan|0|0
truni|{KU}|Türkiye'den bir üniversite|1|0
universite|{KU}|Dünyadan ünlü bir üniversite|0|0
lise|{KU}|Türkiye'de bir lise|0|0
sirket|{KU}|Bir Türk şirketi|1|0
sirketler|{KU}|Dünyaca ünlü bir şirket|1|0
trbanka|{KU}|Türkiye'de bir banka|1|0
trkanal|{ST}|Türkiye'de yayın yapan bir televizyon kanalı|1|0
gazete|{KU}|Türkiye'de çıkan veya çıkmış bir gazete|0|0
dergi|{KU}|Türkiye'de çıkan veya çıkmış bir dergi|0|0
dunyamuze|{KU}|Dünyadan ünlü bir müze|0|0
dil|{KU}|Dünyada konuşulan bir dil|1|0
yazi|{KU}|Bir alfabe veya yazı sistemi|0|0
para|{KU}|Bir para birimi|0|0
dinsel|{KU}|Bir din, mezhep veya inanış|0|0
bayram|{KU}|Dünyadan bir bayram veya özel gün|0|0
festival|{KU}|Bir festival|0|0
yunantanri|{KU}|Yunan mitolojisinden bir tanrı veya karakter|0|0
misirtanri|{KU}|Bir Mısır tanrısı|0|0
iskandinav|{KU}|İskandinav mitolojisinden biri|0|0
mitolojik|{KU}|Bir mitolojik veya efsanevi yaratık|0|0
araba|{KU}|Bir otomobil markası|1|0
arabamodel|{KU}|Bir otomobil modeli|1|0
motosiklet|{KU}|Bir motosiklet modeli|0|0
ucak|{KU}|Bir uçak modeli|0|0
telefon|{KU}|Bir cep telefonu modeli|1|0
havayolu|{KU}|Bir havayolu şirketi|0|0
oyun|{KU}|Bir video oyunu|1|0
masaoyunu|{KU}|Bir masa oyunu|0|0
kart|{KU}|Bir iskambil oyunu|0|0
yazilim|{B}|Bir bilgisayar programı veya işletim sistemi|0|0
websitesi|{B}|Bir internet sitesi|1|0
prog|{B}|Bir programlama dili|0|0
element|{B}|Bir kimyasal element|1|0
bilesik|{B}|Bir kimyasal bileşik|0|0
uydu|{B}|Bir gezegen uydusu|0|0
yildiz|{B}|Adı olan bir yıldız|0|0
uzayaraci|{B}|Bir uzay aracı veya uzay görevi|0|0
dinozor|{B}|Fosillerden bilinen, tarih öncesi bir canlı|0|0
ilac|{B}|Bir ilaç veya etken madde|0|0
fobi|{B}|Bir fobi|0|0
antlasma|{TA}|Tarihten bir antlaşma|0|0
imparatorluk|{TA}|Tarihten bir devlet veya imparatorluk|0|0
romaimp|{TA}|Bir Roma imparatoru|0|1
papa|{TA}|Bir papa|0|0
abdbaskan|{TA}|Bir ABD başkanı|0|1
ukbasbakan|{TA}|Bir Birleşik Krallık başbakanı|0|1
kasif|{TA}|Ünlü bir kâşif|0|1
trfilm|{ST}|Bir Türk filmi|1|0
trdizi|{ST}|Bir Türk dizisi|1|0
troyuncu|{ST}|Türk bir oyuncu|1|1
tryonetmen|{ST}|Türk bir yönetmen|0|1
trkomedyen|{ST}|Türk bir komedyen veya sunucu|1|1
film|{ST}|Dünyaca ünlü bir film|1|0
dizi|{ST}|Yabancı veya yerli ünlü bir dizi|1|0
oscar|{ST}|En İyi Film Oscar'ı kazanmış bir film|0|0
cizgi|{ST}|Bir animasyon filmi veya dizisi|1|0
anime|{ST}|Bir anime|0|0
manga|{ST}|Bir manga|0|0
yonetmen|{ST}|Dünyaca ünlü bir yönetmen|0|1
yaboyuncu|{ST}|Dünyaca ünlü bir oyuncu|1|1
trsarkici|{M}|Türk bir şarkıcı|1|1
trgrup|{M}|Bir Türk müzik grubu|1|0
grup|{M}|Dünyaca ünlü bir müzik grubu|1|0
yabsarkici|{M}|Dünyaca ünlü bir şarkıcı|1|1
besteci|{M}|Ünlü bir besteci|0|1
muzikturu|{M}|Bir müzik türü|1|0
dans|{M}|Bir dans türü|0|0
opera|{M}|Bir opera|0|0
trfutbolcu|{SP}|Türk bir futbolcu|1|1
futbolcu|{SP}|Dünyaca ünlü bir futbolcu|1|1
trkulup|{SP}|Türkiye'den bir futbol kulübü|1|0
kulup|{SP}|Dünyadan bir futbol kulübü|1|0
trbasket|{SP}|Türk bir basketbolcu|0|1
basketbolcu|{SP}|Ünlü bir basketbolcu|0|1
trvoley|{SP}|Türk bir voleybolcu|0|1
trgures|{SP}|Türk bir güreşçi|0|1
tenisci|{SP}|Ünlü bir tenisçi|0|1
f1|{SP}|Bir Formula 1 pilotu|0|1
satrancci|{SP}|Ünlü bir satranç oyuncusu|0|1
boksor|{SP}|Ünlü bir boksör|0|1
stadyum|{SP}|Türkiye'de bir stadyum veya spor salonu|0|0
teknikdirektor|{SP}|Dünyaca ünlü bir teknik direktör|0|1
trteknik|{SP}|Türk bir teknik direktör|0|1
satrancacilis|{SP}|Bir satranç açılışı|0|0
tryazar|{E}|Türk bir yazar veya şair|1|1
yabyazar|{E}|Dünyaca ünlü bir yazar|1|1
sair|{E}|Dünyaca ünlü bir şair|0|1
nobeled|{E}|Nobel Edebiyat Ödülü almış biri|0|1
roman|{E}|Dünyaca ünlü bir kitap|1|0
tiyatro|{E}|Bir tiyatro oyunu|0|0
tablo|{E}|Ünlü bir tablo|0|0
ressam|{E}|Ünlü bir ressam|0|1
trressam|{E}|Türk bir ressam|0|1
filozof|{E}|Ünlü bir filozof|0|1
mimar|{E}|Ünlü bir mimar|0|1
trmimar|{E}|Türk bir mimar|0|1
trgazeteci|{KU}|Türk bir gazeteci|0|1
trbilim|{B}|Türk bir bilim insanı|0|1
nobelfizik|{B}|Nobel Fizik Ödülü almış biri|0|1
nobelbaris|{TA}|Nobel Barış Ödülü almış biri veya kurum|0|1
fizikci|{B}|Ünlü bir fizikçi|0|1
kimyager|{B}|Ünlü bir kimyager|0|1
matematikci|{B}|Ünlü bir matematikçi|0|1
gokbilimci|{B}|Ünlü bir gökbilimci|0|1
mucit|{B}|Ünlü bir mucit|0|1
astronot|{B}|Bir astronot veya kozmonot|0|1
ekonomist|{B}|Ünlü bir ekonomist|0|1
psikolog|{B}|Ünlü bir psikolog|0|1
kopek|{D}|Bir köpek ırkı|1|0
kedi|{D}|Bir kedi ırkı|0|0
at|{D}|Bir at ırkı|0|0
T:Q10811|{D}|Bir sürüngen|0|0
a_ekmek|{MU}|Bir ekmek çeşidi|0|0
a_peynir|{MU}|Bir peynir çeşidi|0|0
a_makarna|{MU}|Bir makarna çeşidi|0|0
kokteyl|{MU}|Bir kokteyl|0|0
a_silah|{KU}|Bir silah türü|0|0'''
AT={'futbolcu':['Albert Camus','Niels Bohr'],'ressam':['George W. Bush','Adolf Hitler','Freddie Mercury','Anthony Quinn'],'trbilim':['Cüneyt Arkın','Kenan İmirzalıoğlu'],'baskent':['Doğu Kudüs'],'trdag':['Ermeni Yaylası'],'astronot':['Wonder Woman'],'trkomedyen':[],'besteci':['Friedrich Nietzsche','Clint Eastwood'],'trdizi':['Disney Channel (Türkiye)']}
rapor=[]
for l in W.split('\n'):
    k,kat,s,kol,kisi=l.split('|')
    rows=[x for x in tax if x[0]==k[2:]] if k[:2]=='T:' else yukle(k)+(eski(k) if k not in('dinozor','abdbaskan') or not yukle(k) else [])
    C=liste(rows,kisi=='1',AT.get(k,()))
    if not ekle(k.replace('T:','t'),kat,s+' söyle',C,int(kol)): rapor.append(f'{k}:{len(C)}')
# ---------- soru aileleri ----------
def grupla(k):
    g=collections.defaultdict(list)
    for x in yukle(k): g[x[0]].append(x)
    return g
def aile(k,kat,soru,enaz,ilk,kolay,kisi=False,sira=None,ad=lambda g:g,tavan=9999):
    g=grupla(k);L=[(q,r) for q,r in g.items() if not re.fullmatch(r'Q\d+',q) and not re.search('[\u0400-\u9fff]',q)]
    L.sort(key=lambda z:-(sira(z[0],z[1]) if sira else len(z[1])));n=0
    for q,r in L:
        C=liste(r,kisi,tavan=tavan)
        if len(C)<enaz: continue
        if ekle(f'{k[2:]}-{sade(q)}',kat,soru.format(ad(q)),C,n<kolay,k[2:],enaz=enaz): n+=1
        if n>=ilk: break
    rapor.append(f'{k}={n}')
unlu={}
for f in 'troyuncu tryonetmen trsarkici yaboyuncu yonetmen yabyazar tryazar yabsarkici ressam sair'.split():
    for x in yukle(f): unlu[temiz(x[2])]=max(unlu.get(temiz(x[2]),0),un(x))
taninan=lambda q,r:unlu.get(q,0)*min(3,len(r)/8)
top=lambda q,r:sum(sorted((un(x) for x in r),reverse=True)[:15])
aile('g_ilce',G,'Bir ilçe söyle: {}',6,81,30)
aile('g_sehir',G,'Bu ülkeden bir şehir söyle: {}',9,60,15,sira=top)
aile('g_kita',G,'Bu kıtadan bir ülke söyle: {}',10,7,5)
aile('g_dogum',KU,'Bu ilde doğmuş ünlü birini söyle: {}',18,81,8,True)
aile('g_trfilmoyuncu',ST,'Bir {} filmi söyle',9,140,40,sira=taninan)
aile('g_trdizioyuncu',ST,'{} hangi dizide oynadı? Birini söyle',6,40,10,sira=taninan)
aile('g_trfilmyon',ST,'Yönetmeni {} olan bir film söyle',9,45,3,sira=taninan)
aile('g_yabfilmoyuncu',ST,'{} oynadığı bir film: birini söyle',8,120,30,sira=taninan)
aile('g_yabfilmyon',ST,'Yönetmeni {} olan bir film söyle',7,45,6,sira=taninan)
aile('g_kanal',ST,'{} ekranlarında yayımlanmış bir dizi söyle',10,14,6)
aile('g_filmtur',ST,'Bu türden dünyaca ünlü bir film söyle: {}',25,30,6)
yil=lambda q:q+"'"+{'0':'lu' }.get('','')+{'1920':'li','1930':'lu','1940':'lı','1950':'li','1960':'lı','1970':'li','1980':'li','1990':'lı','2000':'li','2010':'lu','2020':'li'}.get(q,'li')
aile('g_onyil_film',ST,'{} yıllarda çıkmış bir Türk filmi söyle',12,12,3,ad=yil,sira=top)
aile('g_onyil_dizi',ST,'{} yıllarda başlamış bir Türk dizisi söyle',12,8,3,ad=yil,sira=top)
aile('g_onyil_yab',ST,'{} yıllarda çıkmış dünyaca ünlü bir film söyle',12,12,3,ad=yil,sira=top)
aile('g_yazarkitap',E,'Bir {} kitabı söyle',6,45,6,sira=taninan)
aile('g_yazaroyun',E,'Bir {} oyunu söyle (tiyatro)',7,8,1,sira=taninan)
aile('g_ressamtablo',E,'Bir {} tablosu söyle',7,15,2)
aile('g_oyunseri',KU,'Bu serinin bir oyununu söyle: {}',6,20,5)
aile('g_trsarki',M,'Bir {} şarkısı veya albümü söyle',7,70,20,sira=taninan)
aile('g_futbolulke',SP,'Bu ülkeden ünlü bir futbolcu söyle: {}',15,45,8,True,sira=top)
kul=lambda q:re.sub(r'\s+(FK|SK|FC|CF|AC|Futbol Kulübü)$','',re.sub(r'^(FC|AC|A\.C\.|AS|SSC|RC)\s+','',temiz(q)))
aile('g_trkulup',SP,'{} forması giymiş bir futbolcu söyle',20,14,6,True,ad=kul)
aile('g_kulup',SP,'{} forması giymiş bir futbolcu söyle',20,30,8,True,ad=kul)
for k in K:
    if k[5]=='yabfilmoyuncu': k[2]=k[2].replace(' oynadığı bir film: birini söyle',' hangi filmde oynadı? Birini söyle')
# ---------- kelimeler ----------
oku2=lambda f:{l.strip() for l in open(f,encoding='utf8')}
ok=re.compile('[abcçdefgğhıijklmnoöprsştuüvyzâîû]{2,}').fullmatch
KABA=re.compile('^(am|amcık|orospu|piç|göt|yarak|yarrak|sik|siki|sikmek|sikiş|sikişmek|sikilmek|sikici|siktir|taşak|taşaklı|ibne|kahpe|fahişe|kaltak|zenci|puşt|pezevenk|kavat|bok|sıçmak|gavat|dürzü|kancık|osuruk|götlek|götveren|sokuk|fahişelik|orospuluk|piçlik|ibnelik|pezevenklik|puştluk|kahpelik|amına|dangalak|gavur|çingene|kıpti|amcıklı|döl|dildo)$')
w={x for x in oku2(HAM+'/repo_CanNuhlar/turkce_kelime_listesi.txt')|oku2(HAM+'/repo_mertemin/words.txt') if ok(x) and not KABA.match(x)}
fr={}
for l in open(HAM+'/freq.txt',encoding='utf8'):
    a,_,n=l.rpartition(' ');fr[a]=int(n)
w=sorted(w,key=lambda x:(-fr.get(x,0),len(x),x))
R=[];up=lambda s:s.replace('i','İ').replace('ı','I').upper()
bil=[x for x in w if fr.get(x,0)>30] # soru ancak yeterince bilinen kelimesi varsa sorulur
def kural(tur,deg,soru,ai,n,enaz):
    if n>=enaz: R.append([f'k-{tur}-{deg}',soru,tur,deg,int(n>=250),ai])
c=collections.Counter
for d,n in sorted(c(x[:2] for x in bil).items()): kural('bas',d,f'{up(d)} ile başlayan bir kelime söyle','k-bas',n,25)
for d,n in sorted(c(x[:3] for x in bil if len(x)>3).items()): kural('bas',d,f'{up(d)} ile başlayan bir kelime söyle','k-bas3',n,40)
for m in(2,3,4):
    for d,n in sorted(c(x[-m:] for x in bil if len(x)>m+1).items()): kural('son',d,f'{up(d)} ile biten bir kelime söyle',f'k-son{m}',n,{2:40,3:40,4:45}[m])
for d,n in sorted(c(x[0]+'-'+x[-1] for x in bil if len(x)>2).items()): kural('uc',d,f'{up(d[0])} ile başlayıp {up(d[-1])} ile biten bir kelime söyle','k-uc',n,30)
for d,n in sorted(c(f'{x[0]}{len(x)}' for x in bil if 3<=len(x)<=9).items()): kural('boy',d,f'{up(d[0])} ile başlayan {d[1:]} harfli bir kelime söyle','k-boy',n,25)
cc=c()
for x in bil:
    for d in {x[i:i+2] for i in range(1,len(x)-2) if x[i] not in 'aeıioöuü' and x[i+1] not in 'aeıioöuü'}: cc[d]+=1
for d,n in sorted(cc.items()): kural('ic',d,f'İçinde yan yana {up(d)} geçen bir kelime söyle','k-ic',n,60)
yz=lambda o:o
json_=lambda k:json.dumps(k,ensure_ascii=False,separators=(',',':'))
open(CIK,'w').write('// Otomatik üretildi: veri-araclari/derle.py\nglobalThis.VERI={konular:[\n'+',\n'.join(json_(k) for k in K)+'\n],kurallar:'+json_(R)+',kelimeler:"'+' '.join(w)+'"};\n')
print(' '.join(rapor));print(len(K),'konu',len(R),'kelime sorusu',sum(len(k[3]) for k in K),'cevap',len(w),'kelime',os.path.getsize(CIK)//1024,'KB',collections.Counter(k[5] for k in K if k[5]=='tek'),collections.Counter(r[5] for r in R))
