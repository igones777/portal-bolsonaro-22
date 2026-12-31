'use strict';
// Funções compartilhadas com os cartões existentes. Sem identificadores de visitante.
const prefix='portal22.v1.';
const catalogo=new Map();
const secoes={
 buscar:'Pesquisa geral',presidencia:'Arquivo da Presidência',campanhas:'Campanhas',mapa:'Mapa político',eleicoesTSE:'Resultados e comparações',
 imprensa:'Notícias históricas',entrevistas:'Entrevistas e podcasts',documentos:'Documentos',falas:'Frases e discursos',perfisPoliticos:'Perfis individuais',hoje:'Nesta data na história',favoritos:'Favoritos',acessos:'Mais acessados',boletim:'Newsletter'
};
let ufAtual='SP',baseUF,baseTSE,basePL,privado=false;
const consulta=()=>location.hash.slice(1).split('/')[0];
function ler(k){
 try{return JSON.parse(localStorage.getItem(prefix+k))||{}}catch{return {}}
}
const salvos=ler('estrelas'),visitas=ler('visitas');
function gravar(k,v){
 try{localStorage.setItem(prefix+k,JSON.stringify(v))}
 catch{privado=true;aviso('Armazenamento indisponível. As alterações valem só nesta página.')}
}
function aviso(t){const a=document.getElementById('aviso');if(a)a.textContent=t}
function chaveVideo(v){return 'video:'+(v.youtube||v.fonte)}
function salvar(id){
 const ativo=!!salvos[id];
 return `<button class="estrela" data-save="${esc(id)}" aria-pressed="${ativo}">${ativo?'★ Salvo':'☆ Salvar'}</button>`;
}
function contar(id){
 if(!catalogo.has(id)||!ler('medir').sim)return;
 visitas[id]=(visitas[id]||0)+1;gravar('visitas',visitas);
}
function anoDe(s){return String(s).match(/\b(?:19|20)\d\d\b/)?.[0]||''}
function exibirData(s){
 return /^\d{4}-\d{2}(-\d{2})?$/.test(s)?date(s):s;
}
function intervalo(x){
 const anos=x.data.match(/\b(?:19|20)\d\d\b/g)||[];
 return anos.length===2?Array.from({length:+anos[1]-anos[0]+1},(_,i)=>String(+anos[0]+i)):anos;
}
function indexar(id,grupo,titulo,data,descricao,fonte,it,tema=''){
 const x={id,grupo,titulo,data,descricao,fonte,it,tema};
 x.anos=intervalo(x);
 x.texto=norm([titulo,grupo,data,exibirData(data),descricao,tema,...x.anos].join(' '));
 if(!catalogo.has(id))catalogo.set(id,x);
}
const listaTotal=()=>[...catalogo.values()];
function juntarNoticias(){
 for(const [t,u,d,s='Agência Câmara'] of ferramentas.noticias||[]){
  if(!d||!u)continue;
  indexar('noticia:'+u,'Notícias',t,new Date(d).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),s,u,null,s);
 }
 for(const [id,f] of Object.entries(salvos)){
  if(id.startsWith('noticia:')&&typeof f?.titulo==='string'&&/^https:\/\/www\.camara\.leg\.br\//.test(f.fonte)&&!catalogo.has(id))indexar(id,'Notícias',f.titulo,String(f.data),'Agência Câmara',f.fonte,null,'Agência Câmara');
 }
}
function ufLink(uf){return '#mapa/'+uf}
function perfil(x){
 const {id,titulo,it,fonte,descricao}=x;
 if(id.startsWith('dep:')){ferramentas.deputado(it.id);return}
 let image='',links='',extra='';
 if(id.startsWith('familia:')){
  image=pic(it[1],titulo);extra=credits[it[1]];links=(it[5].startsWith('#')?'<a href="#tempo">Cronologia</a>':external(it[5],it[6]))+(it[7]?' · '+source(it[7]):'');
 }else if(id.startsWith('sen:')){
  image=`<img loading="lazy" src="https://www.senado.leg.br/senadores/img/fotos-oficiais/senador${it.codigo}.jpg" alt="${esc(titulo)}" class="senador">`;
  extra=external('https://legis.senado.leg.br/dadosabertos/senador/'+it.codigo+'.json','Foto e biografia · Senado Federal');links=external(fonte,'Mandatos, biografia e atuação no Senado');
 }else if(it?.uf){links=external(fonte,'Governo estadual')+' · '+external(baseUF[it.uf].perfil,'Trajetória e referências')}
 else links=source(fonte);
 show(titulo,`<div class="retrato">${image}${extra}</div><p>${esc(descricao)}</p>${links}`);
}
function abrir(x){
 if(x.grupo==='Fotografias'){
  const k='J'+x.it.id;
  show(x.titulo,`<img class="ampliada" src="${original(k)}" alt="${esc(x.titulo)}"><p>${credits[k]}</p>${external(original(k),'Abrir imagem')} ${salvar(x.id)}`);
 }else if(x.grupo==='Linha do tempo'){
  show(x.titulo,`<p>${esc(x.data)} · ${esc(x.tema)}</p>${pic('J'+x.it.foto,x.titulo)}<div class="nota">${credits['J'+x.it.foto]}</div><p>${esc(x.descricao)}</p>${source(x.fonte)} ${salvar(x.id)}`);
 }else perfil(x);
}
function item(x){
 if(x.id.startsWith('video:'))return ferramentas.card(x.it);
 if(x.grupo==='Resultados')return '<div class="registro"><h4>'+esc(x.titulo)+'</h4><p>'+esc(x.descricao)+'</p><a href="#eleicoesTSE/'+x.it.uf+'">Ver comparação →</a></div>';
 const interno=/^(foto|evento|dep|sen|gov|familia|equipe):/.test(x.id);
 const salvarOk=/^(foto|evento|noticia|doc|fala):/.test(x.id);
 const img=x.grupo==='Fotografias'?pic('J'+x.it.id,x.titulo):x.id.startsWith('dep:')?`<img class="avatar" loading="lazy" src="fotos/${x.it.id}.jpg" alt="">`:x.id.startsWith('familia:')?pic(x.it[1],x.titulo):'';
 let acao=interno?`<button class="ver" data-open="${esc(x.id)}">${x.grupo==='Fotografias'?'Ampliar':x.grupo==='Linha do tempo'?'Ler acontecimento':'Ver perfil'}</button>`:`<a data-read="${esc(x.id)}" href="${esc(x.fonte)}" target="_blank" rel="noopener">${x.grupo==='Notícias'?'Ler notícia':'Consultar fonte'} ↗</a>`;
 return `<div class="registro">${img}<div class="tag">${esc([exibirData(x.data),x.grupo,x.tema].filter(Boolean).join(' · '))}</div><h4>${esc(x.titulo)}</h4><p class="completo">${esc(x.grupo==='Fotografias'?x.it.credito:['Linha do tempo','Família','Senado'].includes(x.grupo)&&x.descricao.length>130?x.descricao.slice(0,127)+'…':x.descricao)}</p>${acao} ${salvarOk?salvar(x.id):''}</div>`;
}
function resultados(rows,limite=9){
 let n=limite;
 html('resultado','<div class="nota" role="status"></div><div class="grid"></div><button class="mais">Ver mais ↓</button>');
 const [status,grid,more]=el('resultado').children;
 function render(){
  status.textContent=rows.length?`${Math.min(n,rows.length)} de ${rows.length} registros`:'Nenhum registro para esta seleção.';
  grid.innerHTML=rows.slice(0,n).map(item).join('');
  more.hidden=n>=rows.length;
 }
 more.onclick=()=>{n+=limite;render()};render();
}
const seletor=(id,label)=>`<select aria-label="${label}" id="${id}"></select>`;
const buscaArquivo='<input id="consulta" type="search" placeholder="Buscar por nome, assunto ou data" aria-label="Buscar no acervo">';
const anoFiltro=seletor('anoAcervo','Ano do acervo');
function pesquisa(rows,tema=false){
 html('controle',buscaArquivo+anoFiltro+seletor('classe',tema?'Assunto':'Categoria')+seletor('ordem','Ordenação')+'<button id="zerar">Limpar</button>');
 const group=x=>tema?x.tema:x.grupo;
 options('anoAcervo','Todos os anos',rows.flatMap(x=>x.anos).sort().reverse());
 options('classe',tema?'Todos os assuntos':'Todas as categorias',rows.map(group).filter(Boolean).sort());
 options('ordem','Relevância',['Mais recentes','Mais antigos']);
 function run(){
  const val=norm(el('consulta').value.trim()),parts=val.split(/\s+/);
  const year=el('anoAcervo').value,cat=el('classe').value;
  const hits=rows.filter(x=>(!year||x.anos.includes(year))&&(!cat||cat===group(x))&&parts.every(p=>x.texto.includes(p)));
  const score=x=>val?(norm(x.titulo)===val?100:0)+parts.reduce((n,p)=>n+Number(norm(x.titulo).includes(p)),0):0;
  const dir=el('ordem').value==='Mais antigos'?1:-1;
  hits.sort((a,b)=>(el('ordem').value?0:score(b)-score(a))||dir*a.sort.localeCompare(b.sort));
  resultados(hits);
 }
 for(const x of rows)x.sort=ordemData(x.data);
 el('controle').oninput=run;
 el('zerar').onclick=()=>{for(const e of el('controle').querySelectorAll('input,select'))e.value='';run()};
 run();
}
function ordemData(s){
 if(/^\d{4}-\d\d/.test(s))return s;
 if(/^\d\d\/\d\d\/\d{4}$/.test(s))return date(s).replaceAll('/','-');
 const m=norm(s).match(/(?:(\d\d) )?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/);
 return anoDe(s)+(m?'-'+String(1+'jan fev mar abr mai jun jul ago set out nov dez'.split(' ').indexOf(m[2])).padStart(2,'0')+'-'+(m[1]||'01'):'');
}
function colecao(campanha){
 const years=campanha?['2018','2022']:['2019','2020','2021','2022'];
 const all=listaTotal().filter(x=>{
  if(!years.includes(x.anos[0])||x.grupo==='Resultados')return false;
  if(campanha)return (x.grupo==='Linha do tempo'&&/2018|out. 2022/.test(x.data))||x.it?.id===40||x.it?.tipo==='Podcast'||x.tema==='Entrevistas'||x.tema==='Eleições'||x.tema==='Campanhas eleitorais'||x.grupo==='Debates'||x.grupo==='Propagandas'||x.grupo==='Entrevistas'||x.id.startsWith('video:')&&/elei|campanha|presidente eleito|urnas/.test(x.texto)||x.it?.tipo==='Coletiva';
  return x.grupo!=='Equipe'&&!['Campanhas eleitorais','Eleições'].includes(x.tema)&&!['Propagandas','Debates'].includes(x.grupo);
 });
 const team=listaTotal().filter(x=>x.grupo==='Equipe');
 html('controle',anoFiltro+seletor('grupo','Tipo de registro'));
 options('anoAcervo','Todos os anos',years);
 options('grupo','Todos os registros',[...all.map(x=>x.grupo),...(campanha?[]:['Equipe','Viagens','Políticas públicas'])]);
 function run(){
  const ano=el('anoAcervo').value,grupo=el('grupo').value;
  const list=grupo==='Equipe'?team:all;
  const filtra=x=>grupo==='Viagens'?['Viagens','Encontros internacionais','Viagens pelo Brasil'].includes(x.tema):grupo==='Políticas públicas'?x.grupo==='Documentos'&&!['Discurso','Pronunciamento','Entrevista'].includes(x.tema):!grupo||x.grupo===grupo;
  resultados(list.filter(x=>(!ano||x.anos.includes(ano))&&filtra(x)).sort((a,b)=>ordemData(a.data).localeCompare(ordemData(b.data))));
 }
 el('controle').oninput=run;run();
}
function nestaData(){
 const hoje=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
 const rows=listaTotal().filter(x=>/^\d{4}-\d\d-\d\d$/.test(ordemData(x.data))&&!['Senado','Governos estaduais','Deputados'].includes(x.grupo));
 html('controle',`<input type="date" aria-label="Data de referência" id="calendario" max="${hoje}" value="${hoje}"><button id="agora">Hoje</button>`);
 function run(){
  const dia=el('calendario').value||hoje;
  const before=rows.filter(x=>ordemData(x.data).slice(0,4)<dia.slice(0,4));
  const same=before.filter(x=>ordemData(x.data).slice(5)===dia.slice(5));
  const distance=x=>(Date.parse('2000-'+ordemData(x.data).slice(5))-Date.parse('2000-'+dia.slice(5))+31622400000)%31622400000;
  el('descricao').textContent=same.length?'Registros do mesmo dia e mês em anos anteriores.':'Sem registro para este dia. Próximas datas do arquivo, com o dia original indicado.';
  resultados(same.length?same:before.sort((a,b)=>distance(a)-distance(b)).slice(0,6));
 }
 el('calendario').onchange=run;el('agora').onclick=()=>{el('calendario').value=hoje;run()};run();
}
function estadosOptions(extras=false){
 const options=Object.entries(baseUF).map(([uf,x])=>`<option value="${uf}">${x.nome} (${uf})</option>`);
 return (extras?'<option value="BR">Brasil</option><option value="ZZ">Exterior</option>':'')+options.join('');
}
const nomesCargos=u=>`<h4>Governo</h4>${pessoaBotao('gov:'+u)}<h4>Senado Federal</h4>${baseUF[u].senado.map(([,p,c])=>pessoaBotao('sen:'+c,p)).join('')}<h4>Deputados federais do PL</h4>${basePL.filter(d=>d.siglaUf===u).map(d=>pessoaBotao('dep:'+d.id)).join('')||'Nenhum na lista de referência.'}`;
function pessoaBotao(id,p=''){
 return `<button class="pessoaMapa" data-open="${id}">${esc(catalogo.get(id).titulo)} ${esc(p)} ↗</button>`;
}
async function mapa(){
 const fromURL=location.hash.split('/')[1];
 if(Object.hasOwn(baseUF,fromURL))ufAtual=fromURL;
 html('controle',`<select id="ufMapa" aria-label="Selecionar unidade federativa">${estadosOptions()}</select><a id="verUF">Resultados eleitorais →</a>`);
 html('resultado',`<div class="mapa"><div><svg id="brasil" viewBox="0 0 810 820" role="group" aria-label="Unidades federativas do Brasil"></svg><p class="nota">IBGE · Limites simplificados. Use também a lista acima para selecionar estados pequenos.</p></div><div id="cargos"></div></div>`);
 const svg=el('brasil');
 function selectUF(u){
  ufAtual=u;
  el('ufMapa').value=u;
  el('verUF').href='#eleicoesTSE/'+u;
  html('cargos',`<h3>${baseUF[u].nome}</h3>${nomesCargos(u)}<p class="nota">Referência de 30/12/2026 · ${external(baseUF[u].site,'Portal do governo')} · <a href="#fontes">Fontes do mapa</a></p>`);
  for(const node of svg.querySelectorAll('[data-uf]'))node.setAttribute('aria-pressed',node.dataset.uf===u);
 }
 function changeUF(uf){selectUF(uf);history.replaceState(null,'',ufLink(uf))}
 el('ufMapa').onchange=e=>changeUF(e.target.value);
 selectUF(ufAtual);
 const xy=([lon,lat])=>[Math.round((lon+74.5)*19.4),Math.round((6.2-lat)*20)];
 const labels={AC:[-70,-9.1],AM:[-64.5,-4.5],RR:[-61,2],PA:[-52.8,-4],AP:[-51.5,1.3],RO:[-63,-11],MT:[-56,-13],MS:[-55,-20.5],TO:[-48.5,-10],MA:[-45.5,-5.3],PI:[-42.7,-7.9],CE:[-39.5,-5.3],RN:[-35.8,-5.6],PB:[-36.8,-7.1],PE:[-39,-8.3],AL:[-36.2,-9.8],SE:[-37.4,-11.2],BA:[-41.6,-12.6],GO:[-50.4,-16],DF:[-47.8,-15.8],MG:[-44.7,-18.6],ES:[-40.5,-19.4],RJ:[-42.5,-22.4],SP:[-48.6,-22.5],PR:[-51.5,-24.6],SC:[-50.4,-27.3],RS:[-53,-30]};
 try{
  const geo=await (await fetch('dados/brasil.geojson')).json();
  const shapes=geo.features.map(f=>{
   const uf=Object.keys(baseUF).find(u=>baseUF[u].codigo===String(f.properties.codarea));
   const g=f.geometry;
   const paths=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
   const path=paths.map(r=>'M'+r.map(point=>xy(point).join(',')).join('L')+'Z').join('');
   const [x,y]=xy(labels[uf]);
   return `<g role="button" tabindex="0" data-uf="${uf}" aria-label="${baseUF[uf].nome}"><title>${baseUF[uf].nome}</title><path d="${path}" fill-rule="evenodd"/><text x="${x}" y="${y}">${uf}</text></g>`;
  });
  if(!svg.isConnected)return;
  svg.innerHTML=shapes.join('');
  svg.onclick=e=>{const u=e.target.closest('[data-uf]')?.dataset.uf;if(u)changeUF(u)};
  svg.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();svg.onclick(e)}};
  selectUF(ufAtual);
 }catch{svg.outerHTML='<p>Mapa indisponível. Selecione o estado pela lista.</p>'}
}
const num=n=>n.toLocaleString('pt-BR');
const dec=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const soma=obj=>Object.values(obj).reduce((a,b)=>a+b,0);
function comparacao(){
 const regiao=location.hash.split('/')[1];
 html('controle',`<select aria-label="Região eleitoral" id="regiao">${estadosOptions(true)}</select><select id="turno" aria-label="Turno"><option value="2">2º turno</option><option value="1">1º turno</option></select>`);
 if(Object.hasOwn(baseTSE[2018],regiao))el('regiao').value=regiao;
 function run(){
  const u=el('regiao').value,t=el('turno').value;
  const values=[];
  const cards=[2018,2022].map(y=>{
   const lines=baseTSE[y][u][t],total=soma(lines);
   values.push(100*lines['JAIR BOLSONARO']/total);
   return `<div><h4>${y} · ${t}º turno</h4><p>${num(total)} votos válidos</p>${Object.entries(lines).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="voto"><strong>${k}</strong><span>${num(n)} · ${dec(100*n/total)}%</span><progress aria-label="${k}" value="${n}" max="${total}"></progress></div>`).join('')}${external('https://dadosabertos.tse.jus.br/dataset/resultados-'+y,'Dados oficiais do TSE')} </div>`;
  }).join('');
  const delta=values[1]-values[0];
  html('resultado',`<p>Variação da parcela de votos válidos de Jair Bolsonaro entre 2018 e 2022 em <b>${el('regiao').selectedOptions[0].text} · ${delta>0?'+':''}${dec(delta)} pontos percentuais</b>.</p><div class="dupla">${cards}</div><p class="nota">Soma dos votos nominais válidos para presidente por município e zona eleitoral. O Brasil inclui o exterior. Brancos e nulos ficam fora do cálculo. Percentuais arredondados após a soma. ${external('https://github.com/igones777/portal-bolsonaro-22/blob/main/apurar.py','Método')}</p>`);
 }
 el('controle').oninput=run;run();
}
function estatisticas(){
 const enabled=!!ler('medir').sim;
 html('controle',`<button id="ligar">${enabled?'Pausar contagem':'Ativar contagem neste navegador'}</button><button id="apagar">Apagar histórico local</button>`);
 el('ligar').onclick=()=>{gravar('medir',{sim:!enabled});estatisticas()};
 el('apagar').onclick=()=>{Object.keys(visitas).forEach(k=>delete visitas[k]);gravar('visitas',{});estatisticas()};
 const hits=Object.entries(visitas).filter(([id])=>catalogo.has(id)).sort((a,b)=>b[1]-a[1]).slice(0,10);
 html('resultado',hits.map(([k,v],i)=>`<p>${i+1}. ${esc(catalogo.get(k).titulo)} · <b>${v} ${v===1?'abertura':'aberturas'}</b></p>`).join('')||'<p>Ainda não há aberturas registradas.</p>');
}
function pagina(scroll=true){
 const page=consulta();
 if(!Object.hasOwn(secoes,page))return;
 if(page==='mapa'&&el('ufMapa')&&el('brasil')?.children.length&&location.hash.includes('/')){
  const g=el('brasil').querySelector('[aria-pressed=true]');
  if(g?.dataset.uf===location.hash.split('/')[1])return;
 }
 el('painel').hidden=false;
 el('secao').textContent=secoes[page];
 el('controle').oninput=null;
 html('controle','');html('resultado','');html('descricao','');
 for(const a of el('indice').children)a.setAttribute('aria-current',a.hash==='#'+page?'page':'false');
 const all=listaTotal();
 const intro=t=>html('descricao',`<p>${t}</p>`);
 switch(page){
 case 'mapa':intro('Composição em 30 de dezembro de 2026. Escolha a unidade federativa para consultar os representantes em exercício na data de referência.');mapa();break;
 case 'eleicoesTSE':intro('Presidência da República · 2018 e 2022. Compare a mesma etapa das duas eleições.');comparacao();break;
 case 'presidencia':intro('De janeiro de 2019 a dezembro de 2022. Filtre por ano e tipo. Em Equipe, os intervalos indicam anos de atuação, incluindo trocas dentro do mesmo ano. <a href="#eleicoesTSE">Ver também as eleições</a>.');colecao(false);break;
 case 'campanhas':intro('Documentos, entrevistas, peças eleitorais das campanhas e registros das urnas. <a href="#debates">Debates</a> · <a href="#eleicoesTSE">Resultados do TSE</a>');colecao(true);break;
 case 'buscar':pesquisa(all);break;
 case 'imprensa':pesquisa(all.filter(x=>x.grupo==='Notícias'),true);break;
 case 'perfisPoliticos':pesquisa(all.filter(x=>/^(gov|sen|dep|familia|equipe):/.test(x.id)));break;
 case 'entrevistas':intro('Sabatinas, coletivas e conversas em estúdio. A duração e a disponibilidade dependem da emissora.');pesquisa(all.filter(x=>x.grupo==='Entrevistas'),true);break;
 case 'documentos':pesquisa(all.filter(x=>x.grupo==='Documentos'),true);break;
 case 'falas':intro('Trechos de discursos com a data e o contexto da fala. Consulte a fonte para ler a íntegra.');pesquisa(all.filter(x=>['Frases','Discursos'].includes(x.grupo)));break;
 case 'hoje':nestaData();break;
 case 'favoritos':intro('Os favoritos ficam neste navegador. Para remover um item, clique em ★ Salvo. Limpar os dados deste site também apaga os favoritos.');const saved=Object.keys(salvos).reverse().map(k=>catalogo.get(k)).filter(Boolean);if(saved.length)resultados(saved);else html('resultado','<p>Nenhum favorito salvo. Use ☆ Salvar nos cartões do acervo.</p>');break;
 case 'acessos':intro('Ranking pessoal, apenas neste navegador. Com a sua autorização, contamos aberturas de fichas, fontes, vídeos e fotos. Não contamos reproduções concluídas nem enviamos o histórico a um servidor.');estatisticas();break;
 case 'boletim':intro('Receba os boletins editoriais por e-mail pelo GitHub. Entre na sua conta e selecione Watch → Custom → Releases → Apply. Em Notifications, habilite e-mail para repositórios acompanhados. Cancele em Watch quando quiser. O portal não recebe seu endereço.');html('resultado',`<p>${external('https://github.com/igones777/portal-bolsonaro-22','Assinar pelo GitHub')} · ${external('https://github.com/settings/notifications','Preferências de e-mail')}</p><p>Prefere um leitor de notícias? <a href="boletim.xml">Assinar por RSS</a>.</p><h4>Edição 01 · O acervo em números</h4><p>Consulte as votações de 2018 e 2022 no <a href="#eleicoesTSE">comparativo do TSE</a>, veja as equipes de governo no <a href="#presidencia">arquivo da Presidência</a> e explore as 27 unidades federativas no <a href="#mapa">mapa político</a>.</p>`);
 }
 if(scroll)el('painel').scrollIntoView();
}
function initArchive([fotos,historia,familia,videos,pl,ufs,tse,documentos,frases,imprensa,equipe]){
 basePL=pl;baseUF=ufs;baseTSE=tse;
 for(const f of fotos)indexar('foto:'+f.id,'Fotografias',f.legenda,f.data,f.credito,f.fonte,f,f.categoria);
 for(const h of historia)indexar('evento:'+h.titulo,'Linha do tempo',h.titulo,h.data,h.texto,h.fonte,h,h.periodo);
 for(const v of videos)indexar(chaveVideo(v),v.categoria,v.titulo,v.data,v.canal+' · '+v.descricao+(v.tipo==='Eleitoral'?' Debate presidencial Jair Bolsonaro':''),v.fonte,v,v.tipo);
 for(const [a,g,items] of [['doc','Documentos',documentos],['noticia','Notícias',imprensa],['fala','Frases',frases],['equipe','Equipe',equipe]]){
  for(const x of items)indexar(a+':'+(a==='equipe'?x.titulo+x.descricao+x.data:x.fonte),g,x.titulo,x.data,x.descricao||new URL(x.fonte).hostname,x.fonte,x,x.assunto||'');
 }
 for(const f of familia)indexar('familia:'+f[1],'Família',f[0]+' Bolsonaro','',f.slice(2,5).join(' '),f[5],f);
 for(const p of pl)indexar('dep:'+p.id,'Deputados',p.nome,'2026',`PL · ${p.siglaUf} · ${p.civil} · ${p.cidade||''} ${p.ano||''}`,'https://www.camara.leg.br/deputados/'+p.id,p,ufs[p.siglaUf].nome);
 for(const [uf,p] of Object.entries(ufs)){
  indexar('gov:'+uf,'Governos estaduais',p.governo,'2026','Chefia do Executivo · '+p.nome+' ('+uf+') em 30/12/2026.',p.site,{uf},uf);
  for(const [name,party,codigo] of p.senado){
   const bio=p.biografias[codigo];
   indexar('sen:'+codigo,'Senado',name,'2026',`Senado Federal · ${party} · ${p.nome} (${uf}) em 30/12/2026. ${bio.nome}. Naturalidade e ano de nascimento · ${bio.nascimento}. Participação no mandato · ${bio.cargo}. Legislaturas do mandato · ${bio.legislaturas.join('ª e ')}ª.`,'https://www25.senado.leg.br/web/senadores/senador/-/perfil/'+codigo,{uf,codigo},uf);
  }
 }
 for(const [ano,regions] of Object.entries(tse)){
  for(const [uf,turnos] of Object.entries(regions)){
   const lugar=ufs[uf]?.nome||(uf==='BR'?'Brasil':'Exterior');
   const top=Object.entries(turnos[2]).sort((a,b)=>b[1]-a[1]);
   indexar('tse:'+ano+uf,'Resultados','Eleição presidencial · '+lugar+' · '+ano,ano,'Segundo turno · '+top.map(([nome,n])=>nome+' '+num(n)).join(' · '),'https://dadosabertos.tse.jus.br/dataset/resultados-'+ano,{uf},uf);
  }
 }
 juntarNoticias();ferramentas.atualizar=juntarNoticias;
 html('indice',Object.entries(secoes).map(([key,t])=>`<a href="#${key}">${t}</a>`).join(''));
 window.addEventListener('hashchange',()=>pagina());
 document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a?.getAttribute('href')?.startsWith('#')&&modal.open)modal.close();
  if(a?.hash===location.hash&&a.hash&&Object.hasOwn(secoes,consulta()))el('painel').scrollIntoView();
  const save=e.target.closest('[data-save]')?.dataset.save;
  if(save){
   if(salvos[save])delete salvos[save];
   else{
    const x=catalogo.get(save);
    salvos[save]=x?.grupo==='Notícias'?{titulo:x.titulo,data:x.data,fonte:x.fonte}:true;
   }
   gravar('estrelas',salvos);
   for(const b of document.querySelectorAll('[data-save]'))if(b.dataset.save===save){
    b.textContent=salvos[save]?'★ Salvo':'☆ Salvar';b.setAttribute('aria-pressed',!!salvos[save]);
   }
   if(!privado)aviso(salvos[save]?'Adicionado aos favoritos':'Removido dos favoritos');
   if(consulta()==='favoritos')pagina(false);
   return;
  }
  const open=e.target.closest('[data-open]')?.dataset.open;
  if(open){contar(open);abrir(catalogo.get(open));return}
  const p=e.target.closest('[data-photo]')?.dataset.photo;
  if(p)contar('foto:'+p.slice(1));
  const v=e.target.closest('[data-play]')?.dataset.play;
  if(v!==undefined)contar(chaveVideo(videos[v]));
  const dep=e.target.closest('[data-id]')?.dataset.id;
  if(dep)contar('dep:'+dep);
  const row=e.target.closest('#cronologia summary')?.parentElement;
  if(row&&!row.open)contar(row.querySelector('[data-save^="evento:"]')?.dataset.save);
  if(a?.href.startsWith('https:')){
   const x=listaTotal().find(x=>x.fonte===a.href);
   contar(a.dataset.read||x?.id);
  }
 });
 pagina();
}
document.addEventListener('DOMContentLoaded',async()=>{
 try{
  const payload=await Promise.all(['fotos','historia','familia','videos','bancada','estados','resultados','documentos','frases','imprensa','equipe'].map(data));
  await Promise.all(ready.slice(0,3));
  initArchive(payload);
 }catch(err){console.error(err);fail('indice')}
});
