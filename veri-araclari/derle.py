"""veri.js üretir. Kullanım: python3 derle.py <ham-klasör> <elle.txt> <çıktı veri.js>"""
import json,re,sys,os
HAM,ELLE,CIK=sys.argv[1:4]
BUDA=set('höşmerim köftesi|kahve çekirdeği suyu|bubi|sarıkız örümceği|akrebin kıskacında|sağır eşek|horozdan kaçmak|cins kedi ölüsünü göstermez|canavarotu|ininde aslan|yılan hikayesi|kedinin boynuna ciğer asılmaz|unlu bit|maymuncuk'.split('|'))
# id: kategori, soru, kolay mı, insan mı
W={
'il':('Coğrafya','Türkiye\'den bir il söyle',1),'ilce':('Coğrafya','Türkiye\'den bir ilçe söyle',1),'ulke':('Coğrafya','Bir ülke söyle',1),'baskent':('Coğrafya','Bir başkent söyle',1),
'trnehir':('Coğrafya','Türkiye\'de bir akarsu söyle',0),'trgol':('Coğrafya','Türkiye\'de bir göl veya baraj gölü söyle',0),'trdag':('Coğrafya','Türkiye\'de bir dağ, sıradağ veya yanardağ söyle',0),
'antikkent':('Tarih','Türkiye\'de bir antik kent veya arkeolojik alan söyle',0),'sadrazam':('Tarih','Bir Osmanlı sadrazamı söyle',0,1),'element':('Bilim','Bir kimyasal element söyle',1),
'prog':('Bilim','Bir programlama dili söyle',0),'takimyildiz':('Bilim','Bir takımyıldız söyle',0),'dinozor':('Bilim','Fosillerden bilinen, tarih öncesi bir canlı söyle',0),'fizikci':('Bilim','Ünlü bir fizikçi söyle',0,1),
'trfilm':('Sinema ve TV','Bir Türk filmi söyle',1),'trdizi':('Sinema ve TV','Bir Türk dizisi söyle',1),'troyuncu':('Sinema ve TV','Türk bir oyuncu söyle',1,2),'film':('Sinema ve TV','Dünyaca ünlü bir film söyle',1),'dizi':('Sinema ve TV','Dünyaca ünlü bir dizi söyle',1),'oscar':('Sinema ve TV','En İyi Film Oscar\'ı kazanmış bir film söyle',0),'cizgi':('Sinema ve TV','Bir animasyon filmi söyle',1),
'trsarkici':('Müzik','Türk bir şarkıcı söyle',1,2),'grup':('Müzik','Dünyaca ünlü bir müzik grubu söyle',0),'besteci':('Müzik','Ünlü bir besteci söyle',0,1),'enstruman':('Müzik','Bir müzik aleti söyle',1),
'trfutbolcu':('Spor','Türk bir futbolcu söyle (eski veya yeni)',1,2),'futbolcu':('Spor','Dünyaca ünlü bir futbolcu söyle',1,1),'trkulup':('Spor','Türkiye\'den bir futbol kulübü söyle',1),'kulup':('Spor','Dünyadan ünlü bir futbol kulübü söyle',1),'olimpik':('Spor','Uluslararası bilinen bir spor dalı söyle',0),
'tryazar':('Edebiyat ve sanat','Türk bir yazar veya şair söyle',1,2),'nobeled':('Edebiyat ve sanat','Nobel Edebiyat Ödülü almış birini söyle',0,1),'roman':('Edebiyat ve sanat','Dünyaca ünlü bir kitap söyle',0),'ressam':('Edebiyat ve sanat','Ünlü bir ressam söyle',0,1),'filozof':('Edebiyat ve sanat','Ünlü bir filozof söyle',0,1),
'truni':('Kültür','Türkiye\'den bir üniversite söyle',1),'dil':('Kültür','Dünyada konuşulan bir dil söyle',1),'para':('Kültür','Bir para birimi söyle',0),'yunantanri':('Kültür','Yunan mitolojisinden bir tanrı veya karakter söyle',0),'araba':('Kültür','Bir otomobil markası söyle',1),'oyun':('Kültür','Bir video oyunu söyle',1),'havayolu':('Kültür','Bir havayolu şirketi söyle',0),
'kopek':('Doğa','Bir köpek ırkı söyle',0),'peynir':('Mutfak','Bir peynir çeşidi söyle',0),
'eyalet':('Coğrafya','ABD\'nin bir eyaletini söyle',0),'dunyanehir':('Coğrafya','Dünyadan ünlü bir nehir söyle',0),'ada':('Coğrafya','Dünyadan ünlü bir ada söyle',0),'metropol':('Coğrafya','Dünyadan büyük bir şehir söyle',1),'abdbaskan':('Tarih','Bir ABD başkanı söyle',0,1),
}
AT={'futbolcu':'Albert Camus|Niels Bohr','ressam':'George W. Bush|Harold Lloyd|Rabindranath Tagore|Winston Churchill|Adolf Hitler','besteci':'Friedrich Nietzsche|Jean-Jacques Rousseau|Charlie Chaplin','ulke':'','fizikci':'Johann Wolfgang von Goethe|Immanuel Kant','baskent':'Doğu Kudüs','tryazar':'Fethullah Gülen|Ahmet Davutoğlu|Abdullah Öcalan|Recep Tayyip Erdoğan|Adnan Oktar'}
EKES={'Amerika Birleşik Devletleri':'ABD|Amerika','Birleşik Krallık':'İngiltere|Büyük Britanya','Hollanda Krallığı':'Hollanda','Danimarka Krallığı':'Danimarka','Çin Halk Cumhuriyeti':'Çin','Çin':'Çin Halk Cumhuriyeti','Birleşik Arap Emirlikleri':'BAE','Mercedes-Benz':'Mercedes','Volkswagen':'Vosvos|VW','Ford Motor Company':'Ford','Mikronezya Federal Devletleri':'Mikronezya','İrlanda Cumhuriyeti':'İrlanda','Kuzey Makedonya':'Makedonya','Grand Theft Auto V':'GTA 5|GTA V','Grand Theft Auto: San Andreas':'GTA San Andreas|San Andreas','Grand Theft Auto VI':'GTA 6','Grand Theft Auto IV':'GTA 4','Orta Doğu Teknik Üniversitesi':'ODTÜ','İstanbul Teknik Üniversitesi':'İTÜ','Yıldız Teknik Üniversitesi':'YTÜ','Türk Hava Yolları':'THY','Atletico Madrid':'Atletico','FC Bayern München':'Bayern','Bayern Münih':'Bayern'}
CAP={'trfilm':600,'troyuncu':600,'trdizi':450}
T=str.maketrans('çğıöşüâîû','cgiosuaiu')
sade=lambda s:re.sub('[^a-z0-9]','',s.replace('İ','i').replace('I','ı').lower().translate(T))
pv=json.load(open(HAM+'/pv.json')) if os.path.exists(HAM+'/pv.json') else {}
L=[l.strip() for l in open(ELLE) if l.strip() and l[0]!='#']
ELDE={a.split(';')[0] for a in L[::2]}
K=[];rapor=[]
def temiz(s): return re.sub(r'\s*\([^)]*\)$','',s).replace('|',' ').strip()
for k,w in W.items():
    if k in ELDE: continue
    f=f'{HAM}/wd/{k}.json'
    if not os.path.exists(f): rapor.append(f'{k} YOK'); continue
    d=json.load(open(f))[:CAP.get(k,250)]
    kap=sum(x[1] in pv for x in d)/max(1,len(d))
    d.sort(key=(lambda x:(-pv.get(x[1],0),-x[2])) if kap>.9 else (lambda x:-x[2]))
    C=[];gor=set()
    for q,t,sl,alt in d:
        a=temiz(t)
        if re.match(r'(Türkiye|Osmanlı).*(listesi|tarihi)|.*(listesi|futbol takımı)$',a,re.I) and k!='trkulup': continue
        if k in('kulup','trkulup'): a=re.sub(r'\s+(FC|CF|AC|SK|FK|SC|AFC|A\.?Ş\.?)$','',re.sub(r'^(FC|AC|AS|SS|SSC|RC|CD|CF)\s+(?=\w{4})','',a))
        if k=='truni': alt+='|'+re.sub(r'\s*(Teknik )?Üniversitesi$',lambda m:' Teknik' if m[1] else '',a)
        if k=='dil': a=re.sub(r' dili$','',a)
        if k in('trgol','trnehir','trdag','ada'): alt+='|'+re.sub(r'\s+(Gölü|Barajı|Nehri|Çayı|Irmağı|Deresi|Dağı|Dağları|Adası)$','',a)
        alt=EKES.get(a,EKES.get(t,''))+'|'+alt
        if a in AT.get(k,'').split('|'): continue
        s=sade(a)
        if len(s)<2 or s in gor: continue
        gor.add(s);es=[];g2={s}
        if len(w)>3:
            p=a.split()
            if len(p)>1:
                # Yabancılarda soyadı yeter; Türk isimlerinde yalnızca ayırt edici (4+ harf) soyadları
                if w[3]==1 and len(sade(p[-1]))>2 or w[3]==2 and len(sade(p[-1]))>4: es.append(p[-1])
        for x in alt.split('|'):
            x=temiz(x);z=sade(x)
            if len(z)>2 and z not in g2 and len(x)<45 and len(es)<5: es.append(x);g2.add(z)
        C.append('|'.join([a]+es))
    if len(C)<20: rapor.append(f'{k} AZ {len(C)}'); continue
    K.append([k,w[0],w[1],C,w[2]]);rapor.append(f'{k} {len(C)} pv%{int(kap*100)}: '+', '.join(c.split('|')[0] for c in C[:7])+' … '+', '.join(c.split('|')[0] for c in C[-3:]))
