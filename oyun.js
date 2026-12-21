{
const M=Motor,$=s=>document.querySelector(s),E=$('#ekran'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),bin=n=>Number(n).toLocaleString('tr-TR');
const oku=(k,v)=>{try{return JSON.parse(localStorage.getItem('dk.'+k))??v}catch{return v}},yaz=(k,v)=>{try{localStorage.setItem('dk.'+k,JSON.stringify(v))}catch{}};
const gun=(k=0)=>{const d=new Date();d.setDate(d.getDate()+k);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const RUTBE=[[0,'Kıyı çocuğu'],[150,'Şnorkelci'],[400,'Midyeci'],[800,'Zıpkıncı'],[1400,'Sünger avcısı'],[2500,'Batık kaşifi'],[4000,'Vurgun yemez'],[6500,'Denizin dibi']];
const rutbe=m=>RUTBE.filter(r=>r[0]<=m).at(-1)[1];
const rastKod=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPRSTUVYZ23456789'[Math.random()*29|0]).join('');
let G=null,saat=0,dt=0;
const duyur=t=>{const d=$('#duyuru');d.textContent=t;d.classList.add('ac');clearTimeout(dt);dt=setTimeout(()=>d.classList.remove('ac'),2200)};
const ekran=(h,c='')=>{clearInterval(saat);E.className=c;E.innerHTML=h;scrollTo(0,0)};
const kopya=async t=>{try{await navigator.clipboard.writeText(t);duyur('Kopyalandı')}catch{const k=$('#elle');if(k){k.hidden=false;k.value=t;k.select()}duyur('Metni seçip kopyalayabilirsin')}};

function ev(){
  G=null;Cevrim.birak();if(location.hash.startsWith('#oda-'))history.replaceState(null,'',location.pathname+location.search);Sahne.git(0);
  const s=oku('ist',{oyun:0,rekor:0,top:0}),g=oku('gunluk',{}),b=g[gun()],ser=seri(g);
  ekran(`<div class="kart giris"><div><h1>Dibine Kadar</h1><p>Soruya uyan bir cevap yaz. Cevabın ne kadar az akla geliyorsa sünger avcısı o kadar derine iner.</p>
  <div class="ist"><div><b>${bin(s.rekor)} m</b>en derin dalış</div><div><b>${ser} gün</b>günlük seri</div><div><b>${rutbe(s.rekor)}</b>rütben</div></div></div>
  <div class="modlar"><button class="ana" data-is="gunluk">Günlük dalış<small>${b!=null?bin(b)+' m yaptın':'7 soru, herkese aynı'}</small></button>
  <button data-is="sonsuz">Sonsuz dalış<small>3 can</small></button><button data-git="ozel">Özel oyun<small>konu ve zorluk seç</small></button>
  <button data-git="cevrim">Çevrimiçi parti<small>arkadaşlarınla canlı yarış</small></button><button data-git="parti">Parti modu<small>aynı cihazda 2-8 kişi</small></button>
  <form id="kodf" class="sira" style="flex-wrap:nowrap"><input id="kod" maxlength="8" autocomplete="off" placeholder="Meydan okuma kodu" aria-label="Meydan okuma kodu"><button>Dal</button></form></div></div>`);
  $('#kodf').onsubmit=e=>{e.preventDefault();const k=kodCoz($('#kod').value);k?basla(k):duyur('Bu kod geçerli değil')};
}
const seri=g=>{let n=0,k=g[gun()]!=null?0:-1;while(g[gun(k)]!=null){n++;k--}return n};
// Kod: 6 karakter tohum + mod harfi (Y: 7 soru, S: sonsuz) + zorluk harfi
const kodYap=a=>a.tohum+(a.adet===7?'Y':'S')+({kolay:'K',normal:'N',zor:'Z'})[a.zorluk];
const kodCoz=k=>{k=k.trim().toLocaleUpperCase('en').replace(/İ/g,'I');const m=/^([A-Z0-9]{6})([YS])([KNZ])$/.exec(k);return m&&{mod:'kod',tohum:m[1],adet:m[2]==='Y'?7:0,zorluk:{K:'kolay',N:'normal',Z:'zor'}[m[3]],kat:[]}};

function basla(a){
  a={kat:[],zorluk:'normal',adet:0,sure:20,mod:'sonsuz',...a};a.tohum??=rastKod();
  G={a,s:M.sorular(a.tohum,a.adet||400,a),i:0,m:0,can:3,gec:[],o:a.oyuncular?.map(ad=>({ad,m:0,can:3})),sira:0};
  soru();
}
const sureSn=()=>G.o?G.a.sure:Math.max(G.a.zorluk==='zor'?8:10,(G.a.zorluk==='zor'?15:G.a.sure)-G.i*.5);
function soru(){
  const k=M.KONU.get(G.s[G.i%G.s.length]),o=G.o?.[G.sira];
  Sahne.git(o?o.m:G.m);
  if(o&&!G.hazir){ekran(`<div class="kart"><h2>Sıra ${esc(o.ad)} oyuncusunda</h2><p>Cihazı ver. Hazır olunca süre başlar.</p>${tablo()}<button class="ana" id="hz">Hazırım</button></div>`,'oyun');$('#hz').onclick=()=>{G.hazir=1;soru()};$('#hz').focus();return}
  const T=sureSn()*1000;let son=performance.now()+T;
  ekran(`<div class="kart"><div class="ust"><span>${o?esc(o.ad)+', ':''}${bin(o?o.m:G.m)} m</span><span>${G.a.adet?`Soru ${G.i+1} / ${G.a.adet}`:`Can: ${o?o.can:G.can}`}</span></div><div class="sure"><i></i></div>
  <h2>${esc(k.soru)}</h2><form class="cevap"><input id="c" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Cevabın" placeholder="Cevabını yaz"><button class="ana">Dal</button></form>
  <p class="ipucu"></p><button type="button" id="pas">Pas geç</button></div>`,'oyun');
  const c=$('#c'),bar=$('.sure i');c.focus({preventScroll:true});
  $('form.cevap').onsubmit=e=>{e.preventDefault();if(!c.value.trim())return;const r=M.dene(k.id,c.value);
    if(!r){$('.ipucu').textContent=`"${c.value.trim()}" listede yok, tekrar dene`;Sahne.tepki('yanlis');c.classList.remove('salla');void c.offsetWidth;c.classList.add('salla');c.select();return}
    if(G.gec.some(g=>g.k===k.id&&g.ad===r.ad)){$('.ipucu').textContent='Bu cevabı bu oyunda verdin, başka bir şey dene';c.select();return}
    bitir(k,r)};
  $('#pas').onclick=()=>bitir(k,null);
  saat=setInterval(()=>{const p=Math.max(0,(son-performance.now())/T);bar.style.transform=`scaleX(${p})`;$('.sure').classList.toggle('az',p<.3);
    if(!p){const r=c.value.trim()&&M.dene(k.id,c.value);bitir(k,r&&!G.gec.some(g=>g.k===k.id&&g.ad===r.ad)?r:null)}},50);
}
function bitir(k,r){
  clearInterval(saat);const o=G.o?.[G.sira],h=o||G;
  G.gec.push({k:k.id,ad:r?.ad??null,m:r?.metre??0,t:r?.kademe??-1});
  if(r)h.m+=r.metre;else if(!G.a.adet)h.can--;
  Sahne.git(h.m);Sahne.tepki(r?r.kademe:'bos');
  const {ad,cek}=M.cevaplar(k.id),n=ad.length,ORN=[0,.35,.72,.9,.97].map(q=>Math.max(0,Math.min(cek-1,Math.round(cek**q)-1))).filter((x,i,a)=>a.indexOf(x)===i&&ad[x]!==r?.ad);
  const devam=G.o?G.o.some(x=>x.can>0)&&!(G.a.tur&&G.i+1>=G.a.tur*G.o.length):G.a.adet?G.i+1<G.a.adet:G.can>0;
  ekran(`<div class="kart">${r?`<div class="metre">+${r.metre} m</div><h2>${esc(r.ad)}: ${M.KADEME[r.kademe].toLocaleLowerCase('tr')}</h2><p>${bin(n)} cevap içinde akla gelme sırası ${bin(r.sira+1)}.</p><div class="kademe">${M.KADEME.map((_,i)=>`<span class="${i<r.kademe?'dolu':i===r.kademe?'son':''}"></span>`).join('')}</div>`:`<h2>${G.a.adet?'Bu soru boş geçti':'Bir can gitti'}</h2><p>${esc(k.soru)}</p>`}
  <h3>Başka ne denebilirdi?</h3><ul class="ornek">${ORN.map(i=>{const p=M.puan(i,n);return `<li><span>${esc(ad[i])}</span><b>${p.metre} m</b></li>`}).join('')}</ul><button class="ana" id="ileri">${devam?'Sonraki soru':'Sonucu gör'}</button></div>`,'oyun');
  G.i++;G.hazir=0;
  if(G.o&&devam){do G.sira=(G.sira+1)%G.o.length;while(G.o[G.sira].can<1)}
  $('#ileri').onclick=()=>devam?soru():sonuc();setTimeout(()=>$('#ileri')?.focus({preventScroll:true}),250);
}
const tablo=()=>`<ul class="ornek">${[...G.o].sort((a,b)=>b.m-a.m).map(x=>`<li><span>${esc(x.ad)}${G.a.tur?'':` (${x.can} can)`}</span><b>${bin(x.m)} m</b></li>`).join('')}</ul>`;
function sonuc(){
  const g=G;
  if(g.o){const s=[...g.o].sort((a,b)=>b.m-a.m),b=s.filter(x=>x.m===s[0].m);ekran(`<div class="kart"><h2>${b.length>1?'Berabere: '+b.map(x=>esc(x.ad)).join(', '):esc(s[0].ad)+' en derine indi'}</h2>${tablo()}<div class="sira"><button class="ana" id="tekrar">Aynı kadroyla tekrar</button><button data-is="ev">Ana ekran</button></div></div>`,'oyun');
    $('#tekrar').onclick=()=>basla({...g.a,tohum:undefined});return}
  const s=oku('ist',{oyun:0,rekor:0,top:0}),yeni=g.m>s.rekor;s.oyun++;s.top+=g.m;s.rekor=Math.max(s.rekor,g.m);yaz('ist',s);
  if(g.a.mod==='gunluk'){const x=oku('gunluk',{});x[g.a.gun]??=g.m;yaz('gunluk',x)}
  const en=[...g.gec].sort((a,b)=>b.m-a.m)[0],kare=g.gec.slice(-30).map(x=>x.t<0?'⬛':['⬜','🟨','🟧','🟩','🟦','🟪'][x.t]).join(''),kodlu=!g.a.kat.length&&g.a.mod!=='gunluk'&&g.a.mod!=='konu'&&[0,7].includes(g.a.adet)&&g.a.sure===20;
  const met=`Dibine Kadar${g.a.mod==='gunluk'?' günlük dalış '+g.a.gun:''}\n${bin(g.m)} m (${rutbe(g.m)})\n${kare}${kodlu?'\nMeydan okuma kodu: '+kodYap(g.a):''}`;
  ekran(`<div class="kart"><div class="metre">${bin(g.m)} m</div><h2>${yeni?'Yeni rekor, ':''}${rutbe(g.m)}</h2>${en?.ad?`<p>En iyi cevabın <b>${esc(en.ad)}</b>, ${en.m} m.</p>`:''}
  <ul class="ornek">${g.gec.map(x=>`<li><span>${esc(M.KONU.get(x.k).soru)}<br><b>${x.ad?esc(x.ad):'boş'}</b></span><b>${x.m} m</b></li>`).join('')}</ul>
  ${kodlu?`<p>Arkadaşın aynı soruları görsün: <b>${kodYap(g.a)}</b></p>`:''}<textarea id="elle" rows="4" hidden aria-label="Paylaşım metni"></textarea>
  <div class="sira"><button class="ana" id="tekrar">Yeni dalış</button><button id="pay">Sonucu kopyala</button><button data-is="ev">Ana ekran</button></div></div>`,'oyun');
  $('#pay').onclick=()=>kopya(met);$('#tekrar').onclick=()=>basla(g.a.mod==='gunluk'?{}:{...g.a,mod:g.a.mod==='kod'?'sonsuz':g.a.mod,tohum:undefined});
}
const sec=(ad,L,v,tip='radio')=>`<div class="sec">${L.map(([d,t],i)=>`<label><input type="${tip}" name="${ad}" id="${ad}${i}" value="${d}" ${[].concat(v).includes(String(d))?'checked':''}><span>${t}</span></label>`).join('')}</div>`;
const alan=f=>{const d=new FormData(f);return{kat:d.getAll('kat'),zorluk:d.get('zorluk'),adet:+d.get('adet')||0,sure:+d.get('sure')}};
const ZOR=[['kolay','Kolay'],['normal','Normal'],['zor','Zor']];
function ozel(){
  const a=oku('ozel',{kat:[],zorluk:'normal',adet:7,sure:20});Sahne.git(60);
  ekran(`<form class="kart"><h2>Özel oyun</h2><fieldset><legend>Kategoriler (boş bırakırsan hepsi)</legend>${sec('kat',M.KATLAR.map(k=>[k,k]),a.kat,'checkbox')}</fieldset><fieldset><legend>Zorluk</legend>${sec('zorluk',ZOR,a.zorluk)}</fieldset><fieldset><legend>Soru sayısı</legend>${sec('adet',[[7,'7'],[25,'25'],[0,'Sonsuz, 3 can']],String(a.adet))}</fieldset><fieldset><legend>Başlangıç süresi</legend>${sec('sure',[[12,'12 sn'],[20,'20 sn'],[30,'30 sn'],[60,'60 sn']],String(a.sure))}</fieldset><button class="ana">Dalışa başla</button></form>`,'duz');
  $('form').onsubmit=e=>{e.preventDefault();const x=alan(e.target);if(!M.K.some(k=>(!x.kat.length||x.kat.includes(k.kat))&&(x.zorluk==='kolay'?k.kolay:x.zorluk==='zor'?!k.kolay:true)))return duyur('Bu seçimde soru yok');yaz('ozel',x);basla({...x,mod:'ozel'})};
}
function parti(){
  const ad=oku('parti',['','']);Sahne.git(60);
  ekran(`<form class="kart"><h2>Parti modu</h2><p>Cihaz elden ele dolaşır. Herkes sırası gelince kendi sorusunu cevaplar.</p><fieldset><legend>Oyuncular (en az 2)</legend><div class="oyuncular">${Array.from({length:8},(_,i)=>`<input id="o${i}" maxlength="16" placeholder="${i+1}. oyuncu" aria-label="${i+1}. oyuncu" value="${esc(ad[i]||'')}">`).join('')}</div></fieldset><fieldset><legend>Bitiş</legend>${sec('adet',[[5,'5 tur'],[10,'10 tur'],[0,'Son kalan, 3 can']],'5')}</fieldset><fieldset><legend>Zorluk</legend>${sec('zorluk',ZOR,'normal')}</fieldset><fieldset><legend>Süre</legend>${sec('sure',[[12,'12 sn'],[20,'20 sn'],[30,'30 sn']],'20')}</fieldset><button class="ana">Partiyi başlat</button></form>`,'duz');
  $('form').onsubmit=e=>{e.preventDefault();const o=[...E.querySelectorAll('.oyuncular input')].map(i=>i.value.trim()).filter(Boolean);if(o.length<2)return duyur('En az iki isim yaz');yaz('parti',o);const x=alan(e.target);basla({...x,tur:x.adet,adet:0,mod:'parti',oyuncular:o})};
}
function kesfet(){
  Sahne.git(200);const L=M.K;
  ekran(`<div class="kart"><h2>Konuları keşfet</h2><p>${bin(L.length)} soru var.</p><input id="ara" type="search" placeholder="Konu ara" aria-label="Konu ara"><div class="konular"></div></div>`,'duz');
  const c=()=>{const s=M.sade($('#ara').value),U=L.filter(k=>M.sade(k.soru+k.kat).includes(s));$('.konular').innerHTML=U.slice(0,120).map(k=>`<button type="button" data-konu="${k.id}">${esc(k.soru)}<small>${k.kat}</small></button>`).join('')+(U.length>120?`<p>${bin(U.length)} konudan ilk 120'si görünüyor, aramayı daralt.</p>`:'')||'<p>Bu aramaya uyan konu yok.</p>'};$('#ara').oninput=c;c();
}
function konu(id){
  const k=M.KONU.get(id),{ad}=M.cevaplar(id),n=Math.min(ad.length,300);
  ekran(`<div class="kart"><h2>${esc(k.soru)}</h2><p>${bin(ad.length)} kabul edilen cevap, en akla gelenden en nadire. ${k.kelime?'Sıra, film ve dizi altyazılarındaki kullanım sıklığından gelir.':'Sıra tahminidir, oyuncu verisi değildir.'}</p><div class="sira"><button class="ana" id="calis">Bu konuda 7 kez dal</button><button data-git="kesfet">Konulara dön</button></div>
  <ol class="liste">${ad.slice(0,n).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${ad.length>n?`<p>İlk ${n} cevap gösteriliyor.</p>`:''}</div>`,'duz');
  $('#calis').onclick=()=>{basla({mod:'konu',adet:7});G.s=Array(7).fill(id);soru()};
}
function nasil(){Sahne.git(30);ekran(`<div class="kart"><h2>Nasıl oynanır</h2><p>Her soruda birçok doğru cevap var. İlk akla geleni yazarsan birkaç metre, kimsenin aklına gelmeyeni yazarsan 150 metreye kadar inersin. Yanlış tahminin cezası yok, süre bitene kadar dene.</p>
<ul class="ornek">${M.KADEME.map((k,i)=>`<li><span>${k}</span><b>${['5-22','22-47','47-72','72-102','102-130','130-150'][i]} m</b></li>`).join('')}</ul><p>Türkçe karakter yazmasan da olur, küçük yazım hatalarını oyun düzeltir. Kelime sorularında yazım tam olmalı. Ünlü kişilerde soyadı yeter.</p><p>Süre 20 saniyeyle başlar, her soruda yarım saniye kısalır. Sonsuz dalışta üç canın var.</p><p><b>Çevrimiçi partide</b> oda kurup kodu ya da linki arkadaşlarına yollarsın. Herkes aynı soruyu aynı anda cevaplar, dalgıçlar yan yana iner, en diptekinin tacı olur. Hız da önemli: ilk doğru yazanın metresi 1,3 ile, son yazanınki 0,8 ile çarpılır. Oda, kuran kişinin tarayıcısında yaşar; o kapatırsa oyun biter.</p>
<h3>Cevaplar nereden geliyor?</h3><p class="kucuk">Şehir, kişi, film gibi listeler Wikidata'dan (CC0), nadirlik sırası Türkçe Vikipedi'nin son 60 günlük okunma sayılarından, sayısı eksik listelerde maddenin kaç dilde bulunduğundan tahmin edilir. Kelimeler TDK yazım kılavuzundan ve Vikisözlük'ten derlenmiş açık listelerden, sıklıkları OpenSubtitles tabanlı FrequencyWords listesinden (CC BY-SA 4.0). Meyve, yemek, deyim gibi listeler elle yazıldı ve sıralandı.</p><button class="ana" data-is="ev">Oynamaya dön</button></div>`,'duz')}
const EK={ev,ozel,parti,kesfet,nasil,cevrim:()=>Cevrim.giris()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if((b.id==='ev'||d.git)&&!Cevrim.izin())return;
  if(b.id==='ev')ev();else if(d.git){Cevrim.birak();G=null;EK[d.git]()}else if(d.konu)konu(d.konu);
  else if(d.is==='ev')ev();else if(d.is==='sonsuz')basla({});else if(d.is==='gunluk')basla({mod:'gunluk',gun:gun(),tohum:'gunluk-'+gun(),adet:7})});
window.claude?.hot?.snapshot?.(()=>({G}));
const oda=()=>/^#oda-([A-Z0-9]{5})$/i.exec(location.hash)?.[1].toUpperCase();
addEventListener('hashchange',()=>oda()&&!Cevrim.odada()&&Cevrim.giris(oda()));
const ac=d=>{if(oda())Cevrim.giris(oda());else if(d?.G){G=d.G;soru()}else ev()};
// cevrimici.js yüklenince DK.basla() çağrılır
window.DK={ekran,esc,bin,duyur,kopya,oku,yaz,sec,ZOR,ev,basla:()=>window.claude?.hot?.ready?window.claude.hot.ready(ac):ac(window.claude?.hot?.data)};
}
