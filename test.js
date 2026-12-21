// node test.js : bütün konuları ve puanlamayı sınar
require('./veri.js');const M=require('./motor.js'),A=require('assert');let c=0;
const T0=Date.now();
for(const k of M.K){const {ad,h}=M.cevaplar(k.id);A(ad.length>=9,k.id+' az: '+ad.length);
  for(const x of ad.slice(0,40)){const r=M.dene(k.id,x);A(r,k.id+' kabul edilmedi: '+x);A(r.metre>=5&&r.metre<=150);c++}}
A.deepEqual(M.sorular('ABC123',50),M.sorular('ABC123',50));A.notDeepEqual(M.sorular('ABC123',7),M.sorular('ABC124',7));
for(const z of['kolay','normal','zor'])for(const k of [[],...M.KATLAR.map(x=>[x])]){if(M.K.some(t=>(!k.length||k.includes(t.kat))&&(z==='kolay'?t.kolay:z==='zor'?!t.kolay:1)))A.equal(M.sorular('x',30,{kat:k,zorluk:z}).length,30)}
A.equal(new Set(M.sorular('tekrar',40)).size,40);
const D=[['il','istanbul','İstanbul'],['il','ISPARTA','Isparta'],['il','antep','Gaziantep'],['il','diyarbakr','Diyarbakır'],['meyve','cilek','Çilek'],['meyve','ahudutu','Ahududu'],['osmanlipadisah','fatih','Fatih sultan mehmet'],['osmanlipadisah','4. Murat',null],['osmanlipadisah','II. Abdülhamit',null],['ulke','ABD','Amerika Birleşik Devletleri'],['atasozu','Damlaya damlaya göl olur.','Damlaya damlaya göl olur'],['k-pal','kayak','Kayak'],['fizikci','einstein','Albert Einstein']];
for(const [k,y,b] of D){const r=M.dene(k,y);A(r,k+': '+y);if(b)A.equal(r.ad.toLocaleLowerCase('tr'),b.toLocaleLowerCase('tr'));else console.log(y,'→',r.ad)}
for(const [k,y] of [['il','paris'],['meyve','masa'],['k-pal','elma'],['renk','xx']])A(!M.dene(k,y),k+' kabul etti: '+y);
console.log('tamam:',M.K.length,'soru,',c,'cevap denendi,',Date.now()-T0,'ms; kategoriler:',M.KATLAR.map(x=>x+' '+M.K.filter(k=>k.kat===x).length).join(', '));
