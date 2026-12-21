// Yarış görünümü: bütün oyuncular yan yana, tekneden sarkan hortumlarıyla kendi derinliklerinde.
const Yaris=(()=>{
  const el=document.getElementById('yaris'),NS='http://www.w3.org/2000/svg';
  const RENK=[['#e8402f','#a82619'],['#ffc83d','#c98f1c'],['#8c5fd0','#5f3b9c'],['#ff8fb3','#cf557f'],['#f3f7f5','#a9bdb9'],['#7bc043','#4d8a22'],['#3f7fe0','#2453a3'],['#f0913d','#b5611b']];
  const dalgic=i=>{const [a,b]=RENK[i%8];return Sahne.dalgic.replace(/ id="\w+"/g,'').replace(/#(e6b13f|e6b27a|d8a066|d9a267)/g,a).replace(/#(b87a20|c98f2c|c08a54|b37c48)/g,b)};
  const tac='<path d="M-20 0-25-24-11-13 0-31 11-13 25-24 20 0Z" fill="#ffd85a" stroke="#b87a20" stroke-width="3" stroke-linejoin="round"/><circle cy="-7" r="3.500" fill="#e8402f"/>';
  let L=[],anahtar='',W=0,H=0;const g=new Map();
  const metin=(y,b)=>{const t=document.createElementNS(NS,'text');t.setAttribute('y',y);t.setAttribute('text-anchor','middle');t.setAttribute('font-size',b);return t};
  function kur(){
    W=el.clientWidth;H=el.clientHeight;g.clear();
    const dalga=Array.from({length:Math.ceil(W/60)+3},()=>'q15-10 30 0t30 0').join('');
    el.innerHTML=`<svg width="${W}" height="${H}"><rect width="${W}" height="46" fill="#fff0cf"/><g class="hatlar"></g><g class="hortumlar"></g><g class="oyuncu"></g><g class="tekneler"></g><g class="dalga"><path d="M-60 44${dalga}V58H-60Z" fill="#7fe0d6"/></g></svg>`;
    const n=L.length,sol=44,en=(W-sol)/n,o=Math.min(.68,en/118),kat=s=>el.querySelector(s);
    L.forEach((p,i)=>{
      const x=sol+en*(i+.5),h=document.createElementNS(NS,'rect'),d=document.createElementNS(NS,'g'),t=document.createElementNS(NS,'g');
      h.setAttribute('width',4);h.setAttribute('x',-2);h.setAttribute('height',1);h.setAttribute('fill','#6b2f22');h.setAttribute('class','kay');
      d.setAttribute('class','kay');d.innerHTML=`<g class="ruh"><g transform="scale(${o})">${dalgic(p.renk)}<g class="tac" transform="translate(0 -70)">${tac}</g></g></g>`;
      const ad=metin(72*o+15,Math.max(12,Math.min(16,en/5.500))),m=metin(72*o+33,Math.max(13,Math.min(20,en/4.500)));m.setAttribute('class','m');d.append(ad,m);
      t.setAttribute('transform',`translate(${x} 40) scale(${Math.min(.8,en/90)})`);t.innerHTML=`<g class="tekne"><path d="M-34-12Q0-3 34-12L26 6H-24Z" fill="${RENK[p.renk%8][0]}"/><path d="M-34-12Q0-3 34-12L32-7Q0 2-32-7Z" fill="#fff4dc"/></g>`;
      kat('.hortumlar').append(h);kat('.oyuncu').append(d);kat('.tekneler').append(t);g.set(p.no,{x,h,d,ad,m,o,en});
    });
  }
  // liste: [{no,ad,renk,m,bagli,durum}]
  function ciz(liste){
    if(liste)L=liste;const a=L.map(p=>p.no+':'+p.renk).join()+el.clientWidth+'x'+el.clientHeight;
    if(!L.length||!el.clientWidth)return;if(a!==anahtar){anahtar=a;kur()}
    const enM=Math.max(...L.map(p=>p.m)),tavan=Math.max(200,enM*1.05),o0=g.get(L[0].no).o,ust=54+72*o0,alt=H-72*o0-40,yer=m=>ust+m/tavan*(alt-ust),adim=tavan>1600?500:tavan>700?200:100;
    let s='';for(let m=adim;m<=tavan;m+=adim){const y=yer(m)|0;s+=`<path d="M0 ${y}H${W}" stroke="#fff" stroke-opacity=".22" stroke-dasharray="5 7"/><text x="6" y="${y-4}" font-size="13">${m} m</text>`}
    el.querySelector('.hatlar').innerHTML=s;
    for(const p of L){const q=g.get(p.no),y=yer(p.m),k=Math.max(3,Math.floor(q.en/8.500));
      q.d.style.transform=`translate(${q.x}px,${y}px)`;q.h.style.transform=`translate(${q.x}px,38px) scale(1,${Math.max(1,y-38-62*q.o)})`;
      q.d.style.opacity=p.bagli?1:.4;q.ad.textContent=(p.durum==='bitti'?'✓ ':'')+(p.ad.length>k?p.ad.slice(0,k-1)+'…':p.ad);q.m.textContent=p.m.toLocaleString('tr-TR')+' m';
      q.d.querySelector('.tac').style.display=enM>0&&p.m===enM?'':'none'}
  }
  function duygu(no,ad){const r=g.get(no)?.d.querySelector('.ruh');if(!r)return;r.setAttribute('class','ruh');void r.getBoundingClientRect();r.setAttribute('class','ruh '+ad);setTimeout(()=>r.setAttribute('class','ruh'),2400)}
  const oz=new ResizeObserver(()=>ciz());oz.observe(el);
  return {ciz,duygu,RENK,goster(v){document.body.classList.toggle('odada',v);if(!v){L=[];anahtar='';el.innerHTML=''}}};
})();
