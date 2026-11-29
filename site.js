const $=s=>document.querySelector(s), page=document.body.dataset.page, root=$('#content');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=v=>{try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?esc(v):''}catch{return ''}};
const load=async k=>{const r=await fetch(`${k}.json`);if(!r.ok)throw Error('Chargement impossible');return r.json()};
const cover=(b,large=false)=>b.couverture?`<img class="cover ${large?'large':''}" src="${safe(b.couverture)}" alt="Couverture de ${esc(b.titre)}">`:`<div class="cover ${large?'large':''}"><div>RAVEN COLE<br><br>${esc(b.titre)}<br><small>Couverture à venir</small></div></div>`;
const motion=$('#motion');try{if(localStorage.getItem('reduce')==='1')document.body.classList.add('reduce')}catch{};motion.onclick=()=>{const on=document.body.classList.toggle('reduce');motion.textContent=on?'Activer les animations':'Réduire les animations';try{localStorage.setItem('reduce',on?'1':'0')}catch{}};
const lamp=$('.lamp');if(lamp)lamp.onclick=()=>{const on=$('.scene').classList.toggle('dark');lamp.setAttribute('aria-pressed',String(on));lamp.querySelector('span').textContent=on?'Allumer la lampe':'Éteindre la lampe'};
async function init(){if(!root)return; if(page==='livres'){const books=await load('romans');root.innerHTML='<div class="filters"></div><div class="cards"></div>';const filters=['genre','serie','statut'];for(const f of filters){const s=document.createElement('select');s.setAttribute('aria-label',f);s.innerHTML=`<option value="">${{genre:'Tous les genres',serie:'Toutes les séries',statut:'Tous les statuts'}[f]}</option>`+[...new Set(books.map(b=>b[f]).filter(Boolean))].map(v=>`<option>${esc(v)}</option>`).join('');s.dataset.field=f;s.onchange=render;$('.filters').append(s)}function render(){const results=books.filter(b=>[...document.querySelectorAll('select')].every(s=>!s.value||b[s.dataset.field]===s.value));$('.cards').innerHTML=results.map(b=>`<article class="book">${cover(b)}<h2>${esc(b.titre)}</h2><p class="status">${esc(b.genre)} · ${esc(b.statut)}</p><p>${esc(b.description)}</p>${b.tome?`<p>Tome ${esc(b.tome)}</p>`:''}${b.date?`<p>${esc(b.date)}</p>`:''}<a class="btn" href="roman.html?id=${encodeURIComponent(b.id)}">Découvrir le roman</a></article>`).join('')||'Aucun roman correspondant.'}render()}
else if(page==='roman'){const books=await load('romans'), b=books.find(x=>x.id===new URLSearchParams(location.search).get('id'));if(!b){root.innerHTML='Roman introuvable. <a href="livres.html">Voir les romans</a>';return}$('.page h1').textContent=b.titre;document.title=b.titre+' | Raven Cole';root.innerHTML=`${cover(b,true)}<p class="status">${esc(b.genre)} · ${esc(b.statut)}</p><h2>${esc(b.sousTitre)}</h2><p>${esc(b.resume||b.description)}</p>${[['Pages',b.pages],['Publication',b.date],['ISBN',b.isbn],['Formats',(b.formats||[]).join(', ')]].filter(x=>x[1]).map(x=>`<p>${x[0]} : ${esc(x[1])}</p>`).join('')}${b.extrait?`<h2>Extrait</h2><p>${esc(b.extrait)}</p>`:''}${(b.achats||[]).filter(a=>safe(a.url)).map(a=>`<a class="btn" href="${safe(a.url)}">${esc(a.nom)}</a>`).join(' ')}${b.serie?books.filter(x=>x.serie===b.serie&&x.id!==b.id).map(x=>`<p><a href="roman.html?id=${encodeURIComponent(x.id)}">${esc(x.titre)}</a></p>`).join(''):''}`}
else if(page==='auteur'){const a=await load('auteur');root.innerHTML=`<article class="panel">${a.portrait?`<img class="portrait" src="${safe(a.portrait)}" alt="Portrait de Raven Cole">`:''}<h2>${esc(a.nom)}</h2><p>${esc(a.biographie)}</p>${a.parcours?`<h2>Parcours</h2><p>${esc(a.parcours)}</p>`:''}${a.inspirations?`<h2>Inspirations</h2><p>${esc(a.inspirations)}</p>`:''}<blockquote>${esc(a.citation)}</blockquote></article>`}
else if(page==='projets'){const a=await load('projets');root.innerHTML='<div class="cards">'+a.map(b=>`<article class="panel">${cover(b)}<h2>${esc(b.titre)}</h2><p>${esc(b.genre)} · ${esc(b.etape)}</p><p>${esc(b.description)}</p>${typeof b.progression==='number'?`<progress max="100" value="${Math.max(0,Math.min(100,b.progression))}"></progress><p>${esc(b.progression)} %</p>`:'<p class="muted">Progression non communiquée</p>'}${b.date?`<p>Sortie envisagée : ${esc(b.date)}</p>`:''}</article>`).join('')+'</div>'}
else if(page==='actualites'){const a=await load('actualites');root.innerHTML=a.sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(b=>`<article class="panel"><time>${esc(b.date)}</time><h2>${esc(b.titre)}</h2><p>${esc(b.texte)}</p></article>`).join('')||'<p>Les prochaines actualités seront publiées ici.</p>'}
else if(page==='contact'){const c=await load('contact');const configured=/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(c.formspree);root.innerHTML=`<form method="POST" ${configured?`action="${esc(c.formspree)}"`:''}><label>Nom et prénom<input name="nom" required autocomplete="name"></label><label>Adresse e-mail<input name="email" type="email" required autocomplete="email"></label><label>Sujet<input name="sujet" required></label><label>Message<textarea name="message" required></textarea></label><button ${configured?'':'disabled'}>Envoyer mon message</button>${configured?'':'<p>Le formulaire sera disponible après configuration de l’adresse d’envoi.</p>'}</form>${c.email?`<p>${esc(c.email)}</p>`:''}${(c.reseaux||[]).filter(a=>safe(a.url)).map(a=>`<p><a href="${safe(a.url)}">${esc(a.nom)}</a></p>`).join('')}`;if(!configured)$('form').onsubmit=e=>e.preventDefault()}}
init().catch(()=>{if(root)root.textContent='Impossible de charger le contenu. Veuillez réessayer.'});

