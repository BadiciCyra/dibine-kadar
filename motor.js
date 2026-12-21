// Oyun mantığı: arayüzden bağımsız, Node'da da test edilebilir.
const Motor=(()=>{
  const V=globalThis.VERI, T={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u'};
  const sade=s=>s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>T[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const KADEME=['Herkesin aklında','Bilindik','Az bulunur','Nadir','Çok nadir','Dipten çıktı'];
  const SINIR=[.3,.5,.65,.8,.92];
  const KELIME=V.kelimeler.split(' ');
  // Soru türleri: listeler (elle yazılan + Wikidata), kelime kuralları ve listelerden türeyen harf soruları.
  // "aile" benzer soruların art arda gelmesini önler: aynı aileden (ör. "X filmi söyle") peş peşe soru çıkmaz.
  const K=V.konular.map(([id,kat,soru,ham,kolay,aile,cek])=>({id,kat,soru,ham,kolay:!!kolay,aile:aile==='tek'?id:aile,tek:aile==='tek',cek}));
  const kac=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const KURAL={bas:d=>'^'+d,son:d=>'.'+d+'$',uc:d=>`^${d[0]}.+${d[2]}$`,boy:d=>`^${d[0]}.{${+d.slice(1)-1}}$`,ic:d=>kac(d)};
  for(const [id,soru,tur,deg,kolay,aile] of V.kurallar) K.push({id,kat:'Türkçe',soru,re:KURAL[tur](deg),kelime:true,kolay:!!kolay,aile});
  for(const [id,soru,re] of [['pal','Tersten de aynı okunan bir kelime söyle','PAL'],['ikiz','Yan yana iki aynı harf bulunan bir kelime söyle','(.)\\1'],['uzun','En az 12 harfli bir kelime söyle','^.{12,}$'],['tekunlu','Yalnızca A ünlüsü bulunan, en az 5 harfli bir kelime söyle','^(?=.{5})[^eıioöuüâîû]*a[^eıioöuüâîû]*$'],['yalnize','Yalnızca E ünlüsü bulunan, en az 5 harfli bir kelime söyle','^(?=.{5})[^aıioöuüâîû]*e[^aıioöuüâîû]*$'],['uc','Üç harfli bir kelime söyle','^...$'],['dort','Dört harfli bir kelime söyle','^....$'],['j','İçinde J harfi geçen bir kelime söyle','j'],['unlubas','Ünlüyle başlayıp ünlüyle biten bir kelime söyle','^[aeıioöuü].*[aeıioöuü]$'],['g5','İçinde Ğ olan 5 harfli bir kelime söyle','^(?=.{5}$).*ğ'],['meslek','-cı, -ci, -çı, -çi gibi bir ekle biten kelime söyle','..[cç][ıiuü]$'],['siz','-sız, -siz, -suz veya -süz ile biten bir kelime söyle','.s[ıiuü]z$'],['lik','-lık, -lik, -luk veya -lük ile biten bir kelime söyle','.l[ıiuü]k$'],['mek','-mak veya -mek ile biten bir fiil söyle','.m[ae]k$']])
    K.push({id:'k-ozel-'+id,kat:'Türkçe',soru,re,kelime:true,kolay:true,aile:'k-ozel'});
  for(const k of K.filter(k=>k.tek)){
    const g={}; k.ham.forEach((c,i)=>{const h=c[0].toLocaleUpperCase('tr'); if(/[A-ZÇĞİÖŞÜ]/.test(h))((g[h]??=[]).n??=0,g[h].push(c),i<k.cek&&g[h].n++)});
    for(const h in g) if(g[h].n>=9) K.push({id:`b-${k.id}-${h}`,kat:k.kat,soru:k.soru.replace(/ söyle.*$/,m=>` söyle, ${h} ile başlasın`+m.slice(6)),ham:g[h],cek:g[h].n,kolay:k.kolay&&g[h].n>=20,aile:'harf-'+k.kat});
  }
  // Çevrimiçi oyunda iki tarafın verisi aynı mı diye bakılır
  const surum=(()=>{let h=5381;const ek=t=>{for(let i=0;i<t.length;i+=3)h=h*33^t.charCodeAt(i)};ek(V.kelimeler);for(const k of V.konular)ek(k[0]+k[3].length+k[3][k[3].length-1]);return (h>>>0).toString(36)+K.length})();
  const KONU=new Map(K.map(k=>[k.id,k])), hazir=new Map();
  function cevaplar(id){
    if(hazir.has(id)) return hazir.get(id);
    const k=KONU.get(id); let L;
    if(k.kelime){const re=k.re==='PAL'?{test:w=>w.length>2&&w===[...w].reverse().join('')}:new RegExp(k.re); L=KELIME.filter(w=>re.test(w)).map(w=>[w])}
    else L=k.ham.map(c=>c.split('|'));
    const h=new Map();
    L.forEach((a,i)=>{const s=sade(a[0]); if(!h.has(s)) h.set(s,i)});      // asıl adlar önce
    L.forEach((a,i)=>a.slice(1).forEach(x=>{const s=sade(x); if(s.length>1&&!h.has(s)) h.set(s,i)}));
    const r={cek:k.cek??L.length,ad:L.map(a=>k.kelime?a[0][0].toLocaleUpperCase('tr')+a[0].slice(1):a[0]),h}; hazir.set(id,r); return r;
  }
  function fark(a,b,m){ // sınırlı düzenleme uzaklığı
    if(Math.abs(a.length-b.length)>m) return m+1;
    let p=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){const c=[i];let en=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));en=Math.min(en,c[j])}if(en>m)return m+1;p=c}
    return p[b.length];
  }
  const puan=(i,n)=>{const r=n<2?0:Math.log(1+i)/Math.log(n); let k=SINIR.findIndex(s=>r<s); if(k<0)k=5; return {kademe:k,metre:Math.round(5+145*r**1.8)}};
  function dene(id,yazi){
    const s=sade(yazi); if(!s) return null;
    const {ad,h}=cevaplar(id); let i=h.get(s);
    if(i===undefined&&!KONU.get(id).kelime&&s.length>=5){
      const m=s.length>=10?2:1; let en=m+1;
      for(const [x,j] of h){ if(x.length<5||/\d/.test(x)) continue; const d=fark(s,x,m); if(d<en||(d===en&&d<=m&&j<i)){en=d;i=j} }
    }
    return i===undefined?null:{ad:ad[i],sira:i,n:ad.length,...puan(i,ad.length)};
  }
  const zar=t=>{let a=2166136261;for(const c of t)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
  // Sorular yalnızca tohuma bağlıdır; aynı kod herkese aynı soruları verir.
  // Önce kategori, sonra aile, sonra soru seçilir; son 8 aile ve son 2 kategori tekrar gelmez.
  function sorular(tohum,adet,{kat=[],zorluk='normal'}={}){
    const r=zar(tohum),H=K.filter(k=>(!kat.length||kat.includes(k.kat))&&(zorluk==='kolay'?k.kolay:zorluk==='zor'?!k.kolay:true)),A={};
    for(const k of H){const a=(A[k.kat]??={}),t=k.tek?'tek':k.kelime?'kel':'aile';((a[t]??=new Map()).get(k.aile)??a[t].set(k.aile,[]).get(k.aile)).push(k)}
    const c=[],verilen=new Set(),sonA=[],sonK=[],KL=Object.keys(A),sec=L=>L[r()*L.length|0];
    for(let d=0;c.length<adet;d++){
      if(d>adet*60||verilen.size>=H.length){verilen.clear();d=0}
      const kk=KL.filter(x=>!sonK.includes(x)),kt=sec(kk.length&&KL.length>3?kk:KL),a=A[kt],t=sec(Object.keys(a).flatMap(x=>x==='aile'?[x,x]:[x,x,x])),aileler=[...a[t].keys()],bos=aileler.filter(x=>!sonA.includes(x)),ai=sec(bos.length?bos:aileler);
      const q=sec(a[t].get(ai)); if(verilen.has(q.id)||zorluk==='normal'&&!q.kolay&&r()<.7) continue; // normalde niş sorular seyrek
      verilen.add(q.id);c.push(q.id);sonA.push(ai);if(sonA.length>8)sonA.shift();sonK.push(kt);if(sonK.length>2)sonK.shift();
    }
    return c;
  }
  // Çevrimiçi hız çarpanı: ilk doğru yazan x1,3, son yazan x0,8, aradakiler eşit aralıklı
  const hizCarpani=(sira,kisi)=>kisi<2?1:Math.round((1.3-.5*sira/(kisi-1))*100)/100;
  return {hizCarpani,surum,K,KONU,KADEME,KATLAR:[...new Set(K.map(k=>k.kat))],sade,cevaplar,dene,puan,sorular,zar};
})();
if(typeof module!=='undefined') module.exports=Motor;
