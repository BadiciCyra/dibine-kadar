// Oyun mantığı: arayüzden bağımsız, Node'da da test edilebilir.
const Motor=(()=>{
  const V=globalThis.VERI, T={ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i',û:'u'};
  const sade=s=>s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>T[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const KADEME=['Herkesin aklında','Bilindik','Az bulunur','Nadir','Çok nadir','Dipten çıktı'];
  const SINIR=[.3,.5,.65,.8,.92];
  const KELIME=V.kelimeler.split(' ');
  const ekler=[['z','ile biten bir kelime söyle','z$'],['lik','-lık, -lik, -luk veya -lük ile biten bir kelime söyle','.l[ıiuü]k$'],['ci','-cı, -ci, -çı, -çi gibi bir ekle biten kelime söyle','..[cç][ıiuü]$'],['siz','-sız, -siz, -suz veya -süz ile biten bir kelime söyle','.s[ıiuü]z$'],['mek','-mak veya -mek ile biten bir fiil söyle','.m[ae]k$'],['syon','-syon ile biten bir kelime söyle','syon$'],['loji','-loji ile biten bir kelime söyle','loji$'],['izm','-izm ile biten bir kelime söyle','izm$'],['iyet','-iyet veya -iyat ile biten bir kelime söyle','iy[ea]t$'],['hane','-hane ile biten bir kelime söyle','.hane$'],['name','-name ile biten bir kelime söyle','.name$'],['perver','-dar, -kâr veya -zede ile biten bir kelime söyle','..(dar|kar|kâr|zede)$'],['j','İçinde J harfi geçen bir kelime söyle','j'],['f3','F harfiyle başlayan bir kelime söyle','^f'],['uc','Üç harfli bir kelime söyle','^...$'],['dort','Dört harfli bir kelime söyle','^....$'],['pal','Tersten de aynı okunan bir kelime söyle','PAL'],['ikiz','Yan yana iki aynı harf bulunan bir kelime söyle','(.)\\1'],['on','En az 12 harfli bir kelime söyle','^.{12,}$'],['g5','İçinde Ğ olan 5 harfli bir kelime söyle','^(?=.{5}$).*ğ'],['tekunlu','Yalnızca A ünlüsü bulunan, en az 5 harfli bir kelime söyle','^(?=.{5})[^eıioöuü]*a[^eıioöuü]*$'],['unlubas','Ö harfiyle başlayan bir kelime söyle','^ö'],['asda','İkinci harfi Ü olan bir kelime söyle','^.ü']];
  ekler[0][1]='Z harfiyle biten bir kelime söyle';
  const K=[];
  for(const [id,kat,soru,c,kolay] of V.konular) K.push({id,kat,soru,kolay:!!kolay,ham:c});
  const kok=[...K];
  for(const [id,soru,re] of ekler) K.push({id:'k-'+id,kat:'Türkçe',soru,re,kolay:['z','lik','ci','siz','mek','uc','dort','f3'].includes(id),kelime:true});
  for(const h of 'bcçdghıiklmnoprsştuüvyz') for(const n of [4,5,6]) K.push({id:'h-'+h+n,kat:'Türkçe',soru:`${h.toLocaleUpperCase('tr')} ile başlayan ${n} harfli bir kelime söyle`,re:`^${h}.{${n-1}}$`,kelime:true,kolay:n===5,nadir:true});
  const ADLAR={il:'il',ilce:'ilçe',ulke:'ülke',hayvan:'memeli hayvan',meslek:'meslek',yemek:'ana yemek',kus:'kuş',cicek:'çiçek',troyuncu:'Türk oyuncu',trsarkici:'Türk şarkıcı',trfilm:'Türk filmi',trdizi:'Türk dizisi',film:'yabancı veya yerli ünlü film',giysi:'giysi',spor:'spor dalı',renk:'renk'};
  for(const k of kok) if(ADLAR[k.id]){
    const g={}; for(const c of k.ham){const h=c.split('|')[0][0].toLocaleUpperCase('tr'); if(/[A-ZÇĞİÖŞÜ]/.test(h))(g[h]??=[]).push(c)}
    for(const h in g) if(g[h].length>=9) K.push({id:`b-${k.id}-${h}`,kat:k.kat,soru:`${h} harfiyle başlayan bir ${ADLAR[k.id]} söyle`,ham:g[h],nadir:true,kolay:false});
  }
  for(let i=K.length-1;i>=0;i--) if(K[i].kelime&&K[i].re!=='PAL'){const re=new RegExp(K[i].re);let n=0;for(const w of KELIME)if(re.test(w)&&++n>19)break;if(n<20)K.splice(i,1)}
  const KONU=new Map(K.map(k=>[k.id,k])), hazir=new Map();
  function cevaplar(id){
    if(hazir.has(id)) return hazir.get(id);
    const k=KONU.get(id); let L;
    if(k.kelime){const re=k.re==='PAL'?{test:w=>w.length>2&&w===[...w].reverse().join('')}:new RegExp(k.re); L=KELIME.filter(w=>re.test(w)).map(w=>[w])}
    else L=k.ham.map(c=>c.split('|'));
    const h=new Map();
    L.forEach((a,i)=>{const s=sade(a[0]); if(!h.has(s)) h.set(s,i)});      // asıl adlar önce
    L.forEach((a,i)=>a.slice(1).forEach(x=>{const s=sade(x); if(s.length>1&&!h.has(s)) h.set(s,i)}));
    const r={ad:L.map(a=>k.kelime?a[0][0].toLocaleUpperCase('tr')+a[0].slice(1):a[0]),h}; hazir.set(id,r); return r;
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
      const m=s.length>=9?2:1; let en=m+1;
      for(const [x,j] of h){ if(x.length<5||/\d/.test(x)) continue; const d=fark(s,x,m); if(d<en||(d===en&&d<=m&&j<i)){en=d;i=j} }
    }
    return i===undefined?null:{ad:ad[i],sira:i,n:ad.length,...puan(i,ad.length)};
  }
  const zar=t=>{let a=2166136261;for(const c of t)a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
  // n. soru yalnızca tohuma bağlıdır; aynı kod herkese aynı soruları verir.
  function sorular(tohum,adet,{kat=[],zorluk='normal'}={}){
    const r=zar(tohum), H=K.filter(k=>(!kat.length||kat.includes(k.kat))&&(zorluk==='kolay'?k.kolay:zorluk==='zor'?!k.kolay:true));
    const ana=H.filter(k=>!k.nadir), tur=H.filter(k=>k.nadir), kar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
    const c=[]; let A=[],B=[];
    while(c.length<adet){
      if(!A.length)A=kar(ana.length?ana:tur); if(!B.length)B=kar(tur.length?tur:ana);
      const son=c.slice(-1)[0], L=r()<.25?B:A; let i=L.findIndex(k=>kat.length===1||!son||KONU.get(son).kat!==k.kat); if(i<0)i=0;
      c.push(L.splice(i,1)[0].id);
    }
    return c;
  }
  // Çevrimiçi oyunda iki tarafın verisi aynı mı diye bakılır
  const surum=(()=>{let h=5381;for(const t of [V.kelimeler,...V.konular.map(k=>k[0]+k[3].join())])for(let i=0;i<t.length;i++)h=h*33^t.charCodeAt(i);return (h>>>0).toString(36)})();
  return {surum,K,KONU,KADEME,KATLAR:[...new Set(K.map(k=>k.kat))],sade,cevaplar,dene,puan,sorular,zar};
})();
if(typeof module!=='undefined') module.exports=Motor;