KOLAY='il enstruman meyve sebze yemek tatli corba icecek kahvalti mutfakesya ev meslek renk giysi hayvan organ spor sokakoyunu akraba okul agac cicek kus balik bocek atasozu deyimorgan baharat'.split()
buyuk=lambda s:{'i':'İ','ı':'I'}.get(s[0],s[0].upper())+s[1:]
OZEL='osmanlipadisah osmanlisadrazam savas turkdevlet takimyildiz trnehir trgol'.split()
def padisah(s):
    s=' '.join(x.upper() if re.fullmatch('i{1,3}|iv|v|vi',x) else buyuk(x) for x in s.split())
    return re.sub(r'^(I{1,3}|IV|V|VI) ',r'\1. ',s)
for a,b in zip(L[::2],L[1::2]):
    i,kat,soru=a.split(';');C=[];gor=set()
    for c in b.split(','):
        es=[x.strip() for x in c.split('=') if x.strip()]
        if not es or es[0] in BUDA or sade(es[0]) in gor: continue
        gor.add(sade(es[0]));C.append('|'.join([padisah(es[0]) if i in OZEL else buyuk(es[0])]+es[1:]))
    K.append([i,kat,soru,C,int(i in KOLAY)])
oku=lambda f:{l.strip() for l in open(f)}
ok=re.compile('[abcçdefgğhıijklmnoöprsştuüvyz]{2,}').fullmatch
KABA=re.compile('^(am|amcık|orospu|piç|göt|yarak|sik|siki|sikmek|sikiş|sikişmek|siktir|taşak|ibne|kahpe|fahişe|kaltak|zenci|puşt|pezevenk|kavat|bok|sıçmak|gavat|dürzü|kancık|osuruk|götlek|sokuk|fahişelik|orospuluk|piçlik|ibnelik|amına|dangalak)$')
w=[x for x in oku(HAM+'/repo_CanNuhlar/turkce_kelime_listesi.txt')&oku(HAM+'/repo_mertemin/words.txt') if ok(x) and not KABA.match(x)]
fr={}
for l in open(HAM+'/freq.txt'):
    a,_,n=l.rpartition(' ')
    fr[a]=int(n)
w.sort(key=lambda x:(-fr.get(x,0),len(x),x))
open(CIK,'w').write('// Otomatik üretildi: veri-araclari/derle.py\nglobalThis.VERI={konular:[\n'+',\n'.join(json.dumps(k,ensure_ascii=False,separators=(',',':')) for k in K)+'\n],kelimeler:"'+' '.join(w)+'"};\n')
print('\n'.join(rapor));print(len(K),'konu',sum(len(k[3]) for k in K),'cevap',len(w),'kelime',os.path.getsize(CIK)//1024,'KB')
