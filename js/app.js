(function(){
'use strict';
// ราคาและรายการทั้งหมดอยู่ใน js/prices.js
var G=CALC,mode=0,S={}; // mode: 0=ใส่ช่องเกราะ 1=ไม่ใส่, S=สิ่งที่เลือก
function cost(k,m){var p=PRICES[k];return Array.isArray(p)?p[m]:p;}
function fill(t,m){return String(t).replace(/\{(\w+)\}/g,function(_,k){return cost(k,m);});}

// เติมราคาใน index.html: data-price="key", "key:1" (ไม่ใส่ช่องเกราะ), "key*2" (คูณ)
[].slice.call(document.querySelectorAll('[data-price]')).forEach(function(el){
 var x=/^(\w+)(?::([01]))?(?:\*(\d+))?$/.exec(el.dataset.price),p=cost(x[1],+(x[2]||0))*(x[3]||1);
 el.textContent=p===0?'ฟรี':(el.dataset.prefix||'')+p+(el.dataset.suffix||'');
 if(el.classList.contains('price'))el.classList.toggle('free',p===0);
});

function seg(el,cb){el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var v=b.dataset.v;el.dataset.v=v;el.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.v===v));});cb(+v);});}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

// ตารางออปชั่น (สลับใส่/ไม่ใส่ช่องเกราะ)
var optList=document.getElementById('optList');
// ปุ่มดูตัวอย่าง: ขึ้นเฉพาะรายการที่มีคลิปใน PREVIEWS
function view(k,t){return PREVIEWS[k]?'<button type="button" class="view" data-view="'+k+'" data-title="'+esc(t)+'" aria-label="ดูตัวอย่าง '+esc(t)+'"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7-4.5z"/></svg>ดูตัวอย่าง</button>':'';}
function drawOpts(m){optList.innerHTML=OPTIONS.map(function(o){var p=cost(o.k,m),up=m===1&&p>cost(o.k,0);return '<li'+(o.sub?' class="sub"':'')+'><span>'+esc(o.t)+(o.isNew?'<span class="tag">ใหม่</span>':'')+(o.d?'<small>'+esc(fill(o.d,m))+'</small>':'')+view(o.k,o.t)+'</span><span class="price'+(up?' up':'')+'">'+(p===0?'ฟรี':p)+'</span></li>';}).join('');}
seg(document.getElementById('optSeg'),drawOpts);drawOpts(0);

// เครื่องคิดเลข
G.forEach(function(g){g.items.forEach(function(it){S[it.k]=it.on?1:0;});});
function price(it){return cost(it.k,mode);}
function ptxt(it){var p=price(it);return p===0?'ฟรี':p+(it.plus?'+':'');}
var NAME={};G.forEach(function(g){g.items.forEach(function(it){NAME[it.k]=it.t;});});
function missing(it){return [it.parent,it.need].filter(function(k){return k&&!S[k];});} // สิ่งที่ต้องเลือกก่อน
function desc(it){var w=missing(it);if(w.length)return 'ต้องเลือก '+w.map(function(k){return NAME[k];}).join(' และ ')+' ก่อน';var d=Array.isArray(it.d)?it.d[mode]:it.d;return d?fill(d,mode):'';}
var calcPage=1; // หน้าคำนวณที่เปิดอยู่: 1=แอดออน · ออปชั่น 2=งานอื่น
var form=document.getElementById('calcForm');
function drawForm(){
 var h='';
 G.forEach(function(g){
  if(g.page&&g.page!==calcPage)return;
  h+='<div class="grp"><h3>'+esc(g.h)+'</h3>';
  g.items.forEach(function(it){
   var d=desc(it),pr=ptxt(it);
   var off=missing(it).length>0;
   if(it.q){
    h+='<div class="it'+(off?' off':'')+'"><div class="nm"><span>'+esc(it.t)+'</span>'+(d?'<small>'+esc(d)+'</small>':'')+view(it.k,it.t)+'</div><span class="pr">'+(it.k==='tune'?'':pr)+'</span><span class="step"><button type="button" data-k="'+it.k+'" data-d="-1" aria-label="ลด '+esc(it.t)+'"'+(S[it.k]<=0?' disabled':'')+'>−</button><output>'+S[it.k]+'</output><button type="button" data-k="'+it.k+'" data-d="1" aria-label="เพิ่ม '+esc(it.t)+'"'+(off?' disabled':'')+'>+</button></span></div>';
   }else{
    h+='<div class="it'+(it.parent?' sub':'')+(off?' off':'')+'"><input class="ck" type="checkbox" id="c_'+it.k+'" data-k="'+it.k+'"'+(S[it.k]?' checked':'')+(off?' disabled':'')+'><div class="nm"><label for="c_'+it.k+'"><span>'+esc(it.t)+'</span>'+(d?'<small>'+esc(d)+'</small>':'')+'</label>'+view(it.k,it.t)+'</div><span class="pr"'+(pr==='ฟรี'?' style="color:var(--free)"':'')+'>'+pr+'</span></div>';
   }
  });
  h+='</div>';
 });
 [].slice.call(form.querySelectorAll('.grp')).forEach(function(x){x.remove();});
 form.insertAdjacentHTML('beforeend',h);
}
form.addEventListener('change',function(e){var k=e.target.dataset.k;if(!k)return;S[k]=e.target.checked?1:0;
 var dep=[];G.forEach(function(g){g.items.forEach(function(it){if(it.need===k||it.parent===k)dep.push(it.k);});});
 if(dep.length){if(!S[k])dep.forEach(function(d){S[d]=0;});drawForm();document.getElementById('c_'+k).focus({preventScroll:true});}
 update();});
