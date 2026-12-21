// Deniz sahnesi: süngerci dalgıç ve kavanoz başlıklı kedisi. Bütün çizimler bu oyuna özel SVG'dir.
// Dıştaki <g> yeri belirler (JS), içteki <g class="..."> CSS ile oynar; ikisi birbirine karışmaz.
const Sahne=(()=>{
  const el=document.getElementById('sahne'), PX=5, az=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=[[0,'#35c9c1','#0fa3a8'],[120,'#12a5ab','#087f8b'],[350,'#087684','#065c6c'],[700,'#075566','#0a3f55'],[1200,'#0c3a52','#1b2947'],[2200,'#241f45','#170f2e']];
  const kar=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
  const renk=d=>{let i=R.findIndex(r=>r[0]>d);if(i<0)return R.at(-1).slice(1);const a=R[i-1],b=R[i],t=(d-a[0])/(b[0]-a[0]);return[kar(a[1],b[1],t),kar(a[2],b[2],t)]};
  const goz=(x,y,r=5)=>`<g class="kirp"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+r*.2}" cy="${y}" r="${r*.58}" fill="#08313a"/><circle cx="${x+r*.4}" cy="${y-r*.25}" r="${r*.2}" fill="#fff"/></g>`;
  const balik=(c,k)=>`<g fill="${c}"><path class="kuyruk" d="M-26 0-50-16-44 0-50 16Z"/><path d="M-32 0C-18-24 16-22 32 0 16 22-18 24-32 0Z"/><path d="M-32 0C-18 24 16 22 32 0 12 10-14 10-32 0Z" fill="${k}"/><path class="yuzgec" d="M-4 4-16 16 2 12Z" fill="${k}"/>${goz(16,-4)}<circle cx="19" cy="5" r="3" fill="#fff" opacity=".35"/></g>`;
  const S={
    sari:balik('#ffc83d','#e79a1c'),mercan:balik('#ff7a5c','#d94a35'),gumus:balik('#d8f3ee','#9fcfd0'),
    kaplumbaga:`<path class="yuzgec" d="M-14 8-34 34-2 14Z" fill="#a9bd5a"/><path class="yuzgec" d="M12 8 30 34 26 6Z" fill="#a9bd5a"/><ellipse cx="50" cy="-2" rx="15" ry="12" fill="#a9bd5a"/><path d="M-38 6C-32-30 28-32 40 6Z" fill="#7a9a3a"/><path d="M-14-16-4-4-14 4M10-18 4-4 14 4" stroke="#5c7a28" stroke-width="3" fill="none"/><path d="M-38 6C-10 14 20 14 40 6 22 22-22 22-38 6Z" fill="#dcd28a"/>${goz(54,-5,4)}<path d="M52 4q5 3 9-1" stroke="#5c7a28" stroke-width="2" fill="none"/>`,
    denizana:`<g class="salin"><path d="M-14 2q-8 22 2 44M-4 4q8 22-2 50M8 2q-6 24 6 42" fill="none" stroke="#ffd3de" stroke-width="5" stroke-linecap="round"/></g><path d="M-28 2C-28-38 28-38 28 2 18 10 11 0 0 8-11 0-18 10-28 2Z" fill="#ffb3c7"/>${goz(-9,-10,4)}${goz(9,-10,4)}<path d="M-3-3q3 3 6 0" stroke="#a83a60" stroke-width="2" fill="none"/>`,
    amfora:`<g transform="rotate(24)"><path d="M-11-35C-34-34-30-12-21-10M11-35C34-34 30-12 21-10" fill="none" stroke="#c8643b" stroke-width="6"/><path d="M-10-40H10V-28C30-16 24 22 0 44-24 22-30-16-10-28Z" fill="#c8643b"/><path d="M4-28C30-16 24 22 0 44 12 16 14-10 4-28Z" fill="#9b4527"/><path d="M-23-8Q0 0 23-8" stroke="#f3c99a" stroke-width="4" fill="none"/></g><g class="cee">${balik('#ff7a5c','#d94a35').replace('<g','<g transform="translate(20 -44) scale(.42)"')}</g>`,
    ahtapot:`<g class="salin" fill="none" stroke="#c23f77" stroke-width="10" stroke-linecap="round"><path d="M-20-2q-22 14-14 34M-8 0q-10 20-2 40M8 0q10 20 4 40M20-2q22 12 14 32"/></g><path d="M-26 4C-38-50 38-50 26 4Z" fill="#d9548a"/>${goz(-9,-14,7)}${goz(9,-14,7)}<ellipse cy="-1" rx="4" ry="3" fill="#8b2450"/>`,
    fener:`<path class="kuyruk" d="M-34 0-58-18-52 16Z" fill="#54407f"/><path d="M-40 2C-34-34 24-36 36-4L20 4 36 14C18 36-28 34-40 2Z" fill="#54407f"/><path d="M20 4 36-3 30 4 36 13Z" fill="#fff"/>${goz(12,-12,7)}<path d="M4-28Q22-58 40-34" stroke="#8c78b8" stroke-width="3" fill="none"/><circle class="yan" cx="41" cy="-32" r="22" fill="#e9ffb0" opacity=".25"/><circle cx="41" cy="-32" r="7" fill="#f4ffc9"/>`};
  // Her nadirlik kademesinin ganimeti
  const GANIMET=[
    '<path d="M-17 6C-20-10 8-20 18-4 24 14-10 20-17 6Z" fill="#a9b8b2"/><path d="M-17 6C-6 10 10 8 18-4 24 14-10 20-17 6Z" fill="#7d9089"/>',
    '<path d="M0 16C-26 10-24-14 0-18 24-14 26 10 0 16Z" fill="#ff9d86"/><path d="M0 16V-17M0 16-12-13M0 16 12-13" stroke="#d45f48" stroke-width="3" fill="none"/>',
    '<path d="M0-21 6-7 21-6 10 4 14 19 0 11-14 19-10 4-21-6-6-7Z" fill="#ff7a5c" stroke="#ff7a5c" stroke-width="6" stroke-linejoin="round"/><circle cx="-4" cy="-1" r="2"/><circle cx="5" cy="-1" r="2"/>',
    '<path d="M-20 6C-26-10-10-22 2-18 18-24 28-4 18 8 14 22-16 22-20 6Z" fill="#ffcf4d"/><g fill="#d89a22"><circle cx="-8" cy="-2" r="4"/><circle cx="6" cy="-8" r="3"/><circle cx="4" cy="7" r="4"/><circle cx="14" cy="0" r="2.5"/></g>',
    '<path d="M-24 4C-20 24 20 24 24 4Z" fill="#c9a4e8"/><path d="M-24 2C-24-24 24-24 24 2 10-8-10-8-24 2Z" fill="#e6cdf7"/><circle cy="2" r="9" fill="#fffaf0"/><circle cx="-3" cy="-1" r="3" fill="#fff"/><path d="M4 8A9 9 0 0 0 9 2" stroke="#d9c8b0" stroke-width="2" fill="none"/>',
    '<path d="M-26 0H26V22H-26Z" fill="#9a5a2c"/><path d="M-26 0C-26-24 26-24 26 0Z" fill="#c27a3f"/><path d="M-22 0Q-12-12-4-3 4-14 12-4 18-9 22 0Z" fill="#ffd85a"/><path d="M-26 0H26M-14 0V22M14 0V22" stroke="#ffd85a" stroke-width="4"/><circle cy="7" r="5" fill="#fff1b8"/>'];
  const dalgic=`<g class="suz"><g class="takla" id="takla">
    <g class="bacak"><path d="M-20 22-20 58H-3V22Z" fill="#d8a066"/><path d="M-26 55H-2V68H-28Z" fill="#5d4636"/></g><g class="bacak iki"><path d="M3 22V58H20L18 22Z" fill="#b37c48"/><path d="M2 55H25L28 68H2Z" fill="#4c382b"/></g>
    <g class="kolsol"><path d="M-20-4-44 16-36 28-15 14Z" fill="#e6b27a"/><circle cx="-41" cy="23" r="8" fill="#8c5a3a"/></g>
    <path d="M-24-6H24L20 30H-20Z" fill="#e6b27a"/><path d="M8-6H24L20 30H10Z" fill="#c08a54"/><path d="M-21 24H21V31H-21Z" fill="#5d4636"/><path d="M-4 23H5V32H-4Z" fill="#ffd85a"/>
    <g class="kolsag"><path d="M20-4 46 12 40 24 14 14Z" fill="#d9a267"/><circle cx="45" cy="19" r="8" fill="#8c5a3a"/><path d="M46 20q22 4 18 26-20 14-34-2-2-20 16-24Z" fill="#ffcf4d"/><g fill="#d89a22"><circle cx="42" cy="34" r="3"/><circle cx="54" cy="32" r="3"/><circle cx="48" cy="43" r="3"/></g></g>
    <path d="M-28-6Q0-18 28-6L24 6H-24Z" fill="#c98f2c"/><g class="kafa"><circle cy="-36" r="31" fill="#e6b13f"/><path d="M12-64A31 31 0 0 1 4-5 48 48 0 0 0 12-64Z" fill="#b87a20"/><path d="M-20-55A26 26 0 0 0-26-36" stroke="#fff1b8" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#8d5c18"><circle cx="-26" cy="-22" r="2.5"/><circle cx="26" cy="-22" r="2.5"/><circle cy="-61" r="2.5"/></g>
    <circle cy="-34" r="21" fill="#8d5c18"/><circle cy="-34" r="17" fill="#bdf0ec"/><g fill="#ff9d86" opacity=".7"><circle cx="-11" cy="-28" r="3.5"/><circle cx="11" cy="-28" r="3.5"/></g><g class="normal">${[-6,6].map(x=>`<g class="kirp"><ellipse cx="${x}" cy="-36" rx="3" ry="4" fill="#08313a"/><circle cx="${x+1}" cy="-38" r="1.2" fill="#fff"/></g>`).join('')}<path d="M-4-25q4 4 8 0" stroke="#08313a" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>
    <g class="mutlu"><path d="M-10-35q4-6 8 0M2-35q4-6 8 0" stroke="#08313a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-6-28H6Q4-19 0-19T-6-28Z" fill="#b8323a"/></g><g class="uzgun"><path d="M-10-38l7 4-7 3M10-38l-7 4 7 3" stroke="#08313a" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cy="-24" r="3" fill="#08313a"/></g>
    <path d="M-9-30q5-5 9 0 4-5 9 0" stroke="#5b3216" stroke-width="3.6" fill="none" stroke-linecap="round"/></g></g></g>`;
  const kedi=`<g class="suz geri"><g class="takla" id="ktakla"><path class="kkuyruk" d="M-22 14Q-50 14-44-10" stroke="#f0913d" stroke-width="9" fill="none" stroke-linecap="round"/><g class="pati"><path d="M-16 20-22 36M-4 22-6 38" stroke="#f0913d" stroke-width="9" stroke-linecap="round"/></g><g class="pati iki"><path d="M10 20 14 36M20 16 30 30" stroke="#fff4dc" stroke-width="9" stroke-linecap="round"/></g><ellipse cy="12" rx="27" ry="16" fill="#f0913d"/><path d="M-14-2-12 12M-3-4-2 10" stroke="#c8642a" stroke-width="5" stroke-linecap="round"/>
    <g class="kafa"><g transform="translate(24 -12)"><path d="M-18-8-19-28-5-19ZM18-8 19-28 5-19Z" fill="#f0913d"/><path d="M-15-12-15-22-8-17ZM15-12 15-22 8-17Z" fill="#ffc2ad"/><ellipse rx="20" ry="17" fill="#f0913d"/><path d="M0-17V-9M-7-16-5-10M7-16 5-10" stroke="#c8642a" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="7" rx="10" ry="7" fill="#fff4dc"/><path d="M-3 2H3L0 6Z" fill="#d94a5c"/><g class="normal">${goz(-9,-2,5)}${goz(9,-2,5)}<path d="M-5 8q2.500 3 5 0 2.500 3 5 0" stroke="#6b3018" stroke-width="1.8" fill="none"/></g><g class="mutlu"><path d="M-14-1q5-7 10 0M4-1q5-7 10 0" stroke="#08313a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-4 8H4Q3 14 0 14T-4 8Z" fill="#b8323a"/></g><g class="uzgun"><ellipse cx="-9" cy="-1" rx="5" ry="6.500" fill="#08313a"/><ellipse cx="9" cy="-1" rx="5" ry="6.500" fill="#08313a"/><circle cx="-7" cy="-4" r="2" fill="#fff"/><circle cx="11" cy="-4" r="2" fill="#fff"/><path d="M-4 11q4-4 8 0" stroke="#6b3018" stroke-width="2" fill="none"/></g>
    <circle r="30" cy="-4" fill="#d9fbf6" opacity=".25"/><circle r="30" cy="-4" fill="none" stroke="#e9fffb" stroke-width="3"/><path d="M-20-18A26 26 0 0 1-8-28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-18 21H18V28H-18Z" fill="#e8402f"/></g></g></g></g>`;
  const marti='<g class="marti"><path d="M-22-8Q-10-18 0 0 10-18 22-8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
  el.innerHTML=`<svg><defs><linearGradient id="su" x2="0" y2="1"><stop id="s1"/><stop id="s2" offset="1"/></linearGradient><linearGradient id="gok" x2="0" y2="1"><stop stop-color="#ffd9a3"/><stop offset="1" stop-color="#fff0cf"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#su)"/><g id="isin" fill="#fff" opacity=".09"></g><g id="canli"></g><g id="yuzey"></g><path id="hortum" fill="none" stroke="#6b2f22" stroke-width="5"/><g id="kab" fill="#fff"></g><g id="ked">${kedi}</g><g id="dal">${dalgic}</g><g id="efekt"></g></svg>`;
  const q=i=>el.querySelector('#'+i),NS='http://www.w3.org/2000/svg',yeni=(ic,sinif)=>{const g=document.createElementNS(NS,'g');g.innerHTML=ic;if(sinif)g.setAttribute('class',sinif);return g};
  let W=1,H=1,d=0,h=0,cal=0,yer=[0,0],ruh=0; const canli=new Map();
  const r=n=>{const x=Math.sin(n*127.1+3.3)*43758.5453;return x-Math.floor(x)};
  function boy(){W=el.clientWidth;H=el.clientHeight;const u=Math.min(1.25,Math.max(.7,W/900));
    for(const c of canli.values())c.g.remove();canli.clear();
    q('isin').innerHTML=[.08,.3,.55,.8].map((x,i)=>`<path d="M${W*x} 0h${50+i*14}l${-W*.14} ${H}h${-150}Z"/>`).join('');
    const dalga=Array.from({length:Math.ceil(W/60)+3},()=>'q15-14 30 0t30 0').join('');
    q('yuzey').innerHTML=`<rect y="${-H}" width="${W}" height="${H+4}" fill="url(#gok)"/><circle cx="${W*.86}" cy="-78" r="34" fill="#ff8a5c"/><path d="M0 0V-30Q${W*.1}-78 ${W*.2}-40T${W*.42} 0Z" fill="#9cc3b0"/><path d="M${W*.62} 0Q${W*.74}-54 ${W*.86}-26T${W}-44V0Z" fill="#b7d3bd"/><g transform="translate(${W*.2} -92)">${marti}</g><g transform="translate(${W*.7} -72) scale(.7)">${marti}</g><g class="dalga"><path d="M-60 0${dalga}V30H-60Z" fill="#7fe0d6"/></g><g transform="translate(${W*.5-60*u} 0) scale(${u})"><g class="tekne"><path d="M-92-26Q0-6 100-34L78 14H-66Z" fill="#fff4dc"/><path d="M-80-8Q0 8 88-14L78 14H-66Z" fill="#e8402f"/><path d="M-10-20V-112" stroke="#6b4428" stroke-width="6"/><path d="M-4-108Q58-70 62-34L-4-28Z" fill="#fffaf0"/><path d="M-4-108Q30-66 28-31L-4-28Z" fill="#ecd9b4"/><path d="M-16-100-66-32-16-28Z" fill="#fffaf0"/><path class="bayrak" d="M-10-112-38-104-10-96Z" fill="#e8402f"/></g></g><g class="dalga iki"><path d="M-60 8${dalga}V34H-60Z" fill="#35c9c1"/></g>`;ciz()}
  function ciz(){
    const oyun=!!document.querySelector('main.oyun'),ey=Math.max(116,H*.2),sy=Math.min(ey-26,122)-d*PX,y=Math.max(d<1&&!oyun?sy+92:Math.max(ey+20,150),sy+92),dx=W*.5,o=W<600?.78:1,[a,b]=renk(d);
    q('s1').setAttribute('stop-color',a);q('s2').setAttribute('stop-color',b);document.body.style.background=b;
    q('isin').style.opacity=Math.max(0,.1-d/6000);
    q('yuzey').style.display=sy<-60?'none':'';q('yuzey').setAttribute('transform',`translate(0 ${sy})`);
    q('dal').setAttribute('transform',`translate(${dx} ${y}) scale(${o})`);
    q('ked').setAttribute('transform',`translate(${dx-Math.min(150,W*.29)} ${y+6}) scale(${o})`);
    q('kab').setAttribute('transform',`translate(${dx+30*o} ${y-60*o})`);
    q('hortum').setAttribute('d',`M${dx-6} ${y-62*o}C${dx-34} ${y-120} ${dx+34} ${(y+sy)/2-40} ${dx-20} ${Math.max(sy,-60)}`);
    yer=[dx,y,o];
    const n0=Math.max(0,Math.floor(d*PX/170)-2),n1=Math.floor(d*PX/170)+Math.ceil(H/170)+2;
    for(const [k,c] of canli) if(c.n<n0||c.n>=n1){c.g.remove();canli.delete(k)}
    for(let n=n0;n<n1;n++) for(const j of [0,1]){const k=n*2+j; let c=canli.get(k);
      if(!c){const m=n*170/PX,T=m<120?['sari','mercan','gumus']:m<350?['sari','kaplumbaga','gumus','amfora']:m<800?['denizana','amfora','ahtapot','gumus']:['fener','denizana','ahtapot'],t=T[r(n*5+j)*T.length|0],sabit=['amfora','denizana','ahtapot'].includes(t);
        const g=yeni(`<g class="${sabit?'yayl':'yuz'}" style="animation-duration:${(sabit?3:9)+r(k)*5}s;animation-delay:-${(r(k+.5)*9).toFixed(1)}s"><g transform="scale(${(.7+r(n*3+j)*.55).toFixed(2)})">${S[t]}</g></g>`);
        c={g,n,x:(j?.72:.05)*W+r(n*2+j)*W*.22,y:n*170+r(n+j*9)*90};canli.set(k,c);q('canli').append(g)}
      c.g.setAttribute('transform',`translate(${c.x|0} ${(sy+110+c.y)|0})`)}
  }
  q('kab').innerHTML=[0,1,2,3].map(i=>`<circle class="kabar" style="animation-delay:-${i*.7}s" cx="${i%2*9}" r="${7-i}"/>`).join('');
  function yuru(){d+=(h-d)*.07;if(Math.abs(h-d)<.3){d=h;cal=0;el.classList.remove('dalis')}else cal=requestAnimationFrame(yuru);ciz()}
  const duygu=(ad,ms)=>{el.classList.remove('sevin','uzul','sasir');void el.offsetWidth;el.classList.add(ad);clearTimeout(ruh);ruh=setTimeout(()=>el.classList.remove(ad),ms)};
  function sac(ic,n,yay){const [x,y,o]=yer;for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI*2,g=yeni(`<g class="sac" style="--x:${Math.cos(t)*yay|0}px;--y:${Math.sin(t)*yay*.7|0}px;animation-delay:${i%3*50}ms">${ic(i)}</g>`);g.setAttribute('transform',`translate(${x} ${y-10}) scale(${o})`);q('efekt').append(g);setTimeout(()=>g.remove(),1300)}}
  // kademe 0-5: doğru cevap, 'yanlis': listede yok, 'bos': süre doldu
  function tepki(k){
    if(az){duygu(typeof k==='number'?'sevin':'uzul',1500);return}
    if(k==='yanlis')return duygu('sasir',700);
    if(k==='bos'){duygu('uzul',2200);return sac(i=>`<circle r="${5+i%3*3}" fill="#fff" opacity=".7"/>`,9,90)}
    duygu('sevin',2600);el.style.setProperty('--tur',k>=4?'720deg':k>=2?'360deg':'0deg');
    const [x,y,o]=yer,g=yeni(`<g class="ganimet"><g transform="scale(1.35)">${GANIMET[k]}</g></g>`);g.setAttribute('transform',`translate(${x+Math.min(140,W*.29)} ${y-4}) scale(${o})`);q('efekt').append(g);setTimeout(()=>g.remove(),2600);
    if(k>1)sac(i=>`<path d="M0-9 2.500-2.500 9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500Z" fill="${['#fff1b8','#ff9d86','#fff'][i%3]}" transform="scale(${1+k*.12})"/>`,4+k*3,80+k*14);
  }
  const oz=new ResizeObserver(boy);oz.observe(el);boy();
  return {dalgic,git(m){h=Math.max(0,m);if(az){d=h;ciz()}else if(!cal){if(Math.abs(h-d)>4)el.classList.add('dalis');cal=requestAnimationFrame(yuru)}},ciz,tepki};
})();
