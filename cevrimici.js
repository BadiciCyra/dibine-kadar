// Çevrimiçi parti. Sunucu yok: oda kuran tarayıcı hakemdir, diğerleri WebRTC (PeerJS) ile ona bağlanır.
// Oda sahibi her değişiklikte durumun tamamını yollar; misafirler yalnızca "gir", "cevap" ve "nabiz" gönderir.
const Cevrim=(()=>{
  const {ekran,esc,bin,duyur,kopya,oku,yaz,sec,ZOR}=DK,$=s=>document.querySelector(s),E=$('#ekran'),ONEK='dibine-kadar-oda-',HARF='ABCDEFGHJKLMNPRSTUVYZ23456789',COK=8,ARA=9000;
  const kisa=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,14);
  const kimlik=(()=>{try{return sessionStorage.kim??=crypto.randomUUID()}catch{return crypto.randomUUID()}})();
  let P=null,ev=null,D=null,ben=-1,O=null,bag=null,saat=0,nabiz=0,son=0,gorulen='',cikis=0,deneme=0,ilkDeneme=0;
  const adres=()=>location.href.split('#')[0]+'#oda-'+D.kod;
  const yukle=()=>window.Peer?Promise.resolve():new Promise((t,r)=>{const s=document.createElement('script');s.src='kutuphane/peerjs.min.js';s.onload=t;s.onerror=()=>{s.remove();r(Error('kütüphane'))};document.head.append(s)});

  function giris(kod=''){
    birak();Sahne.git(60);
    if(window.claude){ekran(`<div class="kart"><h2>Çevrimiçi parti</h2><p>Bu önizleme sayfası oyuncuların birbirine bağlanmasına izin vermiyor. Çevrimiçi parti, oyunun kendi sitesinde çalışır.</p><button class="ana" data-git="parti">Aynı cihazda parti kur</button></div>`,'duz');return}
    ekran(`<div class="kart"><h2>Çevrimiçi parti</h2><p>Herkes kendi telefonundan aynı soruyu aynı anda cevaplar. Nadir ve hızlı yazan daha derine iner: ilk yazanın metresi 1,3 ile, son yazanınki 0,8 ile çarpılır. En çok ${COK} kişi.</p>
    <label for="ad">Adın</label><input id="ad" maxlength="14" autocomplete="nickname" value="${esc(oku('ad',''))}">
    <div class="ikili"><form id="gir"><label for="oda">Oda kodu</label><div class="sira tek"><input id="oda" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="5 harfli kod" value="${esc(kod)}"><button class="${kod?'ana':''}">Odaya gir</button></div></form>
    <div><label>Arkadaşlarını çağır</label><button id="kur" class="${kod?'':'ana'}">Yeni oda kur</button></div></div>
    <p class="kucuk">Bağlantı oyuncular arasında doğrudan kurulur, bu yüzden odadakiler teknik olarak birbirinin IP adresini görebilir. Kodu tanıdıklarınla paylaş.</p></div>`,'duz');
    const ad=()=>{const a=kisa($('#ad').value);if(!a){duyur('Önce adını yaz');$('#ad').focus();return}yaz('ad',a);return a};
    $('#kur').onclick=()=>{const a=ad();if(a)kur(a)};
    $('#gir').onsubmit=e=>{e.preventDefault();const k=$('#oda').value.trim().toLocaleUpperCase('en').replace(/[^A-Z0-9]/g,'');if(k.length!==5)return duyur('Kod 5 karakter olmalı');const a=ad();if(a)katil(k,a)};
  }
  const bekle=t=>ekran(`<div class="kart"><h2>${t}</h2><p id="bilgi">Birkaç saniye sürebilir.</p><button id="vaz">Vazgeç</button></div>`,'duz')||($('#vaz').onclick=()=>giris());
  const hata=(b,t)=>{birak();ekran(`<div class="kart"><h2>${b}</h2><p>${t}</p><div class="sira"><button class="ana" data-git="cevrim">Tekrar dene</button><button data-is="ev">Ana ekran</button></div></div>`,'duz')};
  function birak(){clearInterval(saat);clearInterval(nabiz);clearTimeout(ev?.t);const p=P;P=bag=D=O=ev=null;ben=-1;gorulen='';try{p?.destroy()}catch{}Yaris.goster(false)}

  // ---- Oda sahibi ----
  async function kur(ad,tekrar=0){
    bekle('Oda kuruluyor');try{await yukle()}catch{return hata('Oda kurulamadı','Bağlantı dosyası yüklenemedi. İnternetini kontrol et.')}
    const kod=Array.from(crypto.getRandomValues(new Uint32Array(5)),x=>HARF[x%HARF.length]).join(''),p=P=new Peer(ONEK+kod,window.DK_PEER||{});
    const zaman=setTimeout(()=>P===p&&!D&&hata('Oda kurulamadı','Eşleştirme sunucusuna ulaşılamadı. Biraz sonra tekrar dene.'),15000);
    p.on('open',()=>{if(P!==p||D)return;clearTimeout(zaman);
      O=[{no:0,kim:kimlik,ad,renk:0,m:0,bagli:true,durum:'',c:null}];ev={t:0,sorular:[],verilen:new Map()};ben=0;
      D={kod,faz:'lobi',i:0,ayar:{adet:7,sure:20,zorluk:'normal'}};yay();
      nabiz=setInterval(()=>{const t=Date.now();for(const o of O)if(o.no&&o.bagli){if(t-o.son>12000){try{o.c?.close()}catch{}ayril(o)}else yolla(o.c,{t:'nabiz'})}},3000)});
    p.on('connection',c=>{c.on('data',v=>P===p&&O&&al(c,v));const k=()=>{const o=O?.find(o=>o.c===c);if(P===p&&o)ayril(o)};c.on('close',k);c.on('error',k)});
    p.on('disconnected',()=>setTimeout(()=>{if(P===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500));
    p.on('error',e=>{if(P!==p)return;if(e.type==='unavailable-id'&&!D&&tekrar<3){clearTimeout(zaman);p.destroy();kur(ad,tekrar+1)}else if(!D){clearTimeout(zaman);hata('Oda kurulamadı',e.type==='browser-incompatible'?'Tarayıcın bu bağlantı türünü desteklemiyor.':'Eşleştirme sunucusuna ulaşılamadı. Biraz sonra tekrar dene.')}});
  }
  const yolla=(c,v)=>{try{if(c?.open)c.send(v)}catch{}};
  function ayril(o){o.bagli=false;o.c=null;if(D.faz==='lobi')O=O.filter(x=>x!==o);yay();bittiMi()}
  function al(c,v){
    if(!v||typeof v!=='object')return;let o=O.find(o=>o.c===c);
    if(v.t==='gir'&&!o){
      if(v.surum!==Motor.surum)return yolla(c,{t:'red',n:'surum'});
      o=O.find(x=>x.no&&x.kim===v.kim);
      if(o){try{o.c?.close()}catch{}}
      else{if(O.length>=COK)return yolla(c,{t:'red',n:'dolu'});if(typeof v.kim!=='string'||v.kim.length>60)return;
        const renk=[...Array(COK).keys()].find(r=>!O.some(x=>x.renk===r));let ad=kisa(v.ad)||'Oyuncu',n=2;const kok=ad;while(O.some(x=>x.ad===ad))ad=kok.slice(0,11)+' '+n++;
        o={no:ev.sayac=(ev.sayac||0)+1,kim:v.kim,ad,renk,m:0,durum:D.faz==='soru'?'':''};O.push(o)}
      Object.assign(o,{c,bagli:true,son:Date.now()});yolla(c,{t:'sen',no:o.no});yay();return}
    if(!o)return;o.son=Date.now();
    if(v.t==='cevap')cevap(o,v.i,v.y,v.sn);
  }
  function cevap(o,i,y,sn){ // hakem: puanı her zaman oda sahibi hesaplar
    if(D.faz!=='soru'||i!==D.i||o.durum)return;
    const r=typeof y==='string'&&y.length<120?Motor.dene(D.soru,y):null;if(y!==null&&!r)return;
    o.durum='bitti';
    // Oyuncunun kendi ölçtüğü süre internet gecikmesini siler; en çok 2 sn'lik düzeltme kabul edilir.
    const gecen=Date.now()-ev.basla;if(r)ev.verilen.set(o.no,{...r,ms:Number.isFinite(sn)?Math.min(gecen,Math.max(gecen-2000,sn,300)):gecen});yay();bittiMi();
  }
  const bittiMi=()=>{if(D?.faz==='soru'&&O.every(o=>!o.bagli||o.durum))sonucla()};
  function basla(){
    if(O.filter(o=>o.bagli).length<2)return duyur('En az iki oyuncu gerekli');
    O=O.filter(o=>o.bagli);for(const o of O){o.m=0;o.durum=''}
    ev.sorular=Motor.sorular('cev'+Date.now()+Math.random(),D.ayar.adet,{zorluk:D.ayar.zorluk});D.i=-1;ileri();
  }
  function ileri(){
    clearTimeout(ev.t);if(++D.i>=D.ayar.adet){D.faz='bitti';D.bitis=0;return yay()}
    ev.verilen.clear();for(const o of O)o.durum='';
    D.faz='soru';D.soru=ev.sorular[D.i];D.sonuc=null;ev.basla=Date.now();D.bitis=Date.now()+D.ayar.sure*1000;ev.t=setTimeout(sonucla,D.ayar.sure*1000+1500);yay();
  }
  function sonucla(){
    if(D?.faz!=='soru')return;clearTimeout(ev.t);
    const hiz=[...ev.verilen].sort((a,b)=>a[1].ms-b[1].ms).map(x=>x[0]),kisi=O.filter(o=>o.bagli||ev.verilen.has(o.no)).length;
    D.sonuc=O.map(o=>{const r=ev.verilen.get(o.no),s=hiz.indexOf(o.no),c=r?Motor.hizCarpani(s,kisi):1,m=r?Math.max(1,Math.round(r.metre*c)):0;o.m+=m;o.durum='';return{no:o.no,cevap:r?.ad??null,m,k:r?.kademe??-1,ham:r?.metre??0,c,sira:s,ms:r?Math.round(r.ms):0}});
    D.faz='ara';D.bitis=Date.now()+ARA;ev.t=setTimeout(ileri,ARA);yay();
  }
  function yay(){
    if(!D||!O)return;D.oyuncular=O.map(({no,ad,renk,m,bagli,durum})=>({no,ad,renk,m,bagli,durum}));
    const v={t:'durum',d:{...D,kalan:D.bitis?Math.max(0,D.bitis-Date.now()):0}};for(const o of O)if(o.no)yolla(o.c,v);goster();
  }

  // ---- Misafir ----
  async function katil(kod,ad){
    bekle(`${esc(kod)} odasına giriliyor`);try{await yukle()}catch{return hata('Odaya girilemedi','Bağlantı dosyası yüklenemedi. İnternetini kontrol et.')}
    const p=P=new Peer(window.DK_PEER||{});ilkDeneme=Date.now();son=Date.now();
    const olmadi=()=>{if(P!==p)return;clearTimeout(deneme);const sure=Date.now()-(D?son:ilkDeneme);
      if(sure>(D?60000:20000))return D?hata('Oda kapandı','Oda sahibiyle bağlantı koptu.'):hata('Oda bulunamadı',`<b>${esc(kod)}</b> kodlu odaya ulaşılamadı. Kodu ve oda sahibinin oyunu açık tuttuğunu kontrol et. Bazı iş yeri ve okul ağları bu bağlantıyı engeller.`);
      if(D)duyur('Bağlantı koptu, tekrar deneniyor');deneme=setTimeout(baglan,2500)};
    const baglan=()=>{if(P!==p||p.destroyed)return;if(p.disconnected){try{p.reconnect()}catch{}deneme=setTimeout(baglan,1500);return}
      const c=bag=p.connect(ONEK+kod,{reliable:true});clearTimeout(deneme);deneme=setTimeout(()=>{if(bag===c&&!c.open){try{c.close()}catch{}olmadi()}},9000);
      c.on('open',()=>{clearTimeout(deneme);son=Date.now();yolla(c,{t:'gir',ad,kim:kimlik,surum:Motor.surum})});
      c.on('close',()=>bag===c&&olmadi());c.on('error',()=>bag===c&&olmadi());
      c.on('data',v=>{if(P!==p||bag!==c||!v)return;son=Date.now();
        if(v.t==='sen')ben=v.no;
        else if(v.t==='red')hata('Odaya girilemedi',v.n==='dolu'?'Oda dolu.':'Oda sahibiyle oyun sürümünüz farklı. İkiniz de sayfayı yenileyin.');
        else if(v.t==='durum'&&gecerli(v.d)){D=v.d;D.bitis=D.kalan?Date.now()+D.kalan:0;goster()}})};
    p.on('open',()=>P===p&&!bag&&baglan());
    p.on('error',e=>{if(P!==p)return;if(e.type==='peer-unavailable'||e.type==='network'||e.type==='webrtc')olmadi();else if(!D)hata('Odaya girilemedi',e.type==='browser-incompatible'?'Tarayıcın bu bağlantı türünü desteklemiyor.':'Eşleştirme sunucusuna ulaşılamadı. Biraz sonra tekrar dene.')});
    nabiz=setInterval(()=>{yolla(bag,{t:'nabiz'});if(D&&bag?.open&&Date.now()-son>15000){const c=bag;bag=null;try{c.close()}catch{}olmadi()}},3000);
    setTimeout(()=>P===p&&!D&&!bag&&hata('Odaya girilemedi','Eşleştirme sunucusuna ulaşılamadı. Biraz sonra tekrar dene.'),20000);
  }
  const say=x=>Number.isFinite(x);
  const gecerli=d=>d&&['lobi','soru','ara','bitti'].includes(d.faz)&&say(d.i)&&say(d.kalan)&&/^[A-Z0-9]{5}$/.test(d.kod)&&say(d.ayar?.adet)&&say(d.ayar.sure)&&(d.faz==='lobi'||d.faz==='bitti'||Motor.KONU.has(d.soru))&&Array.isArray(d.oyuncular)&&d.oyuncular.length>0&&d.oyuncular.length<=COK&&d.oyuncular.every(o=>say(o.no)&&say(o.renk)&&say(o.m)&&typeof o.ad==='string')&&(!d.sonuc||Array.isArray(d.sonuc)&&d.sonuc.every(s=>say(s.no)&&say(s.m)&&say(s.k)&&say(s.ham)&&say(s.c)&&say(s.sira)&&say(s.ms)));

  // ---- Ekranlar (iki taraf için ortak) ----
  const kisi=no=>D.oyuncular.find(o=>o.no===no),sirali=()=>[...D.oyuncular].sort((a,b)=>b.m-a.m),nokta=o=>`<i class="renk" style="background:${Yaris.RENK[(o.renk|0)%8][0]}"></i>`;
  const ayrilma='<button type="button" id="ayril">Odadan ayrıl</button>';
  function goster(){
    if(!D)return;Yaris.goster(true);Yaris.ciz(D.oyuncular);const a=D.faz+D.i;
    if(D.faz==='lobi')lobi();
    else if(D.faz==='soru'){if(a!==gorulen)soru();else durum()}
    else if(a!==gorulen){D.faz==='ara'?ara():bitti()}
    gorulen=a;const b=$('#ayril');if(b)b.onclick=()=>{DK.ev()};
  }
  function lobi(){
    const s=ben===0,A=D.ayar;
    ekran(`<div class="kart"><div class="ust"><span>Oda kodu</span><span>${D.oyuncular.length} / ${COK} oyuncu</span></div><div class="metre kod">${D.kod}</div>
    <div class="sira"><button id="davet" class="${s&&D.oyuncular.length>1?'':'ana'}">Davet linkini kopyala</button>${ayrilma}</div><textarea id="elle" rows="2" hidden aria-label="Davet linki"></textarea>
    <ul class="ornek">${D.oyuncular.map(o=>`<li><span>${nokta(o)}${esc(o.ad)}${o.no===ben?' (sen)':''}</span><b>${o.no?'hazır':'oda sahibi'}</b></li>`).join('')}</ul>
    ${s?`<form id="ayar"><fieldset><legend>Soru sayısı</legend>${sec('adet',[[5,'5'],[7,'7'],[12,'12']],String(A.adet))}</fieldset><fieldset><legend>Süre</legend>${sec('sure',[[12,'12 sn'],[20,'20 sn'],[30,'30 sn']],String(A.sure))}</fieldset><fieldset><legend>Zorluk</legend>${sec('zorluk',ZOR,A.zorluk)}</fieldset><button class="ana" ${D.oyuncular.length<2?'disabled':''}>${D.oyuncular.length<2?'Arkadaşların bekleniyor':'Dalışı başlat'}</button></form>`:`<p><b>${D.ayar.adet} soru, ${D.ayar.sure} saniye.</b> Oda sahibi başlatınca hep birlikte dalacaksınız.</p>`}</div>`,'yaris');
    $('#davet').onclick=()=>kopya(adres());
    if(s){const f=$('#ayar');f.onchange=()=>{const d=new FormData(f);D.ayar={adet:+d.get('adet'),sure:+d.get('sure'),zorluk:d.get('zorluk')};yay()};f.onsubmit=e=>{e.preventDefault();basla()}}
  }
  const geri=(bar,T)=>{clearInterval(saat);saat=setInterval(()=>{const b=$(bar);if(!D||!b)return clearInterval(saat);const p=Math.max(0,Math.min(1,(D.bitis-Date.now())/T));b.firstChild.style.transform=`scaleX(${p})`;b.classList.toggle('az',p<.3&&D.faz==='soru');if(!p){clearInterval(saat);if(D.faz==='soru')gonder(null,true)}},80)};
  let gonder=()=>{};
  function soru(){
    const k=Motor.KONU.get(D.soru),i=D.i,basladi=performance.now();let bitti=false;
    ekran(`<div class="kart"><div class="ust"><span>Soru ${i+1} / ${D.ayar.adet}</span><span id="bek"></span></div><div class="sure"><i></i></div><h2>${esc(k.soru)}</h2>
    <form class="cevap"><input id="c" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Cevabın" placeholder="Cevabını yaz"><button class="ana">Dal</button></form><p class="ipucu"></p><div class="sira"><button type="button" id="pas">Pas geç</button>${ayrilma}</div></div>`,'yaris');
    const c=$('#c');c.focus({preventScroll:true});
    gonder=(y,sureDoldu)=>{if(bitti||D?.i!==i)return;let r=null;
      if(sureDoldu)y=c.value.trim()&&Motor.dene(k.id,c.value)?c.value:null;
      if(y!==null){r=Motor.dene(k.id,y);if(!r){$('.ipucu').textContent=`"${y.trim()}" listede yok, tekrar dene`;Yaris.duygu(ben,'sasir');c.select();return}}
      bitti=true;c.disabled=true;$('form.cevap button').disabled=true;$('#pas').disabled=true;$('.ipucu').textContent=r?`${r.ad} gönderildi. Diğerleri bekleniyor.`:'Bu soruyu geçtin. Diğerleri bekleniyor.';
      const sn=performance.now()-basladi;if(ben===0)cevap(O[0],i,y,sn);else yolla(bag,{t:'cevap',i,y,sn})};
    $('form.cevap').onsubmit=e=>{e.preventDefault();if(c.value.trim())gonder(c.value)};$('#pas').onclick=()=>gonder(null);
    if(kisi(ben)?.durum){bitti=true;c.disabled=true;$('.ipucu').textContent='Cevabın alındı. Diğerleri bekleniyor.'}
    geri('.sure',D.ayar.sure*1000);durum();
  }
  function durum(){const b=$('#bek');if(b){const L=D.oyuncular.filter(o=>o.bagli);b.textContent=`${L.filter(o=>o.durum).length} / ${L.length} cevapladı`}}
  function ara(){
    const L=[...D.sonuc].filter(s=>kisi(s.no)).sort((a,b)=>b.m-a.m),n=D.i+1>=D.ayar.adet;
    ekran(`<div class="kart"><div class="ust"><span>Soru ${D.i+1} / ${D.ayar.adet}</span><span>${n?'Sonuç geliyor':'Sıradaki soru geliyor'}</span></div><div class="sure"><i></i></div><h2>${L[0]?.m?`Turun en iyisi: ${esc(kisi(L[0].no).ad)}`:'Kimse bilemedi'}</h2><p>${esc(Motor.KONU.get(D.soru).soru)}</p>
    <ul class="ornek">${L.map(s=>`<li><span>${nokta(kisi(s.no))}<b>${esc(kisi(s.no).ad)}</b>: ${s.cevap?esc(s.cevap)+`<small class="hiz">${s.sira===0?'İlk yazan':s.sira+1+'. yazan'}, ${(s.ms/1000).toLocaleString('tr-TR',{maximumFractionDigits:1,minimumFractionDigits:1})} sn: ${s.ham} m × ${s.c.toLocaleString('tr-TR')}</small>`:'boş geçti'}</span><b>+${s.m} m</b></li>`).join('')}</ul><div class="sira">${ben===0?`<button class="ana" id="ileri">${n?'Sonucu göster':'Beklemeden geç'}</button>`:''}${ayrilma}</div></div>`,'yaris');
    if(ben===0)$('#ileri').onclick=()=>ileri();geri('.sure',ARA);for(const s of L)Yaris.duygu(s.no,s.cevap?'sevin':'uzul');
  }
  function bitti(){
    clearInterval(saat);const L=sirali(),b=L.filter(o=>o.m===L[0].m);
    ekran(`<div class="kart"><h2>${!L[0].m?'Kimse dibe inemedi':b.length>1?'Berabere: '+b.map(o=>esc(o.ad)).join(', '):`Dibin hâkimi: ${esc(L[0].ad)}`}</h2><ul class="ornek">${L.map((o,i)=>`<li><span>${i+1}. ${nokta(o)}<b>${esc(o.ad)}</b>${o.no===ben?' (sen)':''}</span><b>${bin(o.m)} m</b></li>`).join('')}</ul>
    <div class="sira">${ben===0?'<button class="ana" id="yine">Yeni tur</button>':'<span>Oda sahibi yeni tur açabilir.</span>'}${ayrilma}</div></div>`,'yaris');
    if(ben===0)$('#yine').onclick=()=>{O=O.filter(o=>o.bagli);for(const o of O){o.m=0;o.durum=''}D.faz='lobi';D.i=0;D.bitis=0;yay()};
    for(const o of b)if(o.m)Yaris.duygu(o.no,'sevin');
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&P&&!P.destroyed&&P.disconnected)try{P.reconnect()}catch{}});
  addEventListener('pagehide',e=>{if(!e.persisted)try{P?.destroy()}catch{}});
  // Odadayken başlıktaki düğmelere yanlışlıkla basmak oyunu bitirmesin: ikinci basış gerekir.
  return {giris,birak,odada:()=>!!D,izin(){if(!D||Date.now()-cikis<3000)return true;cikis=Date.now();duyur('Odadan çıkmak için bir daha bas');return false}};
})();
DK.basla();