form.addEventListener('click',function(e){var b=e.target.closest('button[data-k]');if(!b)return;var k=b.dataset.k;S[k]=Math.max(0,S[k]+(+b.dataset.d));drawForm();update();});

function lines(){
 var out=[];
 G.forEach(function(g){g.items.forEach(function(it){
  var n=S[it.k];if(!n)return;
  if(it.k==='tune'){if(n<2)return;out.push({t:'จูนรวม '+n+' แอดออน',v:(n-1)*price(it)});return;}
  var p=price(it);
  out.push({t:it.t+(it.q&&n>1?' ×'+n:''),v:p*(it.q?n:1),plus:it.plus,free:p===0});
 });});
 return out;
}
var sumList=document.getElementById('sumList'),tot=document.getElementById('total'),barT=document.getElementById('barTotal'),plusNote=document.getElementById('plusNote');
function update(){
 var L=lines(),t=0,plus=false;
 L.forEach(function(l){t+=l.v;if(l.plus)plus=true;});
 sumList.innerHTML=L.length?L.map(function(l){return '<li><span>'+esc(l.t)+'</span><span class="price'+(l.free?' free':'')+'">'+(l.free?'ฟรี':l.v+(l.plus?'+':''))+'</span></li>';}).join(''):'<li><span class="soft">ยังไม่ได้เลือก</span></li>';
 tot.textContent=t+(plus?'+':'');barT.textContent=t+(plus?'+':'');plusNote.hidden=!plus;
}
seg(document.getElementById('calcSeg'),function(m){mode=m;drawForm();update();});
drawForm();update();

function toast(msg){var el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove('show');},1800);}
document.getElementById('copyBtn').addEventListener('click',function(){
 var L=lines(),t=0,plus=false;L.forEach(function(l){t+=l.v;if(l.plus)plus=true;});
 var txt='สั่งแอดออน Sleepy ('+(mode?'ไม่ใส่ช่องเกราะ':'ใส่ช่องเกราะ')+')\n'+L.map(function(l){return '- '+l.t+' '+(l.free?'ฟรี':l.v+(l.plus?'+':'')+' บาท');}).join('\n')+'\nรวม '+t+(plus?'+':'')+' บาท';
 function done(){toast('คัดลอกแล้ว ส่งในแชทได้เลย');}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fallback);}else fallback();
 function fallback(){try{var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}catch(e){toast('คัดลอกไม่ได้');}}
});
document.getElementById('resetBtn').addEventListener('click',function(){Object.keys(S).forEach(function(k){S[k]=0;});G.forEach(function(g){g.items.forEach(function(it){if(it.on)S[it.k]=1;});});drawForm();update();});

// หน้าต่างคลิปตัวอย่าง (โหลดคลิปตอนกดดูเท่านั้น)
var dlg=document.getElementById('preview'),vid=dlg.querySelector('video');
document.addEventListener('click',function(e){var b=e.target.closest('[data-view]');if(!b)return;var f='media/'+PREVIEWS[b.dataset.view];
 document.getElementById('pvTitle').textContent=b.dataset.title;vid.poster=f+'.jpg';vid.src=f+'.mp4';dlg.showModal();
 var p=vid.play();if(p)p.catch(function(){});});
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('.close'))dlg.close();});
dlg.addEventListener('close',function(){vid.pause();vid.removeAttribute('src');vid.load();});

// หน้าแยกตามหมวด (#hash) · แถบยอดรวมล่างจอ (มือถือ) ซ่อนในหน้าคำนวณ
var bar=document.getElementById('bar'),pages=[].slice.call(document.querySelectorAll('[data-page]')),links=[].slice.call(document.querySelectorAll('.tabs a'));
function showCalc(n){calcPage=n;
 var pick=document.getElementById('calcPick');pick.dataset.v=n-1;
 [].slice.call(pick.querySelectorAll('a')).forEach(function(a,i){if(i===n-1)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.getElementById('calcSeg').hidden=n!==1;
 document.getElementById('pickNote').textContent=n===1?'แปลงโมเดล อนิเมชั่น Custom อาวุธ และจูน อยู่ที่ "งานอื่น" · ยอดรวมคิดรวมกันทั้งสองหน้า':'แปลงโมเดล · อนิเมชั่น · Custom · อาวุธ · จูน · ยอดรวมคิดรวมกันทั้งสองหน้า';
 drawForm();}
function route(){if(dlg.open)dlg.close();var id=(location.hash||'#home').slice(1);if(id==='calc'||id==='calc-more'){showCalc(id==='calc'?1:2);id='calc';}if(!document.querySelector('[data-page="'+id+'"]'))id='home';
 pages.forEach(function(p){p.classList.toggle('show',p.dataset.page===id);});
 links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id);});
 bar.classList.toggle('hide',id==='calc'||id==='home');window.scrollTo(0,0);}
window.addEventListener('hashchange',route);route();
})();
