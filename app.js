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
var st=d.getElementById('st-n');
function lidos(){var c=read.length;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('pith-t-')===0){var f=k.slice(7),t=+localStorage.getItem(k),n=+localStorage.getItem('pith-n-'+f);if(n&&t>=n-1&&read.indexOf(f.replace(/\.html$/,''))<0)c++}}}catch(e){}return c}
if(st)st.textContent=lidos();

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
      if(st)st.textContent=lidos();var dn=d.getElementById('done');if(dn)dn.classList.add('in')}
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

/* ===== toggle de idioma com bandeiras (BR / US / ES) + shimmer ===== */
(function(){
var K='pith-lang';
var FLAGS={
  pt:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#009c3b"/><polygon points="12,3 22,12 12,21 2,12" fill="#ffdf00"/><circle cx="12" cy="12" r="4.6" fill="#002776"/><path d="M7.8 11.4c2.8-.9 5.9-.5 8.5 1.1" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round"/></svg>',
  en:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#fff"/><path fill="#b22234" d="M0 0h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0z"/><rect width="12" height="12" fill="#3c3b6e"/><g fill="#fff"><circle cx="3" cy="3" r=".9"/><circle cx="6.5" cy="3" r=".9"/><circle cx="10" cy="3" r=".9"/><circle cx="4.7" cy="6" r=".9"/><circle cx="8.2" cy="6" r=".9"/><circle cx="3" cy="9" r=".9"/><circle cx="6.5" cy="9" r=".9"/><circle cx="10" cy="9" r=".9"/></g></svg>',
  es:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#aa151b"/><rect y="6" width="24" height="12" fill="#f1bf00"/><rect x="6.5" y="9.5" width="3.2" height="4.8" rx=".8" fill="#aa151b"/><rect x="7.4" y="10.6" width="1.4" height="2.4" fill="#f1bf00"/></svg>'
};
var TEXT={
  "Seu trabalho cabe em uma linha de prompt?":{en:"Does your job fit in one line of a prompt?",es:"¿Tu trabajo cabe en una línea de prompt?"},
  "12 movimentos para 2027, cada um com uma regra para levar.":{en:"12 moves for 2027, each with one rule to keep.",es:"12 movimientos para 2027, cada uno con una regla para llevar."},
  "Favor ou troca?":{en:"Favor or exchange?",es:"¿Favor o intercambio?"},
  "O que três posts do Uber ensinam sobre pedir indicação.":{en:"What three Uber posts teach about asking for referrals.",es:"Lo que tres publicaciones de Uber enseñan sobre pedir recomendaciones."},
  "Ler o Vol. 30":{en:"Read Vol. 30",es:"Leer el Vol. 30"},
  "Indicação":{en:"Referrals",es:"Recomendación"},

  'Início':{en:'Home',es:'Inicio'},
  'Volumes':{en:'Volumes',es:'Volúmenes'},
  'Livros':{en:'Books',es:'Libros'},
  'Sobre':{en:'About',es:'Acerca'},
  'Ver todos':{en:'See all',es:'Ver todos'},
  'Na fila':{en:'Up next',es:'En cola'},
  'Lucas Buarque · série Pith · © 2026':{en:'Lucas Buarque · Pith series · © 2026',es:'Lucas Buarque · serie Pith · © 2026'},
  'Meu espaço':{en:'My space',es:'Mi espacio'},
  'Fundador da IndiqAI':{en:'Founder of IndiqAI',es:'Fundador de IndiqAI'},
  'Escrevo aqui o que aprendo construindo negócios com IA, em casos curtos com uma ação para aplicar na mesma semana.':{en:'I write here about what I learn building businesses with AI, in short cases with one action to apply the same week.',es:'Escribo aquí lo que aprendo construyendo negocios con IA, en casos breves con una acción para aplicar la misma semana.'},
  'Negócios':{en:'Business',es:'Negocios'},
  'IA aplicada':{en:'Applied AI',es:'IA aplicada'},
  'Mestrando na UFRN':{en:'M.Sc. candidate at UFRN',es:'Maestrando en la UFRN'},
  'Sobre mim':{en:'About me',es:'Sobre mí'},
  'volumes':{en:'volumes',es:'volúmenes'},
  'livros':{en:'books',es:'libros'},
  'caso por semana':{en:'case per week',es:'caso por semana'},
  'O miolo dos negócios, um caso por vez.':{en:'The core of business, one case at a time.',es:'La esencia de los negocios, un caso a la vez.'},
  'Novo':{en:'New',es:'Nuevo'},
  'O que aprendi com o livro':{en:'What I learned from the book',es:'Lo que aprendí del libro'},
  'Multiplicar por 10 é mais fácil que dobrar':{en:'Growing 10x is easier than doubling',es:'Multiplicar por 10 es más fácil que duplicar'},
  '10x é mais fácil que 2x · Dan Sullivan':{en:'10x Is Easier Than 2x · Dan Sullivan',es:'10x es más fácil que 2x · Dan Sullivan'},
  'Estratégia':{en:'Strategy',es:'Estrategia'},
  'Dobrar o negócio parece mais realista do que multiplicar por dez. O livro defende exatamente o contrário.':{en:'Doubling your business sounds more realistic than growing it tenfold. The book argues the exact opposite.',es:'Duplicar el negocio parece más realista que multiplicarlo por diez. El libro defiende exactamente lo contrario.'},
  'Volumes anteriores':{en:'Previous volumes',es:'Volúmenes anteriores'},
  'Estudo de 2006 · fidelização':{en:'2006 study · loyalty',es:'Estudio de 2006 · fidelización'},
  'Quase o dobro terminou o cartão fidelidade':{en:'Nearly twice as many finished the loyalty card',es:'Casi el doble completó la tarjeta de fidelidad'},
  'Com 2 selos de graça: 34% contra 19%.':{en:'With 2 free stamps: 34% vs. 19%.',es:'Con 2 sellos gratis: 34% frente a 19%.'},
  'Fidelização':{en:'Loyalty',es:'Fidelización'},
  'A ideia da Amazon que cabe numa planilha':{en:'The Amazon idea that fits in a spreadsheet',es:'La idea de Amazon que cabe en una hoja de cálculo'},
  'Pense como a Amazon · John Rossman':{en:'Think Like Amazon · John Rossman',es:'Piensa como Amazon · John Rossman'},
  'Gestão':{en:'Management',es:'Gestión'},
  'Caso pessoal · IA':{en:'Personal case · AI',es:'Caso personal · IA'},
  'Uma IA organiza meu dia antes de eu acordar':{en:'An AI organizes my day before I wake up',es:'Una IA organiza mi día antes de que despierte'},
  'Ela ouve, descarta o ruído e entrega a lista de amanhã.':{en:'It listens, filters out the noise, and delivers tomorrow’s list.',es:'Escucha, descarta el ruido y entrega la lista de mañana.'},
  'Produtividade':{en:'Productivity',es:'Productividad'},
  'Caso de negócio · varejo':{en:'Business case · retail',es:'Caso de negocio · retail'},
  'Mensalidade de R$ 89. Receita de R$ 7 bilhões.':{en:'R$ 89/month fee. R$ 7 billion in revenue.',es:'Mensualidad de R$ 89. Ingresos de R$ 7 mil millones.'},
  'O segredo não é o preço.':{en:'The secret isn’t the price.',es:'El secreto no es el precio.'},
  'Varejo':{en:'Retail',es:'Retail'},
  'Estante':{en:'Bookshelf',es:'Estantería'},
  'Livros que moldam como eu penso':{en:'Books that shape how I think',es:'Libros que moldean cómo pienso'},
  'Projetos':{en:'Projects',es:'Proyectos'},
  'IndiqAI e o que já fundei':{en:'IndiqAI and what I’ve founded',es:'IndiqAI y lo que he fundado'},
  'Hábito':{en:'Habits',es:'Hábito'},
  'Plataformas':{en:'Platforms',es:'Plataformas'},
  'Toda semana':{en:'Every week',es:'Cada semana'},
  'Um caso novo no seu e-mail.':{en:'A new case in your inbox.',es:'Un caso nuevo en tu correo.'},
  'O que fez a empresa crescer e a ação para aplicar na mesma semana.':{en:'What made the company grow and the action to apply the same week.',es:'Qué hizo crecer a la empresa y la acción para aplicar la misma semana.'},
  'Assinar por RSS':{en:'Subscribe via RSS',es:'Suscribirse por RSS'},
  'E-mail chegando em breve.':{en:'Email newsletter coming soon.',es:'Newsletter por correo próximamente.'},
  'Um caso por semana. Cada um em poucas telas, com um treino no fim.':{en:'One case per week. Each in a few screens, with a practice prompt at the end.',es:'Un caso por semana. Cada uno en pocas pantallas, con un ejercicio al final.'},
  'Livros que moldam como eu penso. Toque num deles.':{en:'Books that shape how I think. Click on any of them.',es:'Libros que moldean cómo pienso. Toca cualquiera de ellos.'},
  'Escolha um livro na estante.':{en:'Choose a book from the shelf.',es:'Elige un libro de la estantería.'},
  'Citado em':{en:'Cited in',es:'Citado en'},
  'Ainda não citado em nenhum caso.':{en:'Not cited in a case yet.',es:'Aún no citado en ningún caso.'},
  'Colin Bryar e Bill Carr':{en:'Colin Bryar & Bill Carr',es:'Colin Bryar y Bill Carr'},
  'Dan Sullivan e Benjamin Hardy':{en:'Dan Sullivan & Benjamin Hardy',es:'Dan Sullivan y Benjamin Hardy'},
  'Como a Amazon organiza times e decisões a partir do cliente.':{en:'How Amazon organizes teams and decisions starting from the customer.',es:'Cómo Amazon organiza equipos y decisiones partiendo del cliente.'},
  'Usabilidade sem complicação: o produto bom é o que não faz o cliente pensar.':{en:'Effortless usability: a great product never makes the user think.',es:'Usabilidad sin complicaciones: el buen producto no hace pensar al cliente.'},
  'Pense como a Amazon':{en:'Think Like Amazon',es:'Piensa como Amazon'},
  '50 ideias e meia de quem construiu o Marketplace da Amazon. Curtas, diretas, aplicáveis.':{en:'50½ ideas from the executive who built Amazon Marketplace. Short, direct, actionable.',es:'50 ideas y media de quien construyó Amazon Marketplace. Cortas, directas, aplicables.'},
  '10x é mais fácil que 2x':{en:'10x Is Easier Than 2x',es:'10x es más fácil que 2x'},
  'Por que mirar um salto grande simplifica as decisões e tira o dono do operacional.':{en:'Why aiming for a big leap simplifies decisions and gets the founder out of daily operations.',es:'Por qué apuntar a un gran salto simplifica decisiones y saca al dueño de lo operativo.'},
  'O Almanaque de Naval Ravikant':{en:'The Almanack of Naval Ravikant',es:'El Almanaque de Naval Ravikant'},
  'Riqueza e felicidade em frases curtas. Um livro para ler e reler.':{en:'Wealth and happiness in short, sharp ideas. A book to read and reread.',es:'Riqueza y felicidad en frases cortas. Un libro para leer y releer.'},
  'Badges e certificações':{en:'Badges and certifications',es:'Badges y certificaciones'},
  'badges digitais':{en:'digital badges',es:'badges digitales'},
  'certificados':{en:'certificates',es:'certificados'},
  'lugar no mestrado':{en:"place in the master's program",es:'lugar en la maestría'},
  '10 semanas sobre solução de problemas, comunicação e adaptabilidade.':{en:'10 weeks on problem solving, communication and adaptability.',es:'10 semanas sobre resolución de problemas, comunicación y adaptabilidad.'},
  'Ver credencial':{en:'View credential',es:'Ver credencial'},
  'Trilha · dez. 2026':{en:'Learning path · Dec 2026',es:'Ruta · dic. 2026'},
  'McKinsey.org · dez. 2026':{en:'McKinsey.org · Dec 2026',es:'McKinsey.org · dic. 2026'},
  'SpaceXSI · dez. 2026':{en:'SpaceXSI · Dec 2026',es:'SpaceXSI · dic. 2026'},
  'Onde me encontrar':{en:'Where to find me',es:'Dónde encontrarme'},
  'Na prática':{en:'In practice',es:'En la práctica'},
  'Enviando kits do IndiqAI pelos Correios':{en:'Mailing IndiqAI kits',es:'Enviando kits de IndiqAI por correo'},
  'Pitch de um minuto, no Festival de Macaíba':{en:'One-minute pitch at the Macaíba festival',es:'Pitch de un minuto en el festival de Macaíba'},
  'Santa Cruz, RN, filmada de drone':{en:'Santa Cruz, Brazil, filmed by drone',es:'Santa Cruz, Brasil, filmada con dron'},
  'Pesquisa e trabalho público':{en:'Research and public work',es:'Investigación y trabajo público'},
  'Modelo aberto · 2026':{en:'Open model · 2026',es:'Modelo abierto · 2026'},
  'Estuda o retorno do cliente na primeira semana, com código, pesos e limites publicados.':{en:'Studies customer return in week one, with code, weights and limits published.',es:'Estudia el regreso del cliente en la primera semana, con código, pesos y límites publicados.'},
  'Série semanal':{en:'Weekly series',es:'Serie semanal'},
  'Casos curtos de negócios e IA, cada um com uma ação para aplicar na semana.':{en:'Short business and AI cases, each with an action for the week.',es:'Casos cortos de negocios e IA, cada uno con una acción para la semana.'},
  'Projeto pessoal':{en:'Personal project',es:'Proyecto personal'},
  'Um jogo de prática para aprender saxofone alto, construído com o Codex.':{en:'A practice game for learning alto sax, built with Codex.',es:'Un juego de práctica para aprender saxofón alto, hecho con Codex.'},
  'Reconhecimentos':{en:'Recognition',es:'Reconocimientos'},
  '17º lugar entre mais de 340 startups':{en:'17th among 340+ startups',es:'Puesto 17 entre más de 340 startups'},
  'Com o IndiqAI, entre as 50 selecionadas para bolsa de fomento.':{en:'With IndiqAI, among the 50 selected for funding.',es:'Con IndiqAI, entre las 50 seleccionadas para financiación.'},
  '4º lugar':{en:'4th place',es:'4.º lugar'},
  'Com destaque latino-americano.':{en:'With a Latin American highlight.',es:'Con mención latinoamericana.'},
  'Catalisa ICT · Sebrae · fase 2':{en:'Catalisa ICT · Sebrae · phase 2',es:'Catalisa ICT · Sebrae · fase 2'},
  'Entre 300 selecionados':{en:'Among 300 selected',es:'Entre 300 seleccionados'},
  'De quase 2 mil inscritos.':{en:'Out of nearly 2,000 applicants.',es:'De casi 2.000 inscritos.'},
  'Formação e além':{en:'Education and beyond',es:'Formación y más'},
  'UFRN · 2026 a 2028':{en:'UFRN · 2026 to 2028',es:'UFRN · 2026 a 2028'},
  'Mestrado em Ciência, Tecnologia e Inovação':{en:'Master\'s in Science, Technology and Innovation',es:'Maestría en Ciencia, Tecnología e Innovación'},
  'IA aplicada à fidelização e à indicação de clientes.':{en:'AI applied to customer loyalty and referral.',es:'IA aplicada a la fidelización y recomendación de clientes.'},
  'Tecnólogo.':{en:'Technologist degree.',es:'Título de tecnólogo.'},
  'Engenharia de Analytics':{en:'Analytics Engineering',es:'Ingeniería de Analytics'},
  'Pipelines de dados, modelagem e analytics.':{en:'Data pipelines, modelling and analytics.',es:'Pipelines de datos, modelado y analytics.'},
  'Técnico em Eletrotécnica':{en:'Electrical technician',es:'Técnico en Electrotecnia'},
  'Raciocínio lógico e resolução de problemas.':{en:'Logical reasoning and problem solving.',es:'Razonamiento lógico y resolución de problemas.'},
  'Marinha do Brasil · 2026':{en:'Brazilian Navy · 2026',es:'Marina de Brasil · 2026'},
  'Arrais amador e motonauta':{en:'Licensed boat skipper and personal watercraft',es:'Patrón amateur y moto de agua'},
  'Habilitação para águas interiores.':{en:'License for inland waters.',es:'Habilitación para aguas interiores.'},
  'Agência de marketing':{en:'Marketing agency',es:'Agencia de marketing'},
  'Na Central Criativa, de estagiário a gerente de contas (2017 a 2022).':{en:'At Central Criativa, from intern to account manager (2017 to 2022).',es:'En Central Criativa, de becario a gerente de cuentas (2017 a 2022).'},
  'ANAC · válido até 2027':{en:'ANAC · valid until 2027',es:'ANAC · válido hasta 2027'},
  'Operador de drone':{en:'Drone operator',es:'Operador de dron'},
  'Cadastro para uso não recreativo, com foto e filmagem aérea.':{en:'Registered for non-recreational use, with aerial photo and video.',es:'Registro para uso no recreativo, con foto y video aéreo.'},
  'Gosto de tirar ideias do papel.':{en:'I like bringing ideas to life.',es:'Me gusta llevar las ideas del papel a la realidad.'},
  'Principalmente as que parecem difíceis demais para sair de lá.':{en:'Especially the ones that seem too hard to get off the ground.',es:'Especialmente las que parecen demasiado difíciles de concretar.'},
  'Escrevo aqui o que aprendo construindo negócios com inteligência artificial.':{en:'I write here about what I learn building businesses with artificial intelligence.',es:'Escribo aquí lo que aprendo construyendo negocios con inteligencia artificial.'},
  'Mestrado em CTI · UFRN':{en:'M.Sc. in CTI · UFRN',es:'Maestría en CTI · UFRN'},
  '1º lugar':{en:'1st place',es:'1.er lugar'},
  'no processo seletivo, aos 25 anos.':{en:'in the admission exam, at age 25.',es:'en el proceso de selección, a los 25 años.'},
  'Trajetória':{en:'Journey',es:'Trayectoria'},
  'Agora':{en:'Now',es:'Ahora'},
  'Participei do Startup Nordeste, do Sebrae, com o produto ainda em construção.':{en:'Joined Sebrae’s Startup Nordeste program while the product was still being built.',es:'Participé en Startup Nordeste, de Sebrae, con el producto aún en construcción.'},
  'No GO!RN, o interesse pelo problema apareceu antes mesmo da operação.':{en:'At GO!RN, strong demand for the problem showed up even before operations began.',es:'En GO!RN, el interés por el problema apareció incluso antes de operar.'},
  'Pesquisa em IA aplicada à fidelização e à indicação de clientes. Também sou representante discente do colegiado.':{en:'Researching AI applied to customer loyalty and referrals. Also serving as student representative on the program board.',es:'Investigación en IA aplicada a fidelización y recomendación de clientes. También soy representante estudiantil del colegiado.'},
  'Estou validando no IndiqAI um módulo de pesquisa de satisfação que protege a avaliação pública do negócio.':{en:'Validating a satisfaction survey module at IndiqAI that protects businesses’ public ratings.',es:'Estoy validando en IndiqAI un módulo de encuestas de satisfacción que protege la calificación pública del negocio.'},
  'O começo da história':{en:'The beginning of the story',es:'El comienzo de la historia'},
  'Publicidade e Propaganda':{en:'Advertising',es:'Publicidad y Propaganda'},
  'Aprovado na UnP e na UFRN. Cursei na UnP.':{en:'Accepted to UnP and UFRN. Studied at UnP.',es:'Aprobado en la UnP y en la UFRN. Estudié en la UnP.'},
  'Vídeo em grandes eventos':{en:'Video at major events',es:'Video en grandes eventos'},
  'Captação e edição, como na Arena das Dunas.':{en:'Filming and editing, including at Arena das Dunas.',es:'Grabación y edición, como en la Arena das Dunas.'},
  'Academia da Força Aérea':{en:'Brazilian Air Force Academy',es:'Academia de la Fuerza Aérea'},
  'Aprovado nas provas escritas do exame de 2021.':{en:'Passed the written exams in 2021.',es:'Aprobado en los exámenes escritos de 2021.'},
  'Análise e Desenvolvimento de Sistemas':{en:'Systems Analysis & Development',es:'Análisis y Desarrollo de Sistemas'},
  'Da estratégia para a construção.':{en:'From strategy to building software.',es:'De la estrategia a la construcción de software.'},
  'Projetos que fundei':{en:'Projects I’ve founded',es:'Proyectos que fundé'},
  'IndiqAI, ChatCont, Modal Chat e Descolei Achados':{en:'IndiqAI, ChatCont, Modal Chat, and Descolei Achados',es:'IndiqAI, ChatCont, Modal Chat y Descolei Achados'},
  'De onde vêm os aprendizados.':{en:'Where the lessons come from.',es:'De dónde vienen los aprendizajes.'},
  'Projetos que fundei e que me ensinaram o que escrevo aqui.':{en:'Projects I founded that taught me what I write about here.',es:'Proyectos que fundé y que me enseñaron lo que escribo aquí.'},
  'Em operação':{en:'Active',es:'En operación'},
  'Projeto anterior':{en:'Previous project',es:'Proyecto anterior'},
  'IA no WhatsApp':{en:'AI on WhatsApp',es:'IA en WhatsApp'},
  'Atendimento inteligente':{en:'Smart customer support',es:'Atención inteligente'},
  'Em breve':{en:'Coming soon',es:'Próximamente'},
  'Startup de tecnologia que ajuda negócios a fazer seus clientes voltarem mais vezes, usando cartões de fidelidade digitais, inteligência artificial, gamificação e análise de dados.':{en:'Tech startup that helps businesses bring customers back more often using digital loyalty cards, artificial intelligence, gamification, and data analytics.',es:'Startup de tecnología que ayuda a negocios a hacer que sus clientes vuelvan más veces, usando tarjetas de fidelidad digitales, inteligencia artificial, gamificación y análisis de datos.'},
  'Módulo novo em validação: pesquisa de satisfação inteligente. Notas baixas ficam internas para a equipe agir antes de virar avaliação pública, e clientes satisfeitos são levados a avaliar o negócio no Google e ganham prêmios da loja.':{en:'New module in validation: smart satisfaction survey. Low ratings stay internal so the team can act before they become public reviews, while happy customers are invited to review the business on Google and earn store rewards.',es:'Nuevo módulo en validación: encuesta de satisfacción inteligente. Las calificaciones bajas quedan internas para que el equipo actúe antes de volverse reseñas públicas, y los clientes satisfechos son invitados a calificar el negocio en Google y ganar premios.'},
  'Startup Nordeste (Sebrae), 2023 · Pré-lançamento no GO!RN, 2024, com centenas de cadastros.':{en:'Startup Nordeste (Sebrae), 2023 · Pre-launch at GO!RN, 2024, with hundreds of sign-ups.',es:'Startup Nordeste (Sebrae), 2023 · Prelanzamiento en GO!RN, 2024, con cientos de registros.'},
  'Inteligência artificial para contadores, no WhatsApp, treinada com a legislação tributária e fiscal do Rio Grande do Norte.':{en:'Artificial intelligence for accountants on WhatsApp, trained on the tax and fiscal legislation of Rio Grande do Norte.',es:'Inteligencia artificial para contadores en WhatsApp, entrenada con la legislación tributaria y fiscal de Rio Grande do Norte.'},
  'Atendente inteligente integrado ao WhatsApp. Responde clientes 24 horas por dia, entende textos, áudios e fotos e segue a identidade da empresa.':{en:'AI support agent integrated with WhatsApp. Replies to customers 24/7, understands text, audio, and photos, and follows the company’s voice.',es:'Asistente inteligente integrado con WhatsApp. Responde a clientes las 24 horas, entiende textos, audios y fotos, y sigue la identidad de la empresa.'},
  'Outro projeto que fundei. A história dele e o que aprendi vão aparecer aqui.':{en:'Another project I founded. Its story and what I learned will appear here.',es:'Otro proyecto que fundé. Su historia y lo que aprendí aparecerán aquí.'},
  'Página em construção.':{en:'Page under construction.',es:'Página en construcción.'},
  'Explorar':{en:'Explore',es:'Explorar'},
  'Lido':{en:'Read',es:'Leído'},
  "Caso de negócio · startups":{en:"Business case · startups",es:"Caso de negocio · startups"},
  "O e-mail que abriu a porta da OpenAI":{en:"The email that opened the door to OpenAI",es:"El correo que abrió la puerta de OpenAI"},
  "Como a Harvey chegou a US$ 15,5 bi.":{en:"How Harvey reached US$ 15.5 bn.",es:"Cómo Harvey llegó a US$ 15.500 millones."},
  "Antes de ter empresa, Winston Weinberg tinha um dado. Foi ele que levou um advogado júnior a uma chamada com a OpenAI, e depois a uma empresa de US$ 15,5 bilhões.":{en:"Before having a company, Winston Weinberg had a data point. It got a junior lawyer on a call with OpenAI, and later a US$ 15.5 billion company.",es:"Antes de tener una empresa, Winston Weinberg tenía un dato. Fue lo que llevó a un abogado junior a una llamada con OpenAI, y después a una empresa de US$ 15.500 millones."},
  "Caso de produto · retenção":{en:"Product case · retention",es:"Caso de producto · retención"},
  "Como o Duolingo traz de volta quem sumiu":{en:"How Duolingo brings back the ones who vanished",es:"Cómo Duolingo recupera a quienes desaparecieron"},
  "O sistema por trás das mensagens de retorno.":{en:"The system behind the comeback messages.",es:"El sistema detrás de los mensajes de regreso."},
  "Retenção":{en:"Retention",es:"Retención"},
  "A Amazon não depende de gênios, depende de mecanismos: processos que fazem a boa intenção acontecer toda vez. O principal é trabalhar de trás para frente: antes de construir, o time escreve o comunicado de imprensa do produto já pronto e uma lista de perguntas difíceis, e só segue se a ideia resistir ao olhar do cliente. As reuniões começam com todos lendo em silêncio um memorando de seis páginas, no lugar de slides, porque escrever obriga a pensar com clareza. Times pequenos com um dono único por projeto mantêm a velocidade, contratar é decisão séria, com um avaliador de fora do time que pode vetar, e as métricas que mandam são as de entrada, as que o time controla. Tudo parte de uma pergunta: o que o cliente precisa?":{en:"Amazon doesn’t rely on geniuses, it relies on mechanisms: processes that make good intentions happen every time. The main one is working backwards: before building, the team writes the press release for the finished product and a list of tough questions, and only moves ahead if the idea survives the customer’s view. Meetings start with everyone silently reading a six-page memo instead of slides, because writing forces clear thinking. Small teams with a single owner per project keep speed, hiring is a serious decision, with an outside evaluator who can veto, and the metrics that rule are input metrics, the ones the team controls. It all starts with one question: what does the customer need?",es:"Amazon no depende de genios, depende de mecanismos: procesos que hacen que la buena intención ocurra siempre. El principal es trabajar de atrás hacia adelante: antes de construir, el equipo escribe el comunicado de prensa del producto ya terminado y una lista de preguntas difíciles, y solo sigue si la idea resiste la mirada del cliente. Las reuniones empiezan con todos leyendo en silencio un memorando de seis páginas, en lugar de diapositivas, porque escribir obliga a pensar con claridad. Equipos pequeños con un único responsable por proyecto mantienen la velocidad, contratar es una decisión seria, con un evaluador ajeno al equipo que puede vetar, y las métricas que mandan son las de entrada, las que el equipo controla. Todo parte de una pregunta: ¿qué necesita el cliente?"},
  "O livro cabe numa frase: uma página deve ser autoevidente, para que ninguém pare e pense “onde eu clico?”. Krug parte de como as pessoas usam a internet de verdade: não leem, escaneiam; não escolhem a melhor opção, clicam na primeira que parece servir; e seguem em frente mesmo sem entender tudo. Por isso o bom design cria uma hierarquia visual clara, usa convenções que todos já conhecem, deixa evidente o que é clicável e corta metade das palavras, e depois metade do que sobrou. A navegação precisa responder em segundos: onde estou, o que há aqui e como volto. E o teste de usabilidade não é luxo: com poucas pessoas, todo mês, você descobre os piores problemas antes do cliente.":{en:"The book fits in one sentence: a page should be self-evident, so nobody stops to think “where do I click?”. Krug starts from how people really use the web: they don’t read, they scan; they don’t pick the best option, they click the first one that seems good enough; and they keep going even without understanding everything. That’s why good design builds a clear visual hierarchy, uses conventions everyone already knows, makes clear what is clickable and cuts half the words, then half of what’s left. Navigation must answer in seconds: where am I, what’s here and how do I go back. And usability testing isn’t a luxury: with a few people, every month, you find the worst problems before your customer does.",es:"El libro cabe en una frase: una página debe ser autoevidente, para que nadie se detenga a pensar “¿dónde hago clic?”. Krug parte de cómo la gente usa internet de verdad: no lee, escanea; no elige la mejor opción, hace clic en la primera que parece servir; y sigue adelante aunque no entienda todo. Por eso el buen diseño crea una jerarquía visual clara, usa convenciones que todos ya conocen, deja evidente lo que se puede pulsar y recorta la mitad de las palabras, y luego la mitad de lo que quedó. La navegación debe responder en segundos: dónde estoy, qué hay aquí y cómo vuelvo. Y la prueba de usabilidad no es un lujo: con pocas personas, cada mes, descubres los peores problemas antes que tu cliente."},
  "Rossman, que lançou o Marketplace da Amazon, reúne 50 ideias e meia curtas sobre como a empresa pensa, a começar pela cultura. O fio condutor é a obsessão pelo cliente: tudo se decide a partir do que ele quer, e não do que a empresa já sabe fazer. Daí vêm práticas que se repetem: escrever narrativas em vez de slides, ter times pequenos com donos claros, escolher métricas que provocam ação e priorizar velocidade. E a meia ideia final lembra que princípio não é pôster na parede: só vale quando muda como o time decide e age na segunda-feira.":{en:"Rossman, who launched Amazon Marketplace, gathers 50½ short ideas on how the company thinks, starting with culture. The common thread is customer obsession: everything is decided from what the customer wants, not from what the company already knows how to do. From there come practices that repeat: writing narratives instead of slides, small teams with clear owners, metrics that trigger action and a priority on speed. And the final half-idea reminds you that a principle isn’t a poster on the wall: it only counts when it changes how the team decides and acts on Monday.",es:"Rossman, quien lanzó el Marketplace de Amazon, reúne 50 ideas y media breves sobre cómo piensa la empresa, empezando por la cultura. El hilo conductor es la obsesión por el cliente: todo se decide a partir de lo que él quiere, y no de lo que la empresa ya sabe hacer. De ahí vienen prácticas que se repiten: escribir narrativas en lugar de diapositivas, tener equipos pequeños con responsables claros, elegir métricas que provoquen acción y priorizar la velocidad. Y la media idea final recuerda que un principio no es un póster en la pared: solo vale cuando cambia cómo el equipo decide y actúa el lunes."},
  "A tese de Sullivan e Hardy contraria o instinto: mirar uma meta dez vezes maior é mais simples que dobrar, porque a meta pequena cabe no jeito de trabalhar de hoje, e a enorme obriga a largar o que não serve e recomeçar. O método pede para abandonar cerca de 80% do que você faz, focar na habilidade única, a que une talento, paixão e energia, e trocar o “como eu faço isso?” por “quem pode fazer isso?”. Delegar vira pré-requisito, não luxo. O descanso entra no desenho: dias livres planejados, de 24 horas sem trabalho, vêm antes do esforço e dão energia aos dias de foco. E preço é filtro: cobrar mais afasta o cliente errado.":{en:"Sullivan and Hardy’s thesis goes against instinct: aiming for a goal ten times bigger is simpler than doubling, because a small goal fits the way you work today, while a huge one forces you to drop what doesn’t serve and start over. The method asks you to give up about 80% of what you do, focus on your unique ability, the one that joins talent, passion and energy, and swap “how do I do this?” for “who can do this?”. Delegating becomes a prerequisite, not a luxury. Rest is part of the design: planned free days, 24 hours with no work, come before the effort and give energy to the focus days. And price is a filter: charging more keeps the wrong customer away.",es:"La tesis de Sullivan y Hardy va contra el instinto: apuntar a una meta diez veces mayor es más simple que duplicar, porque la meta pequeña cabe en tu forma de trabajar de hoy, y la enorme te obliga a soltar lo que no sirve y empezar de nuevo. El método pide abandonar cerca del 80% de lo que haces, enfocarte en la habilidad única, la que une talento, pasión y energía, y cambiar el “¿cómo hago esto?” por “¿quién puede hacer esto?”. Delegar se vuelve un requisito, no un lujo. El descanso entra en el diseño: días libres planificados, de 24 horas sin trabajo, van antes del esfuerzo y dan energía a los días de foco. Y el precio es un filtro: cobrar más aleja al cliente equivocado."},
  "Jorgenson reuniu, em ordem de ideias, anos de falas, textos e podcasts de Naval Ravikant sobre riqueza e felicidade. Na riqueza, a ideia central é buscar ativos que rendem enquanto você dorme, e não dinheiro por hora: construir conhecimento específico, aquele que não se ensina na escola e que para você parece brincadeira, e multiplicá-lo com alavancagem, seja de capital, de pessoas, de código ou de mídia, as duas últimas sem pedir permissão a ninguém. Riqueza também pede ser dono de uma fatia do que você cria e agir com responsabilidade, com o próprio nome. Na felicidade, Naval a trata como habilidade que se treina: desejar é assinar um contrato de infelicidade, então reduza o ruído, medite e jogue jogos de longo prazo com gente de longo prazo.":{en:"Jorgenson gathered, organized by idea, years of Naval Ravikant’s talks, writings and podcasts on wealth and happiness. On wealth, the core idea is to seek assets that earn while you sleep, not money by the hour: build specific knowledge, the kind that isn’t taught in school and feels like play to you, and multiply it with leverage, whether capital, people, code or media, the last two without asking anyone’s permission. Wealth also asks you to own a slice of what you create and to act with accountability, under your own name. On happiness, Naval treats it as a skill you train: desire is signing a contract for unhappiness, so reduce the noise, meditate and play long-term games with long-term people.",es:"Jorgenson reunió, ordenadas por ideas, años de charlas, textos y podcasts de Naval Ravikant sobre riqueza y felicidad. En la riqueza, la idea central es buscar activos que rinden mientras duermes, y no dinero por hora: construir conocimiento específico, el que no se enseña en la escuela y que para ti parece un juego, y multiplicarlo con apalancamiento, sea de capital, de personas, de código o de medios, los dos últimos sin pedir permiso a nadie. La riqueza también pide ser dueño de una parte de lo que creas y actuar con responsabilidad, con tu propio nombre. En la felicidad, Naval la trata como una habilidad que se entrena: desear es firmar un contrato de infelicidad, así que reduce el ruido, medita y juega juegos de largo plazo con gente de largo plazo."},
  "Ensaio · primeiros clientes":{en:"Essay · first customers",es:"Ensayo · primeros clientes"},
  "Os primeiros clientes se conquistam à mão":{en:"First customers are won by hand",es:"Los primeros clientes se ganan a mano"},
  "O que Stripe e Airbnb fizeram antes de ter sistema.":{en:"What Stripe and Airbnb did before they had a system.",es:"Lo que hicieron Stripe y Airbnb antes de tener un sistema."},
  "Antes de ter sistema, as empresas que deram certo tiveram alguém fazendo à mão o que nenhuma empresa grande faria. O ensaio explica por quê.":{en:"Before they had a system, the companies that made it had someone doing by hand what no big company would do. The essay explains why.",es:"Antes de tener un sistema, las empresas que lo lograron tuvieron a alguien haciendo a mano lo que ninguna empresa grande haría. El ensayo explica por qué."},
  "Crescimento":{en:"Growth",es:"Crecimiento"},
  "Guia · produto e crescimento":{en:"Guide · product and growth",es:"Guía · producto y crecimiento"},
  "A conta de 5% por semana":{en:"The math of 5% a week",es:"La cuenta del 5% por semana"},
  "O que sobra do manual de Sam Altman.":{en:"What's left of Sam Altman's manual.",es:"Lo que queda del manual de Sam Altman."},
  "Um guia curto de startup guarda uma conta no meio: melhorar 5% por semana. O que ela exige é menos do que parece, e mais do que a maioria faz.":{en:"A short startup guide hides one calculation in the middle: improve 5% a week. It asks less than it seems, and more than most people do.",es:"Una guía corta de startups guarda una cuenta en el medio: mejorar 5% por semana. Lo que exige es menos de lo que parece, y más de lo que casi todos hacen."},
  "Produto":{en:"Product",es:"Producto"},
  "Livro · estratégia":{en:"Book · strategy",es:"Libro · estrategia"},
  "Aéreas lucram centavos. O Google, não.":{en:"Airlines earn pennies. Google doesn't.",es:"Las aerolíneas ganan centavos. Google, no."},
  "O que Zero to One diz sobre proteger a margem.":{en:"What Zero to One says about protecting your margin.",es:"Lo que dice Zero to One sobre proteger el margen."},
  "Em 2012, as aéreas americanas lucraram US$ 0,37 por passageiro. O Google ficou com 21% do que faturou. O livro explica de onde vem a diferença.":{en:"In 2012, US airlines made US$ 0.37 per passenger. Google kept 21% of what it earned. The book explains where the difference comes from.",es:"En 2012, las aerolíneas estadounidenses ganaron US$ 0,37 por pasajero. Google se quedó con 21% de lo que facturó. El libro explica de dónde viene la diferencia."},
  "Livro · decisão de produto":{en:"Book · product decisions",es:"Libro · decisión de producto"},
  "Escreva o anúncio antes de construir":{en:"Write the announcement before you build",es:"Escribe el anuncio antes de construir"},
  "O PR/FAQ que a Amazon usa desde 2004.":{en:"The PR/FAQ Amazon has used since 2004.",es:"El PR/FAQ que Amazon usa desde 2004."},
  "Na Amazon, antes de escrever uma linha de código, alguém escreve o comunicado de imprensa do dia do lançamento. Se a ideia não convence no papel, não vira projeto.":{en:"At Amazon, before a line of code is written, someone writes the launch-day press release. If the idea doesn't convince on paper, it doesn't become a project.",es:"En Amazon, antes de escribir una línea de código, alguien escribe el comunicado de prensa del día del lanzamiento. Si la idea no convence en el papel, no se vuelve proyecto."},
  "Produto":{en:"Product",es:"Producto"},
  "Podcast · decisões do fundador":{en:"Podcast · founder decisions",es:"Podcast · decisiones del fundador"},
  "Quatro regras para quem vai fundar ou crescer":{en:"Four rules for those about to found or grow",es:"Cuatro reglas para quien va a fundar o crecer"},
  "Dalton Caldwell e Michael Seibel, do Y Combinator.":{en:"Dalton Caldwell and Michael Seibel, from Y Combinator.",es:"Dalton Caldwell y Michael Seibel, de Y Combinator."},
  "Dois parceiros do Y Combinator gravaram episódios curtos sobre as decisões que mais atrapalham quem começa. Quatro deles viram regras que cabem na parede.":{en:"Two Y Combinator partners recorded short episodes about the decisions that most trip up beginners. Four of them became rules that fit on a wall.",es:"Dos socios de Y Combinator grabaron episodios cortos sobre las decisiones que más tropiezan a quien empieza. Cuatro de ellos se volvieron reglas que caben en una pared."},
  "Crescimento":{en:"Growth",es:"Crecimiento"},
  "Produto":{en:"Product",es:"Producto"},
  "Paul Graham · ensaio":{en:"Paul Graham · essay",es:"Paul Graham · ensayo"},
  "Por que as primeiras empresas decolam quando o fundador faz à mão o que não escala.":{en:"Why early companies take off when the founder does by hand what doesn’t scale.",es:"Por qué las primeras empresas despegan cuando el fundador hace a mano lo que no escala."},
  "Graham defende que nenhuma empresa decola sozinha: alguém precisa empurrar no começo, e esse alguém é o fundador. Por isso ele manda recrutar os primeiros clientes um a um, onde eles estão, em vez de esperar que apareçam. Também manda atender poucos, mas encantá-los, porque um grupo pequeno de pessoas muito satisfeitas vale mais que muitos indiferentes. E tudo o que depois virará sistema pode ser feito à mão no início, o que ensina o que o produto precisa ser. Por fim, o crescimento se mede por semana: o que importa é a taxa, não o tamanho do lançamento.":{en:"Graham argues that no company takes off by itself: someone has to push at the start, and that someone is the founder. That’s why he says to recruit your first customers one by one, where they are, instead of waiting for them to show up. He also says to serve a few and delight them, because a small group of very happy people is worth more than many indifferent ones. And whatever will later become a system can be done by hand at first, which teaches what the product needs to be. Finally, growth is measured weekly: what matters is the rate, not the size of the launch.",es:"Graham defiende que ninguna empresa despega sola: alguien tiene que empujar al comienzo, y ese alguien es el fundador. Por eso manda reclutar a los primeros clientes uno a uno, donde están, en vez de esperar a que aparezcan. También manda atender a pocos, pero encantarlos, porque un grupo pequeño de personas muy satisfechas vale más que muchas indiferentes. Y todo lo que luego será un sistema puede hacerse a mano al principio, lo que enseña qué debe ser el producto. Por último, el crecimiento se mide por semana: lo que importa es la tasa, no el tamaño del lanzamiento."},
  "Guia de leitura livre sobre crescer uma coisa por vez, com a conta de 5% por semana.":{en:"A free-to-read guide on growing one thing at a time, with the 5%-a-week math.",es:"Una guía de lectura libre sobre crecer una cosa a la vez, con la cuenta del 5% por semana."},
  "O guia de Altman é de leitura livre e trata de crescer sem se dispersar. A ideia central é escolher um número de crescimento, deixá-lo à vista de todos e perseguir uma taxa semanal em vez de um salto. O ciclo é simples: ouvir os clientes, observar o que acontece, melhorar o produto, toda semana. Também pede poucas coisas, uma de cada vez, e olhar os concorrentes só de vez em quando, sem deixar que ditem o ritmo. E traz uma regra de canais: se cada cliente rende menos de US$ 500, procure caminhos baratos de chegar nele, não vendedores.":{en:"Altman’s guide is free to read and is about growing without scattering. The core idea is to pick one growth number, keep it in everyone’s view and chase a weekly rate instead of a leap. The cycle is simple: listen to customers, observe what happens, improve the product, every week. It also asks for few things, one at a time, and for looking at competitors only now and then, without letting them set the pace. And it brings a rule on channels: if each customer is worth less than US$ 500, look for cheap ways to reach them, not salespeople.",es:"La guía de Altman es de lectura libre y trata de crecer sin dispersarse. La idea central es elegir un número de crecimiento, dejarlo a la vista de todos y perseguir una tasa semanal en vez de un salto. El ciclo es simple: escuchar a los clientes, observar lo que pasa, mejorar el producto, cada semana. También pide pocas cosas, una a la vez, y mirar a los competidores solo de vez en cuando, sin dejar que marquen el ritmo. Y trae una regla de canales: si cada cliente rinde menos de US$ 500, busca caminos baratos para llegar a él, no vendedores."},
  "Peter Thiel e Blake Masters":{en:"Peter Thiel and Blake Masters",es:"Peter Thiel y Blake Masters"},
  "Criar valor não basta: é preciso proteger a margem com algo que o concorrente não copia.":{en:"Creating value isn’t enough: you have to protect the margin with something a competitor can’t copy.",es:"Crear valor no basta: hay que proteger el margen con algo que el competidor no copia."},
  "Thiel e Masters partem de uma comparação: em 2012, as aéreas dos EUA lucraram cerca de US$ 0,37 por passageiro, enquanto o Google ficou com 21% do que faturou. A lição é que criar valor não basta, é preciso guardar uma parte dele. Quem repete o que já funciona cresce para os lados e cai na guerra de preços; quem cria algo novo cresce para cima. O livro manda começar por um mercado pequeno e concentrado, ser dono dele e protegê-lo com algo que o concorrente não copie em semanas: tecnologia própria, efeito de rede, escala ou marca. E propõe uma pergunta: em que verdade importante quase ninguém concorda com você?":{en:"Thiel and Masters start from a comparison: in 2012, US airlines made about US$ 0.37 per passenger, while Google kept 21% of its revenue. The lesson is that creating value isn’t enough, you have to keep a share of it. Whoever repeats what already works grows sideways and falls into price wars; whoever creates something new grows upward. The book says to start in a small, concentrated market, own it and protect it with something a competitor can’t copy in weeks: proprietary technology, network effects, scale or brand. And it poses one question: what important truth do very few people agree with you on?",es:"Thiel y Masters parten de una comparación: en 2012, las aerolíneas de EE. UU. ganaron cerca de US$ 0,37 por pasajero, mientras Google se quedó con 21% de lo que facturó. La lección es que crear valor no basta, hay que guardar una parte. Quien repite lo que ya funciona crece hacia los lados y cae en la guerra de precios; quien crea algo nuevo crece hacia arriba. El libro manda empezar por un mercado pequeño y concentrado, ser su dueño y protegerlo con algo que el competidor no copie en semanas: tecnología propia, efecto de red, escala o marca. Y plantea una pregunta: ¿en qué verdad importante casi nadie está de acuerdo contigo?"},
  "Y Combinator · podcast":{en:"Y Combinator · podcast",es:"Y Combinator · pódcast"},
  "Quatro decisões do fundador, ditas por dois sócios da Y Combinator.":{en:"Four founder decisions, from two Y Combinator partners.",es:"Cuatro decisiones del fundador, dichas por dos socios de Y Combinator."},
  "Dalton Caldwell e Michael Seibel, sócios da Y Combinator, gravam episódios curtos com conselhos diretos a fundadores. Quatro deles viram regras. Primeiro, a maioria dos negócios não é para capital de risco, que busca apostas de retorno enorme, e isso não é fracasso. Segundo, startups têm pouca energia para inovar: gaste em uma coisa só e copie o resto. Terceiro, só mude de rumo depois de um ciclo completo de teste, não depois de 25 e-mails sem resposta. Quarto, confie no instinto conforme a experiência real que você tem no problema. São opiniões de investidores, não leis.":{en:"Dalton Caldwell and Michael Seibel, partners at Y Combinator, record short episodes with direct advice for founders. Four of them become rules. First, most businesses aren’t for venture capital, which looks for bets with enormous returns, and that isn’t failure. Second, startups have little energy to innovate: spend it on one thing and copy the rest. Third, only change course after a full test cycle, not after 25 unanswered emails. Fourth, trust your gut according to the real experience you have in the problem. They are investors’ opinions, not laws.",es:"Dalton Caldwell y Michael Seibel, socios de Y Combinator, graban episodios cortos con consejos directos a fundadores. Cuatro de ellos se vuelven reglas. Primero, la mayoría de los negocios no es para capital de riesgo, que busca apuestas de retorno enorme, y eso no es fracaso. Segundo, las startups tienen poca energía para innovar: gástala en una sola cosa y copia el resto. Tercero, solo cambia de rumbo después de un ciclo completo de prueba, no después de 25 correos sin respuesta. Cuarto, confía en el instinto según la experiencia real que tienes en el problema. Son opiniones de inversores, no leyes."},
  "Reel · upsell":{en:"Reel · upsell",es:"Reel · upsell"},
  "O upsell garante o resultado e mostra a vantagem":{en:"The upsell guarantees the result and shows the edge",es:"El upsell garantiza el resultado y muestra la ventaja"},
  "Do reel de João Vítor Tafuri, com dados e um plano.":{en:"From João Vítor Tafuri's reel, with data and a plan.",es:"Del reel de João Vítor Tafuri, con datos y un plan."},
  "Um reel de dois minutos diz que upsell não é o próximo degrau. É o garantidor do resultado, com uma vantagem que os outros veem. Conferi os dados por trás da ideia.":{en:"A two-minute reel says an upsell is not the next step up. It is the guarantee of the result, with an edge others can see. I checked the data behind the idea.",es:"Un reel de dos minutos dice que el upsell no es el próximo escalón. Es el garante del resultado, con una ventaja que los demás ven. Revisé los datos detrás de la idea."},
  "Reel · LinkedIn":{en:"Reel · LinkedIn",es:"Reel · LinkedIn"},
  "Antes do post, defina quem lê":{en:"Before the post, define who reads",es:"Antes del post, define quién lee"},
  "Cinco passos do reel de Christian Di Bratto, com dados.":{en:"Five steps from Christian Di Bratto's reel, with data.",es:"Cinco pasos del reel de Christian Di Bratto, con datos."},
  "Um reel de um minuto e meio resume uma estratégia de LinkedIn para founders em cinco passos. Conferi os números por trás e montei a versão para usar hoje.":{en:"A minute-and-a-half reel sums up a LinkedIn strategy for founders in five steps. I checked the numbers behind it and built the version to use today.",es:"Un reel de minuto y medio resume una estrategia de LinkedIn para founders en cinco pasos. Revisé los números detrás y armé la versión para usar hoy."},
  "Análise · AI Predictions 2027":{en:"Analysis · AI Predictions 2027",es:"Análisis · AI Predictions 2027"},
  "Gasto de agentes cresceu 80x em 11 semanas":{en:"Agent spend grew 80x in 11 weeks",es:"El gasto de agentes creció 80x en 11 semanas"},
  "35 slides + debate · Bernardo Precht e Felipe Lourenço":{en:"35 slides + debate · Bernardo Precht & Felipe Lourenço",es:"35 slides + debate · Bernardo Precht y Felipe Lourenço"},
  "Marca pesa menos de 1% para um agente. Os 35 slides e o debate de Bernardo Precht e Felipe Lourenço — com a minha leitura prática sobre agentes, SaaS, distribuição e Brasil.":{en:"Brand weighs less than 1% for an agent. The 35 slides and debate by Bernardo Precht and Felipe Lourenço — with my practical take on agents, SaaS, distribution and Brazil.",es:"La marca pesa menos del 1% para un agente. Los 35 slides y el debate de Bernardo Precht y Felipe Lourenço — con mi lectura práctica sobre agentes, SaaS, distribución y Brasil."},
  "Decisão":{en:"Decision",es:"Decisión"},
  "Ensaios · Substack":{en:"Essays · Substack",es:"Ensayos · Substack"},
  "Ensaio · Atendimento":{en:"Essay · Service",es:"Ensayo · Atención al cliente"},
  "Entregue o combinado e mais um pouco":{en:"Deliver what was agreed, and a little more",es:"Entrega lo acordado, y un poco más"},
  "A palavra japonesa que descreve o que aprendi com meus pais: servir além do que foi pedido, com leveza e sem se esgotar.":{en:"The Japanese word that describes what I learned from my parents: serving beyond what was asked, lightly and without burning out.",es:"La palabra japonesa que describe lo que aprendí de mis padres: servir más allá de lo pedido, con ligereza y sin agotarse."},
  "Reel · Marketing orgânico":{en:"Reel · Organic marketing",es:"Reel · Marketing orgánico"},
  "O seu valor cabe em 15 segundos?":{en:"Does your value fit in 15 seconds?",es:"¿Tu valor cabe en 15 segundos?"},
  "Reação com demo, parede de texto, cabeça falante e formato livre, na leitura de Oluwatobi Ogunleye.":{en:"Reaction with demo, wall of text, talking head and free format, as read by Oluwatobi Ogunleye.",es:"Reacción con demo, muro de texto, cabeza hablante y formato libre, en la lectura de Oluwatobi Ogunleye."},
  "Reel · Storytelling":{en:"Reel · Storytelling",es:"Reel · Storytelling"},
  "Sim, eu também":{en:"Yes, me too",es:"Sí, yo también"},
  "Seis regras de storytelling atribuídas à Pixar, na leitura de Will Perez: do esforço ao porquê.":{en:"Six storytelling rules attributed to Pixar, as read by Will Perez: from effort to the why.",es:"Seis reglas de storytelling atribuidas a Pixar, en la lectura de Will Perez: del esfuerzo al porqué."},
  "Texto · IA e ambição":{en:"Text · AI and ambition",es:"Texto · IA y ambición"},
  "Qual é o seu próximo pedido?":{en:"What is your next request?",es:"¿Cuál es tu próximo pedido?"},
  "Quatro jeitos de pedir mais ao mesmo modelo: altitude, profundidade e amplitude, segundo Felix Rieseberg.":{en:"Four ways to ask more of the same model: altitude, depth and range, according to Felix Rieseberg.",es:"Cuatro formas de pedirle más al mismo modelo: altura, profundidad y amplitud, según Felix Rieseberg."},
  "Reel · IA e carreira":{en:"Reel · AI and career",es:"Reel · IA y carrera"},
  "O que sobra para você?":{en:"What is left for you?",es:"¿Qué te queda a ti?"},
  "Falar e escrever ficaram baratos. A aula de Winston, do MIT, e a ordem que pode inverter.":{en:"Speaking and writing got cheap. Winston's MIT lecture, and the order that may flip.",es:"Hablar y escribir se volvieron baratos. La clase de Winston, del MIT, y el orden que puede invertirse."},
  "Para dar certo em 2027":{en:"To make 2027 work",es:"Para acertar en 2027"},
  "Três ensaios para 2027, com os números conferidos.":{en:"Three essays for 2027, with checked numbers.",es:"Tres ensayos para 2027, con los números revisados."},
  "Um reel listou três ensaios do Substack para dar certo em 2027. Li os três na íntegra e conferi os números: onde vai sua atenção, o que o hábito decide e quanto custa hesitar.":{en:"A reel listed three Substack essays to get 2027 right. I read all three in full and checked the numbers: where your attention goes, what habit decides and what hesitating costs.",es:"Un reel listó tres ensayos de Substack para acertar en 2027. Leí los tres completos y revisé los números: adónde va tu atención, qué decide el hábito y cuánto cuesta dudar."},
  "Pílula de conhecimento":{en:"Knowledge pill",es:"Píldora de conocimiento"},
  "Artigo · vídeo curto":{en:"Article · short video",es:"Artículo · video corto"},
  "Mesma comida, outra história: 1,8 mi":{en:"Same food, another story: 1.8M",es:"Misma comida, otra historia: 1,8 M"},
  "Os 5 passos de Tuan Le para um vídeo que prende.":{en:"Tuan Le's 5 steps to a video that hooks.",es:"Los 5 pasos de Tuan Le para un video que engancha."},
  "Um restaurante japonês fez vídeos lindos e teve cerca de 300 views. Mudou só a história e o primeiro vídeo chegou a 1,8 milhão. O autor explica o que acontece na cabeça de quem assiste.":{en:"A Japanese restaurant made beautiful videos and got about 300 views. Only the story changed, and the first video reached 1.8 million. The author explains what happens in the viewer's head.",es:"Un restaurante japonés hizo videos hermosos y tuvo unas 300 vistas. Cambió solo la historia y el primer video llegó a 1,8 millones. El autor explica qué pasa en la cabeza de quien mira."},
  "Conteúdo":{en:"Content",es:"Contenido"},
  "Artigo · atenção":{en:"Article · attention",es:"Artículo · atención"},
  "A atenção é a nova alavanca":{en:"Attention is the new leverage",es:"La atención es la nueva palanca"},
  "Cinco gatilhos e seis jeitos de ganhar o primeiro momento.":{en:"Five triggers and six ways to win the first moment.",es:"Cinco gatillos y seis formas de ganar el primer momento."},
  "A maioria gasta 95% do tempo no conteúdo e 5% na embalagem. O autor propõe quase o inverso. A tese: conteúdo mediano virou invisível.":{en:"Most people spend 95% of their time on the content and 5% on the packaging. The author proposes almost the opposite. The thesis: average content became invisible.",es:"La mayoría gasta el 95% del tiempo en el contenido y el 5% en el empaque. El autor propone casi lo contrario. La tesis: el contenido mediocre se volvió invisible."},
  "Artigo · IA e conteúdo":{en:"Article · AI and content",es:"Artículo · IA y contenido"},
  "Antes de pedir o post, monte o contexto":{en:"Before asking for the post, build the context",es:"Antes de pedir el post, arma el contexto"},
  "12 prompts que viram um sistema de conteúdo.":{en:"12 prompts that become a content system.",es:"12 prompts que se vuelven un sistema de contenido."},
  "Pedir a uma IA “escreva um post sobre X” pula o trabalho que faz o post valer a pena: entender o comprador, achar o ângulo, juntar prova. O artigo transforma esse trabalho em 12 passos.":{en:"Asking an AI to “write a post about X” skips the work that makes the post worth it: understanding the buyer, finding the angle, gathering proof. The article turns that work into 12 steps.",es:"Pedirle a una IA “escribe un post sobre X” se salta el trabajo que hace que el post valga la pena: entender al comprador, hallar el ángulo, reunir pruebas. El artículo convierte ese trabajo en 12 pasos."},
  "IA e conteúdo":{en:"AI and content",es:"IA y contenido"},
  "Artigo · marketing":{en:"Article · marketing",es:"Artículo · marketing"},
  "Demanda de hoje e demanda de amanhã":{en:"Today's demand and tomorrow's demand",es:"Demanda de hoy y demanda de mañana"},
  "O sistema de Jay Yang: marca, conteúdo, texto e anúncio.":{en:"Jay Yang's system: brand, content, copy and ads.",es:"El sistema de Jay Yang: marca, contenido, texto y anuncio."},
  "Se seus leads triplicassem amanhã, o que quebraria? A pergunta separa quem precisa de um produto melhor de quem precisa de mais clientes. O artigo mostra como gerar demanda hoje e amanhã.":{en:"If your leads tripled tomorrow, what would break? The question separates those who need a better product from those who need more customers. The article shows how to generate demand today and tomorrow.",es:"Si tus leads se triplicaran mañana, ¿qué se rompería? La pregunta separa a quien necesita un mejor producto de quien necesita más clientes. El artículo muestra cómo generar demanda hoy y mañana."},
  "Marketing":{en:"Marketing",es:"Marketing"},
  "Atendimento":{en:"Service",es:"Atención al cliente"},
  "Ensaio · estratégia":{en:"Essay · strategy",es:"Ensayo · estrategia"},
  "Tática é o prêmio, posição é o trabalho":{en:"Tactics are the prize, position is the work",es:"La táctica es el premio, la posición es el trabajo"},
  "Sete princípios de estratégia para a vida e o negócio.":{en:"Seven strategy principles for life and business.",es:"Siete principios de estrategia para la vida y el negocio."},
  "Todo mundo coleciona tática. O autor diz que o que falta é posição. Um lance de xadrez só funciona por causa de dezenas de lances “chatos” antes dele.":{en:"Everyone collects tactics. The author says what is missing is position. A chess move only works because of dozens of “boring” moves before it.",es:"Todos coleccionan tácticas. El autor dice que lo que falta es posición. Una jugada de ajedrez solo funciona por decenas de jugadas “aburridas” antes de ella."}
};
var HTML={
  "Como virar a pessoa que a IA não <mark class=\"bx\">substitui</mark>":{en:"How to become the person AI can’t <mark class=\"bx\">replace</mark>",es:"Cómo volverte la persona que la IA no <mark class=\"bx\">reemplaza</mark>"},
  "1º":{en:"1st",es:"1º"},
  "O convite que premia os <mark class=\"bx\">dois</mark>":{en:"The invite that rewards <mark class=\"bx\">both</mark>",es:"La invitación que premia a los <mark class=\"bx\">dos</mark>"},
  "Lucas Buarque, fundador da IndiqAI. Meus perfis: <a rel=\"me noopener\" href=\"https://br.linkedin.com/in/lucas-buarque\">LinkedIn</a>, <a rel=\"me noopener\" href=\"https://github.com/LucasBuarque23\">GitHub</a> e <a rel=\"me noopener\" href=\"https://orcid.org/0009-0007-6455-2241\">ORCID</a>. A empresa está em <a rel=\"noopener\" href=\"https://indiqai.com\">indiqai.com</a>.":{en:"Lucas Buarque, founder of IndiqAI. My profiles: <a rel=\"me noopener\" href=\"https://br.linkedin.com/in/lucas-buarque\">LinkedIn</a>, <a rel=\"me noopener\" href=\"https://github.com/LucasBuarque23\">GitHub</a> and <a rel=\"me noopener\" href=\"https://orcid.org/0009-0007-6455-2241\">ORCID</a>. The company is at <a rel=\"noopener\" href=\"https://indiqai.com\">indiqai.com</a>.",es:"Lucas Buarque, fundador de IndiqAI. Mis perfiles: <a rel=\"me noopener\" href=\"https://br.linkedin.com/in/lucas-buarque\">LinkedIn</a>, <a rel=\"me noopener\" href=\"https://github.com/LucasBuarque23\">GitHub</a> y <a rel=\"me noopener\" href=\"https://orcid.org/0009-0007-6455-2241\">ORCID</a>. La empresa está en <a rel=\"noopener\" href=\"https://indiqai.com\">indiqai.com</a>."},
  "O e-mail que abriu a porta da <mark class=\"bx\">OpenAI</mark>":{en:"The email that opened the door to <mark class=\"bx\">OpenAI</mark>",es:"El correo que abrió la puerta de <mark class=\"bx\">OpenAI</mark>"},
  "Como trazer de volta quem <mark class=\"bx\">sumiu</mark>":{en:"How to win back the ones who <mark class=\"bx\">vanished</mark>",es:"Cómo recuperar a quienes se <mark class=\"bx\">alejaron</mark>"},
  '<mark class="bx">Pith</mark> · a série semanal':{en:'<mark class="bx">Pith</mark> · the weekly series',es:'<mark class="bx">Pith</mark> · la serie semanal'},
  '10x é mais fácil que <mark class="bx">2x</mark>':{en:'10x Is Easier Than <mark class="bx">2x</mark>',es:'10x es más fácil que <mark class="bx">2x</mark>'},
  'Dois selos de <mark class="bx">graça</mark>':{en:'Two free <mark class="bx">stamps</mark>',es:'Dos sellos <mark class="bx">gratis</mark>'},
  'Métrica é <mark class="bx">verbo</mark>':{en:'Metrics are <mark class="bx">verbs</mark>',es:'La métrica es <mark class="bx">verbo</mark>'},
  'Meu segundo <mark class="bx">cérebro</mark>':{en:'My second <mark class="bx">brain</mark>',es:'Mi segundo <mark class="bx">cerebro</mark>'},
  'Sou empreendedor e desenvolvedor, fundador do <b>IndiqAI</b>, startup que usa cartões de fidelidade digitais e inteligência artificial para fazer clientes voltarem e indicarem o negócio.':{en:'I’m an entrepreneur and developer, founder of <b>IndiqAI</b>, a startup using digital loyalty cards and artificial intelligence to help businesses bring customers back and generate referrals.',es:'Soy emprendedor y desarrollador, fundador de <b>IndiqAI</b>, startup que usa tarjetas de fidelidad digitales e inteligencia artificial para lograr que los clientes vuelvan y recomienden el negocio.'},
  'Fundei o <b>IndiqAI</b>':{en:'Founded <b>IndiqAI</b>',es:'Fundé <b>IndiqAI</b>'},
  '<b>Centenas de cadastros</b> no pré-lançamento':{en:'<b>Hundreds of sign-ups</b> at pre-launch',es:'<b>Cientos de registros</b> en el prelanzamiento'},
  '<b>1º lugar</b> no mestrado em CTI, na UFRN':{en:'<b>1st place</b> in the M.Sc. in CTI at UFRN',es:'<b>1.er lugar</b> en la maestría en CTI, en la UFRN'},
  '<b>Agentes de IA</b> fazendo trabalho real':{en:'<b>AI agents</b> doing real work',es:'<b>Agentes de IA</b> haciendo trabajo real'},
  '<i>Vol. 03</i>Métrica é [[verbo]]':{en:'<i>Vol. 03</i>Metrics are verbs',es:'<i>Vol. 03</i>La métrica es verbo'},
  '<i>Vol. 01</i>Smart [[Fit]]':{en:'<i>Vol. 01</i>Smart Fit',es:'<i>Vol. 01</i>Smart Fit'},
  '<i>Vol. 05</i>10x é mais fácil que [[2x]]':{en:'<i>Vol. 05</i>10x Is Easier Than 2x',es:'<i>Vol. 05</i>10x es más fácil que 2x'},
  "Faça o que <mark class=\"bx\">não escala</mark>":{en:"Do the things that <mark class=\"bx\">don't scale</mark>",es:"Haz lo que <mark class=\"bx\">no escala</mark>"},
  "A conta de <mark class=\"bx\">5%</mark> por semana":{en:"The math of <mark class=\"bx\">5%</mark> a week",es:"La cuenta del <mark class=\"bx\">5%</mark> por semana"},
  "Valor criado, valor <mark class=\"bx\">guardado</mark>":{en:"Value created, value <mark class=\"bx\">kept</mark>",es:"Valor creado, valor <mark class=\"bx\">guardado</mark>"},
  "Escreva o <mark class=\"bx\">anúncio</mark> antes de construir":{en:"Announce <mark class=\"bx\">first</mark>, build later",es:"Escribe el <mark class=\"bx\">anuncio</mark> antes de construir"},
  "Um <mark class=\"bx\">milagre</mark> por empresa":{en:"One <mark class=\"bx\">miracle</mark> per company",es:"Un <mark class=\"bx\">milagro</mark> por empresa"},
  "<i>Vol. 09</i>Faça o que [[não escala]]":{en:"<i>Vol. 09</i>Do the things that don't scale",es:"<i>Vol. 09</i>Haz lo que no escala"},
  "<i>Vol. 10</i>A conta de [[5%]] por semana":{en:"<i>Vol. 10</i>The math of 5% a week",es:"<i>Vol. 10</i>La cuenta del 5% por semana"},
  "<i>Vol. 11</i>Valor criado, valor [[guardado]]":{en:"<i>Vol. 11</i>Value created, value kept",es:"<i>Vol. 11</i>Valor creado, valor guardado"},
  "<i>Vol. 12</i>Escreva o [[anúncio]] antes de construir":{en:"<i>Vol. 12</i>Announce first, build later",es:"<i>Vol. 12</i>Escribe el anuncio antes de construir"},
  "<i>Vol. 13</i>Um [[milagre]] por empresa":{en:"<i>Vol. 13</i>One miracle per company",es:"<i>Vol. 13</i>Un milagro por empresa"},
  "O vídeo que ninguém <mark class=\"bx\">larga</mark>":{en:"The video nobody <mark class=\"bx\">drops</mark>",es:"El video que nadie <mark class=\"bx\">suelta</mark>"},
  "Atenção é <mark class=\"bx\">alavanca</mark>":{en:"Attention is <mark class=\"bx\">leverage</mark>",es:"La atención es <mark class=\"bx\">palanca</mark>"},
  "Antes do post, o <mark class=\"bx\">contexto</mark>":{en:"Before the post, the <mark class=\"bx\">context</mark>",es:"Antes del post, el <mark class=\"bx\">contexto</mark>"},
  "Crie a demanda de <mark class=\"bx\">amanhã</mark>":{en:"Create tomorrow&#x27;s <mark class=\"bx\">demand</mark>",es:"Crea la <mark class=\"bx\">demanda</mark> de mañana"},
  "Estratégia vem antes da <mark class=\"bx\">tática</mark>":{en:"Strategy comes before <mark class=\"bx\">tactics</mark>",es:"La estrategia va antes que la <mark class=\"bx\">táctica</mark>"},
  "Upsell é vantagem <mark class=\"bx\">visível</mark>":{en:"Upsell is a <mark class=\"bx\">visible</mark> edge",es:"El upsell es una ventaja <mark class=\"bx\">visible</mark>"},
  "LinkedIn de founder em <mark class=\"bx\">5</mark> passos":{en:"Founder LinkedIn in <mark class=\"bx\">5</mark> steps",es:"LinkedIn de founder en <mark class=\"bx\">5</mark> pasos"},
  "Seu próximo cliente não é <mark class=\"bx\">humano</mark>":{en:"Your next customer is not <mark class=\"bx\">human</mark>",es:"Tu próximo cliente no es <mark class=\"bx\">humano</mark>"},
  "Quanto custa um <mark class=\"bx\">não</mark>?":{en:"What does a <mark class=\"bx\">no</mark> cost?",es:"¿Cuánto cuesta un <mark class=\"bx\">no</mark>?"},
  "Quando a inteligência fica <mark class=\"bx\">barata</mark>":{en:"When intelligence gets <mark class=\"bx\">cheap</mark>",es:"Cuando la inteligencia se vuelve <mark class=\"bx\">barata</mark>"},
  "Como ser mais <mark class=\"bx\">ambicioso</mark> com a IA":{en:"How to be more <mark class=\"bx\">ambitious</mark> with AI",es:"Cómo ser más <mark class=\"bx\">ambicioso</mark> con la IA"},
  "Seis regras da Pixar para contar uma <mark class=\"bx\">história</mark>":{en:"Six Pixar rules for telling a <mark class=\"bx\">story</mark>",es:"Seis reglas de Pixar para contar una <mark class=\"bx\">historia</mark>"},
  "Marketing orgânico em quatro <mark class=\"bx\">formatos</mark>":{en:"Organic marketing in four <mark class=\"bx\">formats</mark>",es:"Marketing orgánico en cuatro <mark class=\"bx\">formatos</mark>"},
  "Kikubari: a arte de <mark class=\"bx\">surpreender</mark>":{en:"Kikubari: the art of <mark class=\"bx\">surprising</mark>",es:"Kikubari: el arte de <mark class=\"bx\">sorprender</mark>"},
  "Sete jeitos de pensar <mark class=\"bx\">melhor</mark>":{en:"Seven ways to think <mark class=\"bx\">better</mark>",es:"Siete formas de pensar <mark class=\"bx\">mejor</mark>"},
  "Qual pergunta só você faria?":{en:"What question would only you ask?",es:"¿Qué pregunta solo harías tú?"},
  "Um desenho e um exemplo para cada modelo mental.":{en:"One drawing and one example for each mental model.",es:"Un dibujo y un ejemplo para cada modelo mental."}
};
var TITLES={
  'Sobre Lucas Buarque — fundador da IndiqAI e mestrando em CTI na UFRN':{en:'About Lucas Buarque — founder of IndiqAI and master’s student at UFRN',es:'Sobre Lucas Buarque — fundador de IndiqAI y maestrando en la UFRN'},
  'Lucas Buarque — negócios e IA, um caso por semana':{en:'Lucas Buarque — business & AI, one case a week',es:'Lucas Buarque — negocios e IA, un caso por semana'},
  'Volumes — Lucas Buarque':{en:'Volumes — Lucas Buarque',es:'Volúmenes — Lucas Buarque'},
  'Livros — Lucas Buarque':{en:'Books — Lucas Buarque',es:'Libros — Lucas Buarque'},
  'Sobre — Lucas Buarque':{en:'About — Lucas Buarque',es:'Acerca — Lucas Buarque'},
  'Projetos — Lucas Buarque':{en:'Projects — Lucas Buarque',es:'Proyectos — Lucas Buarque'}
};
var ptTitle=document.title;
var tracked=[];
/* textos longos: traduções por bloco, embutidas na própria página (#tx) */
var TX={},txl=[],txEl=document.getElementById('tx');
try{if(txEl)TX=JSON.parse(txEl.textContent)}catch(e){}
if(txEl)(function w(el){if(el.matches('script,style,#lang-toggle'))return;
  if([].some.call(el.childNodes,function(n){return n.nodeType===3&&/[A-Za-zÀ-ÿ]{2}/.test(n.textContent)})){
    var k=el.innerHTML.trim();if(TX[k])txl.push({el:el,pt:el.innerHTML,en:TX[k][0],es:TX[k][1]});return}
  [].forEach.call(el.children,w)})(document.body);
function collect(){
  if(tracked.length)return;
  var sel='.tab span,.hz-pill,.hz-r,.hz-p,.hz-tags span,.hz-b1,.hz-b2,.hz-st span,.ps-k,.ps-h p,.vk,.vc-t,.hk-k,.hk-h,.hk-s,.vc-f span,.vg,.vgo,.vh2,.row-more,.dtile small,.dtile b,.qchip small,.sub-in .k,.subcard h3,.subcard p,.subcard .btn-w,.sub-act small,.legal-s,.h1,.hello,.bhint,.cite-l,.bdet h2,.bdet p,.cite,.eyebrow,.hero-l,.support,.bio p,.win small,.win b,.win span,.h-sm,.tl-y,.tl h3,.tl p,.beg summary,.beg b,.beg span,.plink b,.plink span,.p-meta .tag,.p-meta .mute,.p-main p,.back-b span,.vc-st,.cr-stats span,.cr-stats b,.cr-hero small,.cr-hero p,.cr-hero em,.cr-h small,.ph figcaption,.cv-list small,.cv-list b,.cv-list p';
  [].forEach.call(document.querySelectorAll(sel),function(el){
    var rawH=el.innerHTML.trim(),rawT=el.textContent.trim();
    if(HTML[rawH]){tracked.push({el:el,mode:'html',pt:el.innerHTML,en:HTML[rawH].en,es:HTML[rawH].es});return}
    if(el.querySelector('svg')){
      var svg=el.querySelector('svg').outerHTML;
      var mv=rawT.match(/^Ler o Vol\. (\d+)$/),mn=rawT.match(/^Ler agora · (\d+) telas$/);
      if(mv)tracked.push({el:el,mode:'html',pt:el.innerHTML,en:svg+' Read Vol. '+mv[1],es:svg+' Leer el Vol. '+mv[1]});
      else if(rawT==='Ler agora')tracked.push({el:el,mode:'html',pt:el.innerHTML,en:svg+' Read now',es:svg+' Leer ahora'});
      else if(mn)tracked.push({el:el,mode:'html',pt:el.innerHTML,en:svg+' Read now · '+mn[1]+' screens',es:svg+' Leer ahora · '+mn[1]+' pantallas'});
      return;
    }
    if(TEXT[rawT]){tracked.push({el:el,mode:'text',pt:el.textContent,en:TEXT[rawT].en,es:TEXT[rawT].es});return}
    if(el.classList.contains('vc-st')&&/^Tela \d+ de \d+$/.test(rawT)){
      tracked.push({el:el,mode:'text',pt:rawT,en:rawT.replace(/^Tela (\d+) de (\d+)$/,'Screen $1 of $2'),es:rawT.replace(/^Tela (\d+) de (\d+)$/,'Pantalla $1 de $2')});
    }
  });
}
function apply(lang){
  collect();
  document.documentElement.lang=lang==='en'?'en':(lang==='es'?'es':'pt-BR');
  document.title=lang==='pt'?ptTitle:((TITLES[ptTitle]&&TITLES[ptTitle][lang])||ptTitle);
  tracked.forEach(function(item){
    var val=item[lang]||item.pt;
    if(item.mode==='html')item.el.innerHTML=val;
    else item.el.textContent=val;
  });
  txl.forEach(function(item){item.el.innerHTML=item[lang]||item.pt});
  var h1=lang!=='pt'&&txl.length&&document.querySelector('h1');
  if(h1&&/ — Pith$/.test(ptTitle))document.title=h1.textContent.trim()+' — Pith';
  var box=document.getElementById('lang-toggle');
  if(box){
    [].forEach.call(box.querySelectorAll('button'),function(b){
      var on=b.dataset.lang===lang;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
}
var busy=false;
function switchLang(lang){
  if(busy)return;
  busy=true;
  var root=document.documentElement;
  root.classList.remove('lang-in');
  root.classList.add('lang-out');
  var sh=document.createElement('div');
  sh.className='lang-shimmer';
  document.body.appendChild(sh);
  setTimeout(function(){
    apply(lang);
    root.classList.remove('lang-out');
    root.classList.add('lang-in');
  },135);
  setTimeout(function(){
    root.classList.remove('lang-in');
    if(sh.parentNode)sh.parentNode.removeChild(sh);
    busy=false;
  },420);
}
var bar=document.querySelector('.topline')||document.querySelector('.ah-top');
if(bar){
  var box=document.createElement('div');
  box.id='lang-toggle';box.className='lang-t';box.setAttribute('role','group');box.setAttribute('aria-label','Language');
  [['pt','Português'],['en','English'],['es','Español']].forEach(function(item){
    var b=document.createElement('button');
    b.type='button';b.dataset.lang=item[0];b.title=item[1];b.setAttribute('aria-label',item[1]);
    b.innerHTML=FLAGS[item[0]];
    box.appendChild(b);
  });
  var st=bar.querySelector('.pill-streak');
  if(st)bar.insertBefore(box,st);else bar.appendChild(box);
  var cur='en';
  try{var saved=localStorage.getItem(K);if(saved==='pt'||saved==='en'||saved==='es')cur=saved}catch(e){}
  box.addEventListener('click',function(e){
    var b=e.target.closest('button[data-lang]');
    if(!b||b.dataset.lang===cur)return;
    cur=b.dataset.lang;
    try{localStorage.setItem(K,cur)}catch(err){}
    switchLang(cur);
  });
  apply(cur);
}
})();