// Menu tactile accessible et commande de lampe synchronisée.
const menuButton=$('.menu-toggle'), navigation=$('#navigation');
if(menuButton&&navigation){menuButton.addEventListener('click',()=>{const open=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'× Fermer':'☰ Menu'});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navigation.classList.contains('open')){menuButton.click();menuButton.focus()}});for(const a of navigation.querySelectorAll('a')){if(a.getAttribute('href')===`${page}.html`||(page==='roman'&&a.getAttribute('href')==='livres.html'))a.setAttribute('aria-current','page')}}
const mobileLamp=$('.mobile-lamp');if(lamp&&mobileLamp){const syncLamp=()=>{mobileLamp.textContent=lamp.querySelector('span').textContent;mobileLamp.setAttribute('aria-pressed',lamp.getAttribute('aria-pressed'))};lamp.addEventListener('click',syncLamp);mobileLamp.addEventListener('click',()=>lamp.click());syncLamp()}

// Séquences cinématographiques avant la navigation, sans dépendance externe.
if(page==='index'){
 const sequences={
 'livres.html':{kind:'book',title:'Mes romans',line:'Chaque livre est une porte vers un autre monde.'},
 'contact.html':{kind:'type',title:'Contacter l’auteur',line:'Cher lecteur,\n\nUne histoire commence parfois par quelques mots.\nÉcrivez-moi…\n\nRaven Cole'},
 'projets.html':{kind:'journal',title:'Projets en cours',line:'Les histoires de demain prennent forme ici.'},
 'auteur.html':{kind:'frame',title:'Raven Cole',line:'Derrière les mots, un auteur.'},
 'actualites.html':{kind:'papers',title:'Actualités',line:'Les dernières nouvelles du bureau.'}
 };
 let active=false;
 document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const href=a.getAttribute('href'),s=sequences[href];if(!s||document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 e.preventDefault();if(active)return;active=true;
 const dialog=document.createElement('dialog');dialog.className='cinema';dialog.setAttribute('aria-label',s.title);
 dialog.innerHTML=`<div class="cinema-stage ${s.kind}"><div class="cinema-object"><div class="cinema-paper"><small>RAVEN COLE</small><h2>${esc(s.title)}</h2><p class="cinema-writing"></p></div><div class="cinema-cover"><span>RAVEN COLE</span><b>${esc(s.title)}</b><i>❦</i></div></div></div><a class="cinema-skip" href="${href}">Passer l’animation ›</a>`;
 document.body.append(dialog);dialog.showModal();dialog.querySelector('.cinema-skip').focus();
 const writing=dialog.querySelector('.cinema-writing');let typing;const go=()=>{clearInterval(typing);location.assign(href)};
 dialog.addEventListener('cancel',e=>{e.preventDefault();go()});
 if(s.kind==='type'){let n=0;typing=setInterval(()=>{writing.textContent=s.line.slice(0,++n);if(n>=s.line.length)clearInterval(typing)},32)}else writing.textContent=s.line;
 setTimeout(go,s.kind==='type'?Math.max(3500,s.line.length*32+650):1900);
 });
 window.addEventListener('pageshow',e=>{if(e.persisted){document.querySelector('.cinema')?.remove();active=false}});
}
