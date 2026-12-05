(function(){
var d=document,R='lb_read',P='lb_prog';
function get(k,def){try{return JSON.parse(localStorage.getItem(k))||def}catch(e){return def}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var read=get(R,[]),prog=get(P,{});

// aparecer ao rolar
var els=[].slice.call(d.querySelectorAll('.rv'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.06,rootMargin:'0px 0px -4% 0px'});els.forEach(function(e){io.observe(e)})}else{els.forEach(function(e){e.classList.add('in')})}

// posters: lido e progresso
function paint(root){[].forEach.call((root||d).querySelectorAll('.poster[data-slug]'),function(c){var s=c.dataset.slug;
  if(read.indexOf(s)>-1){c.classList.add('read')}
  else if(prog[s]>.04){c.classList.add('prog');var u=c.querySelector('.p-prog u');if(u)u.style.width=Math.round(prog[s]*100)+'%'}})}
paint();

// continue de onde parou
var cont=d.getElementById('continue');
if(cont){var box=cont.querySelector('.hscroll'),seen={};
  [].forEach.call(d.querySelectorAll('.row .poster[data-slug]'),function(c){var s=c.dataset.slug;
    if(!seen[s]&&read.indexOf(s)<0&&prog[s]>.04&&prog[s]<.95){seen[s]=1;var n=c.cloneNode(true);n.classList.add('in');box.appendChild(n)}});
  if(box.children.length)cont.hidden=false}

// sequência (contador de lidos)
var st=d.getElementById('st-n');if(st)st.textContent=read.length;

// filtro por tema (Explorar)
var chips=d.querySelectorAll('.chips .chip'),list=d.getElementById('list');
function filter(v){[].forEach.call(chips,function(c){c.classList.toggle('on',(c.dataset.verb||'')===v)});
  var n=0;[].forEach.call(list.querySelectorAll('.poster'),function(c){var ok=!v||(c.dataset.verbs||'').indexOf(v)>-1;c.style.display=ok?'':'none';if(ok)n++});
  var e=d.getElementById('empty');if(e)e.hidden=n>0}
if(list){filter(new URLSearchParams(location.search).get('v')||'');
  [].forEach.call(chips,function(c){c.addEventListener('click',function(ev){ev.preventDefault();var v=c.dataset.verb||'';history.replaceState(null,'',v?'?v='+v:location.pathname);filter(v)})})}

// contadores animados
function count(el){var t=el.textContent,m=t.match(/[\d.,]+/);if(!m)return;var raw=m[0],dec=raw.indexOf(',')>-1?raw.split(',')[1].length:0,
  val=parseFloat(raw.replace(/\./g,'').replace(',','.')),t0=null,pre=t.slice(0,m.index),suf=t.slice(m.index+raw.length);
  function f(n){return n.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})}
  function step(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1200),e=1-Math.pow(1-k,3);el.textContent=pre+f(val*e)+suf;if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step)}
if('IntersectionObserver' in window){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(e.target.querySelectorAll('b'),count);co.unobserve(e.target)}})},{threshold:.4});
  [].forEach.call(d.querySelectorAll('.figstats, .sbar'),function(x){co.observe(x)})}
// copiar prompt
[].forEach.call(d.querySelectorAll('.prompt'),function(b){var btn=b.querySelector('.copy'),pre=b.querySelector('pre');
  pre.addEventListener('click',function(){b.classList.add('open')});
  btn.addEventListener('click',function(){var t=pre.textContent;
    function ok(){btn.textContent='Copiado ✓ Agora cole na sua IA';btn.classList.add('ok');setTimeout(function(){btn.textContent='Copiar prompt';btn.classList.remove('ok')},2600)}
    if(navigator.clipboard){navigator.clipboard.writeText(t).then(ok,fb)}else fb();
    function fb(){var a=d.createElement('textarea');a.value=t;d.body.appendChild(a);a.select();try{d.execCommand('copy');ok()}catch(e){}d.body.removeChild(a)}})});
// leitura
var art=d.querySelector('.art[data-slug]'),bar=d.querySelector('.progress i');
if(art&&bar){var slug=art.dataset.slug,done=read.indexOf(slug)>-1,un=d.getElementById('upnext'),closed=false,last=0;
  if(un){un.querySelector('.un-x').addEventListener('click',function(){closed=true;un.classList.remove('show');setTimeout(function(){un.hidden=true},400)})}
  var toc=[].slice.call(d.querySelectorAll('.toc a[data-c]'));
  function upd(){var r=art.getBoundingClientRect(),h=r.height-innerHeight*.5,p=Math.max(0,Math.min(1,(-r.top+innerHeight*.25)/Math.max(h,1)));
    bar.style.width=(p*100)+'%';
    if(p>last+.03||p>=.95){last=p;if(!done){prog[slug]=Math.max(prog[slug]||0,p);set(P,prog)}}
    toc.forEach(function(a){var t=d.getElementById(a.dataset.c);if(t&&t.getBoundingClientRect().top<innerHeight*.6)a.classList.add('seen')});
    if(p>=.95&&!done){done=true;if(read.indexOf(slug)<0){read.push(slug);set(R,read)}delete prog[slug];set(P,prog);
      var n=d.getElementById('done-n');if(n)n.textContent=read.length+(read.length>1?' casos lidos. Bora para o próximo.':' caso lido. Bora para o próximo.');
      if(st)st.textContent=read.length;var dn=d.getElementById('done');if(dn)dn.classList.add('in')}
    if(un&&!closed){var show=p>=.8;if(show){un.hidden=false;requestAnimationFrame(function(){un.classList.add('show')})}else{un.classList.remove('show')}}}
  addEventListener('scroll',upd,{passive:true});upd()}
})();

/* menu aparece só depois de rolar um pouco */
(function(){var t=document.querySelector('.tabbar');if(!t)return;
function f(){var y=window.scrollY||0;t.classList.toggle('on',y>140)}
f();window.addEventListener('scroll',f,{passive:true})})();
(function(){var s=document.querySelector('.shelf');if(!s)return;
function open(id){document.querySelectorAll('.bdet').forEach(function(d){d.hidden=d.id!=='d-'+id});
document.querySelectorAll('.sbook').forEach(function(b){b.classList.toggle('on',b.dataset.bk===id)});
var h=document.querySelector('.bhint');if(h)h.hidden=!!id}
s.addEventListener('click',function(e){var a=e.target.closest('.sbook');if(!a)return;e.preventDefault();open(a.dataset.bk);history.replaceState(null,'','#'+a.dataset.bk)});
var h=location.hash.slice(1);if(h)open(h)})();
