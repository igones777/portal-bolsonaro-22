'use strict';
const el=id=>document.getElementById(id);
const html=(id,text)=>el(id).innerHTML=text;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const unique=arr=>[...new Set(arr)];
const external=(u,t)=>`<a target="_blank" rel="noopener" href="${esc(u)}">${esc(t)} ↗</a>`;
const source=u=>external(u,new URL(u).hostname.replace(/^www\d*\./,''));
const cacheDados=new Map();
function data(name){
 if(!cacheDados.has(name))cacheDados.set(name,fetch('dados/'+name+'.json').then(r=>r.json()));
 return cacheDados.get(name);
}
const ferramentas={};
const options=(id,all,values)=>html(id,`<option value="">${all}</option>`+unique(values).map(v=>`<option>${esc(v)}</option>`).join(''));
function tabs(id,labels,callback){
 html(id,labels.map((v,i)=>`<button aria-pressed="${i===0}">${esc(v)}</button>`).join(''));
 const buttons=[...el(id).children];
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));
  callback(labels[i],i);
 });
 callback(labels[0],0);
}
function menu(open){
 el('menu').setAttribute('aria-expanded',open);
 el('nav').classList.toggle('aberto',open);
}
el('menu').onclick=()=>menu(!el('nav').classList.contains('aberto'));
el('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
const modal=document.querySelector('dialog');
function show(title,body){
 html('conteudo',`<h2 id="titulo">${esc(title)}</h2>${body}`);
 if(!modal.open) modal.showModal();
 modal.scrollTop=0;
}
el('fechar').onclick=()=>modal.close();
modal.onclose=()=>html('conteudo','');
modal.onclick=e=>{
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
};
const small=new Set(["Carlos", "Eduardo", "F2", "Flávio", "J0", "J1", "J10", "J14", "J2", "J3", "J4", "J6", "J7", "J9", "Michelle"]);
const mini=k=>(small.has(k)?'mini/':'fotos/')+k+'.jpg';
const original=k=>k==='J0'?'retrato.jpg':'fotos/'+k+'.jpg';
const pic=(k,title)=>`<button class="foto" data-photo="${k}" aria-label="Ampliar foto de ${esc(title)}"><img loading="lazy" decoding="async" alt="${esc(title)}" src="${mini(k)}"></button>`;
const license=l=>l==='DP'?'Domínio público segundo o Commons':external('https://creativecommons.org/licenses/'+l+'/', 'CC '+l.replaceAll('/',' ').toUpperCase());
const credits={};
const captions={};
function media(fotos,historia,familia,links){
 for(const f of fotos){
  if(f.previa===false)small.delete('J'+f.id);else if(f.previa)small.add('J'+f.id);
  const k='J'+f.id;
  captions[k]=f.legenda;
  credits[k]=`${f.data} · ${external(f.fonte,f.credito)} · ${license(f.licenca)}`;
 }
 function figure(f){
  return pic('J'+f.id,f.legenda)+`<div class="legenda"><strong>${f.legenda}</strong>${credits['J'+f.id]}</div>${salvar('foto:'+f.id)}`;
 }
 options('anoFoto','Todos os anos',fotos.map(f=>f.data.slice(-4)).sort().reverse());
 let cat='';
 function album(){
  html('album',fotos.filter(f=>(!cat||f.categoria===cat)&&f.data.endsWith(el('anoFoto').value)).map(f=>'<div>'+figure(f)+'</div>').join('')||'<p>Nenhuma foto desta categoria no ano escolhido.</p>');
 }
 el('anoFoto').onchange=album;
 tabs('categorias',['Todas',...unique(fotos.map(f=>f.categoria))],(c,i)=>{
  cat=i?c:"";album();
 });
 options('fase','Todos os períodos',historia.map(x=>x.periodo));
 function timeline(){
  const entries=historia.filter(x=>!el('fase').value||x.periodo===el('fase').value);
  html('cronologia',entries.map((x,i)=>`<details ${i?'':'open'}><summary><b>${x.data}</b>${x.titulo}</summary><div class="evento"><div>${figure(fotos.find(f=>f.id===x.foto))}</div><div><p>${x.texto}</p>Fonte · ${source(x.fonte)} ${salvar('evento:'+x.titulo)}</div></div></details>`).join(''));
 }
 function mode(full){
  el('longa').setAttribute('aria-pressed',full);
  el('curta').setAttribute('aria-pressed',!full);
  el('fase').hidden=el('cronologia').hidden=!full;
  el('resumo').hidden=full;
 }
 ferramentas.evento=x=>{
  el('fase').value='';timeline();mode(true);
  const row=el('cronologia').children[historia.indexOf(x)];
  [...el('cronologia').children].forEach(d=>d.open=d===row);
  requestAnimationFrame(()=>row.scrollIntoView());
 };
 el('longa').onclick=()=>mode(true);
 el('curta').onclick=()=>mode(false);
 el('fase').onchange=timeline;timeline();mode(true);
 const by={F2:['Roque de Sá / Agência Senado','by/2.0'],Flávio:['Agência Senado',''],Michelle:['Isac Nóbrega / PR','by/2.0'],Carlos:['Alan Santos / PR','by/2.0'],Eduardo:['Gage Skidmore','by-sa/3.0']};
 for(const [k,[name,l]] of Object.entries(by))credits[k]=external(links[k+'.jpg'],name)+(l?' · '+license(l):'');
 credits.J0='24/04/2019 · Isac Nóbrega / PR · '+license('by/2.0');
 html('autores',external(links['F2.jpg'],'Flávio no Senado · Roque de Sá / Agência Senado · CC BY 2.0')+external(fotos.find(f=>f.id===14).fonte,'Coletiva · Marcos Corrêa / PR · CC BY 2.0')+external(fotos.find(f=>f.id===10).fonte,'Posse · Roque de Sá / Agência Senado · CC BY 2.0'));
 html('perfis',familia.map(([name,k,role,text,more,url,label,ref])=>{
  captions[k]=name+' Bolsonaro';
  return `<div id="${norm(name)}">${pic(k,captions[k])}<div class="legenda">${credits[k]}</div><h3>${captions[k]}</h3><b>${role}</b><p>${text}</p><p>${more}</p>${url.startsWith('#')?'<a href="#tempo">Linha do tempo ↑</a>':external(url,label)} ${ref?' · '+source(ref):''}</div>`;
 }).join(''));
}
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-photo]')?.dataset.photo;
 if(k)show(captions[k],`<img class="ampliada" src="${original(k)}" alt="${esc(captions[k])}"><p class="nota">${credits[k]}</p><a target="_blank" rel="noopener" href="${original(k)}">Abrir em resolução maior ↗</a>`);
});
const date=d=>d.split('-').reverse().join('/');
function library(videos){
 const debates=videos.filter(v=>v.tipo==='Eleitoral');
 const thumb=v=>v.miniatura||'https://i.ytimg.com/vi/'+v.youtube+'/hqdefault.jpg';
 function card(v){
  const n=videos.indexOf(v);
  const label=v.youtube?'Assistir':'Assistir na fonte ↗';
  const attrs=v.youtube?`data-play="${n}"`:`href="${esc(v.fonte)}" target="_blank" rel="noopener"`;
  const tag=v.youtube?'button':'a';
  return `<div><${tag} class="assistir" ${attrs} aria-label="Assistir a ${esc(v.titulo)}"><img loading="lazy" alt="" src="${esc(thumb(v))}"><span>Foto de arquivo</span></${tag}>
   <div class="tag">${date(v.data)} · ${esc(v.canal)} · ${esc(v.tipo)}</div><h3>${esc(v.titulo)}</h3><p>${esc(v.descricao)}</p>
   <${tag} class="ver" ${attrs}>${label}</${tag}> ${external(v.fonte,'Fonte')} ${salvar(chaveVideo(v))}</div>`;
 }
 document.addEventListener('error',e=>{
  const img=e.target;
  if(img.tagName==='IMG'&&img.parentElement.classList.contains('assistir')&&!img.parentElement.classList.contains('sem')){
   img.parentElement.classList.add('sem');
   const choices=['J14','J1','J6','J10','J19','J32'];
   img.src=mini(choices[(Number(img.parentElement.dataset.play)||0)%choices.length]);
  }
 },true);
 document.addEventListener('click',e=>{
  const n=e.target.closest('[data-play]')?.dataset.play;
  if(n===undefined)return;
  const v=videos[n];
  show(v.titulo,`<iframe title="${esc(v.titulo)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1"></iframe><p>${date(v.data)} · ${v.canal} · ${esc(v.descricao)}</p>${external('https://www.youtube.com/watch?v='+v.youtube,'Abrir no YouTube')} · ${external(v.fonte,'Fonte da gravação')}`);
 });
 ferramentas.card=card;
 const years=unique(debates.map(v=>v.data.slice(0,4))).sort().reverse();
 tabs('eleicoes',['Todas as eleições',...years],(year,i)=>{
  html('arquivo',years.filter(y=>!i||year===y).map(y=>`<h3 class="ano">${y}</h3><div class="grid">${debates.filter(v=>v.data.startsWith(y)).map(card).join('')}</div>`).join(''));
 });
 options('categoria','Categorias',videos.map(v=>v.categoria));
 options('ano','Todos os anos',videos.map(v=>v.data.slice(0,4)).sort().reverse());
 options('tipo','Todos os tipos',videos.map(v=>v.tipo).sort());
 let limit=9;
 function filter(){
  const q=norm(el('busca').value.trim());
  const hits=videos.filter(v=>['categoria','tipo'].every(k=>!el(k).value||el(k).value===v[k])&&v.data.startsWith(el('ano').value)&&q.split(/\s+/).every(w=>norm([v.tipo==='Eleitoral'?'Jair Bolsonaro debate presidencial':'',v.titulo,v.canal,v.descricao,v.categoria,v.tipo,v.data].join(' ')).includes(w)));
  el('contagem').textContent=hits.length?`${Math.min(limit,hits.length)} de ${hits.length} vídeos · Acervo com ${videos.length} registros`:'Nenhum vídeo encontrado. Tente outro termo ou limpe os filtros.';
  html('filmes',hits.slice(0,limit).map(card).join(''));
  el('mais').hidden=hits.length<=limit;
 }
 const ids=['categoria','tipo','ano','busca'];
 ids.forEach(id=>el(id).oninput=()=>{limit=9;filter()});
 el('limpar').onclick=()=>{ids.forEach(id=>el(id).value='');limit=9;filter()};
 el('mais').onclick=()=>{limit+=9;filter()};filter();
}
const api='https://dadosabertos.camara.leg.br/api/v2/';
async function query(resource){
 const r=await fetch(api+resource,{signal:AbortSignal.timeout(8500)});
 if(!r.ok)throw Error(r.status);
 return (await r.json()).dados;
}
function parliament(base){
 const stored=new Map(base.map(x=>[x.id,x]));
 let rows=base,limit=12,status='Acervo de 30/12/2026';
 const photo=x=>`<img loading="lazy" alt="${esc(x.nome)}" src="${stored.has(x.id)?'fotos/'+x.id+'.jpg':'https://www.camara.leg.br/internet/deputado/bandep/'+x.id+'.jpg'}">`;
 function list(){
  const q=norm(el('nome').value.trim()),uf=el('estado').value;
  const hits=rows.filter(x=>(!uf||uf===x.siglaUf)&&norm(x.nome+' '+(x.civil||'')).includes(q));
  el('quantos').textContent=`${hits.length} de ${rows.length} parlamentares · ${status} · Câmara dos Deputados`;
  html('lista',hits.slice(0,limit).map(x=>`<button class="pessoa" data-id="${x.id}">${photo(x)}<span><strong>${esc(x.nome)}</strong> PL · ${esc(x.siglaUf)} · Perfil ↗</span></button>`).join(''));
  el('maispl').hidden=limit>=hits.length;
 }
 function refresh(){
  const uf=el('estado').value;
  options('estado','Todos os estados',rows.map(x=>x.siglaUf).sort());
  el('estado').value=uf;list();
 }
 el('nome').oninput=el('estado').onchange=()=>{limit=12;list()};
 el('limpapl').onclick=()=>{el('estado').value=el('nome').value='';limit=12;list()};
 el('maispl').onclick=()=>{limit+=12;list()};
 el('lista').onclick=e=>ferramentas.deputado(Number(e.target.closest('button')?.dataset.id));
 ferramentas.deputado=async id=>{
  const x=rows.find(x=>x.id===id)||stored.get(id);if(!x)return;
  const url='https://www.camara.leg.br/deputados/'+id;
  function bio(x){
   return `<strong>${esc(x.civil||x.nome)}</strong><br>PL · ${esc(x.siglaUf)} · Câmara dos Deputados<br>${esc([x.cidade,x.uf,x.ano].filter(Boolean).join(' · '))}<br>${esc([x.estudo,x.condicao].filter(Boolean).join(' · '))}`;
  }
  function props(ps,when){
   return `<p class="nota">${when} · Autoria ou coautoria</p><ul>${(ps||[]).map(([id,t,d])=>`<li>${external('https://www.camara.leg.br/propostas-legislativas/'+id,t)} · ${esc(d||'Consultar proposição')}</li>`).join('')}</ul>`;
  }
  show(x.nome,`<div class="ficha">${photo(x)}<div id="bioPL">${bio(x)}</div></div>
   <p>${external(url+'/biografia','Biografia completa')} · ${external(url,'Atuação e votações')}</p>
   <h3>Trajetória na Câmara</h3><p>${esc(x.historico?.join(' · ')||'Ver ficha oficial')} </p><p class="nota">Legislaturas e partidos com exercício registrado · ${external(api+'deputados/'+id+'/historico','Histórico oficial')}</p>
   <h3>Proposições</h3><div id="propostas">${props(x.propostas,'Acervo de 30/12/2026')}</div>`);
  const box=el('propostas'),info=el('bioPL');
  if(!x.civil)query('deputados/'+id).then(y=>{
   info.innerHTML=bio({...x,civil:y.nomeCivil,cidade:y.municipioNascimento,uf:y.ufNascimento,estudo:y.escolaridade,ano:y.dataNascimento?.slice(0,4)});
  }).catch(()=>{});
  try{
   const ps=await query('proposicoes?idDeputadoAutor='+id+'&itens=3&ordem=DESC&ordenarPor=id');
   if(ps.length)box.innerHTML=props(ps.map(p=>[Number(p.id),p.siglaTipo+' '+p.numero+'/'+p.ano,p.ementa]),'Consulta à Câmara');
   else if(!x.propostas)box.textContent='Nenhuma proposta retornada pela Câmara.';
  }catch{if(!x.propostas)box.textContent='Consulte a atuação no site da Câmara.'}
 };
 refresh();
 query('deputados?siglaPartido=PL').then(result=>{
  if(!result.length||!result.every(x=>Number.isInteger(x.id)&&x.siglaPartido==='PL'&&x.nome&&x.siglaUf))return;
  rows=result.map(x=>({...stored.get(x.id),...x}));
  status='Lista consultada na abertura da página';refresh();
 }).catch(()=>{});
}
async function news(cache){
 let items=cache,topic=0;
 const editoriais=(await data('imprensa')).map(n=>[n.titulo,n.fonte,n.data+'T12:00:00Z',new URL(n.fonte).hostname,({'Partidos':2,'Congresso':3,'Eleições':4,'Governo':5})[n.assunto]||1]);
 function draw(){
  ferramentas.noticias=[...items,...cache];
  ferramentas.atualizar?.();
  const all=[...editoriais.filter(x=>!items.some(a=>a[1]===x[1])),...items.map(([t,u,d])=>[t,u,d,'Agência Câmara',/governo|base aliada|oposição/i.test(t)?5:/eleiç|eleitor/i.test(t)?4:/senado|câmara|deputad|congresso|comiss|orçamento/i.test(t)?3:1])].sort((a,b)=>Date.parse(b[2])-Date.parse(a[2]));
  const shown=topic?all.filter(x=>x[4]===topic||(topic===4&&x[4]===2)||(topic===5&&x[4]===4)):all.slice(0,6);
  html('manchetes',shown.map(([t,u,d,s])=>`<div><a target="_blank" rel="noopener" href="${esc(u)}"><span class="tag">${esc(s)} · ${new Date(d).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})}</span><h3>${esc(t)} ↗</h3></a>${salvar("noticia:"+u)}</div>`).join('')||'Sem notícias recentes para este tema.');
 }
 tabs('temas',['Destaques','Política nacional','PL','Congresso','Eleições','Governo e oposição'],(_,i)=>{topic=i;draw()});
 el('feed').textContent='Agência Câmara · Arquivo de 30/12/2026 e seleção editorial';
 try{
  const response=await fetch('https://www.camara.leg.br/noticias/rss/ultimas-noticias',{signal:AbortSignal.timeout(8000)});
  const xml=new DOMParser().parseFromString(await response.text(),'application/xml');
  const rows=Array.from(xml.querySelectorAll('item'),n=>['title','link','pubDate'].map(k=>n.querySelector(k)?.textContent)).filter(([t,u,d])=>t&&/^https:\/\/www\.camara\.leg\.br\//.test(u)&&Date.parse(d));
  if(rows.length){items=rows;draw();el('feed').textContent='Agência Câmara · Feed consultado na abertura da página e seleção editorial'}
 }catch{}
}
const events=data('historia');
function fail(id){el(id).textContent='Não foi possível carregar esta seção. Recarregue a página para tentar novamente.'}
const ready=[
Promise.all([data('fotos'),events,data('familia'),data('creditos')]).then(args=>media(...args)).catch(()=>fail('album')),
data('videos').then(library).catch(()=>fail('filmes')),
data('bancada').then(parliament).catch(()=>fail('lista')),
data('noticias').then(news).catch(()=>fail('manchetes'))];

const initial=location.hash;
Promise.all(ready.slice(0,3)).then(()=>{
 if(initial && initial===location.hash && !window.scrollY) el(initial.slice(1))?.scrollIntoView({behavior:'instant'});
});
