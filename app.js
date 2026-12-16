const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const guardar=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const CAMPOS=['nombre','categoria','anio','descripcion','relacionados','imagen','credito'];
const VISTAS={inicio:'Inicio',historia:'Historia',catalogo:'Catálogo',linea:'Línea del tiempo',galeria:'Galería',curiosidades:'Curiosidades',noticias:'Noticias',comentarios:'Discusión',quiz:'Cuestionario',tienda:'Tienda',admin:'Administrar',acerca:'Acerca de'};
const HITOS=[[1977,'Estreno de Star Wars, después subtitulada Una nueva esperanza.'],[1980,'El Imperio contraataca.'],[1983,'El regreso del Jedi.'],[1999,'La amenaza fantasma inicia las precuelas.'],[2002,'El ataque de los clones.'],[2005,'La venganza de los Sith.'],[2008,'Comienza la serie The Clone Wars.'],[2012,'Disney compra Lucasfilm.'],[2015,'El despertar de la Fuerza.'],[2016,'Rogue One.'],[2017,'Los últimos Jedi.'],[2019,'The Mandalorian y El ascenso de Skywalker.']];
const CURIOS=['George Lucas creó la saga y fundó Lucasfilm.','John Williams compuso la música de las nueve películas principales.','La voz de Darth Vader en inglés es de James Earl Jones.','Industrial Light & Magic se fundó para los efectos de la primera película.','El sonido de Chewbacca se creó mezclando grabaciones de animales.'];
const QUIZ=[['¿En qué año se estrenó la primera película?',['1975','1977','1980'],1],['¿Quién entrena a Luke en Dagobah?',['Yoda','Han Solo','Ahsoka'],0],['¿Cómo se llama la nave de Han Solo?',['Ala-X','Halcón Milenario','Destructor Estelar'],1]];
let datos=[],conServidor=false;

function parsear(txt){
  const doc=new DOMParser().parseFromString(txt,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('XML mal formado');
  return [...doc.querySelectorAll('registro')].map(r=>Object.fromEntries([['id',r.getAttribute('id')],...CAMPOS.map(c=>[c,r.querySelector(c)?.textContent??''])]));
}
async function cargar(){
  try{const r=await fetch('api/catalogo.xml');if(!r.ok)throw 0;datos=parsear(await r.text());conServidor=true;}
  catch{datos=leer('copia',null)??parsear(await (await fetch('data/catalogo.xml')).text());}
}
// Ilustración original: planeta y estrellas generados a partir del id
function arte(id){
  let n=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const h=n%360,az=()=>(n=(n*16807+11)%2147483647);
  const st=Array.from({length:35},()=>`<circle cx="${az()%320}" cy="${az()%200}" r="${az()%3/2+.4}" fill="#fff"/>`).join('');
  const x=90+n%140;
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustración espacial"><defs><radialGradient id="g${id}" cx=".3" cy=".3"><stop stop-color="hsl(${h},90%,75%)"/><stop offset="1" stop-color="hsl(${h+50},70%,15%)"/></radialGradient></defs><rect width="320" height="200" fill="hsl(${h},45%,9%)"/>${st}<circle cx="${x}" cy="105" r="55" fill="url(#g${id})"/><ellipse cx="${x}" cy="105" rx="95" ry="17" fill="none" stroke="hsl(${h},80%,70%)" stroke-width="3" transform="rotate(-18 ${x} 105)"/></svg>`;
}
const img=r=>{const id=r.id.replace(/[^\w-]/g,''),src=/^(assets\/|https:\/\/)/.test(r.imagen)?r.imagen:`assets/${id}.jpg`;
  return `<div class="foto">${arte(id)}<img src="${esc(src)}" alt="${esc(r.nombre)}" onerror="this.remove()"></div>`};
const card=r=>`<article class="card">${img(r)}<h3>${esc(r.nombre)}</h3><p>${esc(r.categoria)}, ${esc(r.anio)}</p><a class="btn" href="#ficha/${esc(r.id)}">Ver ficha</a></article>`;
const rejilla=l=>`<div class="rejilla">${l.map(card).join('')||'<p>No hay resultados. Prueba otra búsqueda.</p>'}</div>`;

const vistas={
inicio:()=>`<section class="hero"><div class="planeta"></div><h1>Explora una galaxia muy lejana</h1><p>Personajes, naves y planetas de la saga.</p><a class="btn" href="#catalogo">Explorar el catálogo</a></section><h2>Contenido destacado</h2>${rejilla(datos.slice(0,3))}`,
historia:()=>`<h1>Historia</h1><p>Star Wars es una saga creada por George Lucas. Comenzó en el cine en 1977 con la lucha de la Alianza Rebelde contra el Imperio.</p><p>La primera trilogía (1977–1983) siguió a Luke Skywalker. Las precuelas (1999–2005) contaron la caída de Anakin, y las secuelas (2015–2019) presentaron una nueva generación. La historia continuó en series, libros, cómics y videojuegos.</p>`,
catalogo:()=>{setTimeout(filtrar);return `<h1>Catálogo</h1><div class="barra"><input id="q" placeholder="Nombre o descripción" value="${esc($('#global').value)}"><select id="cat"><option value="">Todas las categorías</option>${[...new Set(datos.map(r=>r.categoria))].map(c=>`<option>${esc(c)}</option>`).join('')}</select><select id="orden"><option value="nombre">Ordenar por nombre</option><option value="anio">Ordenar por año</option></select><label><input type="checkbox" id="fav"> Solo favoritos</label></div><div id="lista"></div>`},
ficha:id=>{const r=datos.find(d=>d.id===id);if(!r)return '<h1>No encontramos esa ficha</h1>';const f=leer('favs',[]).includes(id);
  return `<article class="ficha">${img(r)}<small>${esc(r.credito)}</small><h1>${esc(r.nombre)}</h1><p><b>${esc(r.categoria)}</b>. Primera aparición: ${esc(r.anio)}</p><p>${esc(r.descripcion)}</p><button data-fav="${esc(id)}">${f?'★ Quitar de favoritos':'☆ Agregar a favoritos'}</button><h2>Relacionados</h2>${rejilla(datos.filter(d=>r.relacionados.split(',').includes(d.id)))}</article>`},
linea:()=>`<h1>Línea del tiempo</h1><p>Por año de estreno.</p>${HITOS.map(([a,t])=>`<div class="linea"><h3>${a}</h3><p>${t}</p></div>`).join('')}`,
galeria:()=>`<h1>Galería</h1><p>Ilustraciones originales del proyecto.</p>${rejilla(datos)}<h2>Videos</h2><p><a href="https://www.youtube.com/@StarWars" target="_blank" rel="noopener">Canal oficial de Star Wars en YouTube</a></p>`,
curiosidades:()=>`<h1>Curiosidades</h1><ul>${CURIOS.map(c=>`<li>${c}</li>`).join('')}</ul>`,
noticias:()=>`<h1>Noticias del proyecto</h1><h3>Diciembre 2026</h3><p>Se publica la primera versión de la wiki con ${datos.length} registros.</p>`,
comentarios:()=>`<h1>Discusión</h1><form id="fc"><input name="autor" required minlength="3" maxlength="30" placeholder="Tu apodo"><textarea name="texto" required minlength="10" maxlength="300" placeholder="Tu comentario (mínimo 10 caracteres)"></textarea><button>Publicar comentario</button></form>${leer('com',[]).map(c=>`<div class="linea"><b>${esc(c.autor)}</b><p>${esc(c.texto)}</p></div>`).join('')}`,
quiz:()=>`<h1>Cuestionario</h1><form id="fq">${QUIZ.map(([p,o],i)=>`<fieldset><legend>${p}</legend>${o.map((t,j)=>`<label><input type="radio" name="p${i}" value="${j}" required> ${t}</label> `).join('')}</fieldset>`).join('')}<button>Calificar</button><output></output></form>`,
tienda:()=>`<h1>Tienda demostrativa</h1><p>Productos ficticios, sin pagos reales.</p><div class="rejilla">${[['Playera galáctica',250,'playera'],['Taza de dos soles',180,'taza'],['Póster estelar',120,'poster']].map(([n,p,id])=>`<article class="card">${img({id,nombre:n,imagen:''})}<h3>${n}</h3><p>$${p} MXN</p><button data-compra="${p}">Agregar</button></article>`).join('')}</div><h2>Total: $<span id="total">0</span> MXN</h2>`,
admin:()=>`<h1>Administrar</h1><p>${conServidor?'Los cambios se guardan en la base de datos.':'Modo sin servidor: los cambios se quedan solo en este navegador.'}</p><form id="fa"><input name="id" required pattern="[a-z][a-z0-9\\-]*" placeholder="id (minúsculas, sin espacios)">${CAMPOS.map(c=>`<input name="${c}" placeholder="${c}" ${['imagen','credito','relacionados'].includes(c)?'':'required'} ${c==='anio'?'type="number" min="1970" max="2100"':''}>`).join('')}<button>Guardar registro</button></form>${datos.map(r=>`<p>${esc(r.nombre)} <button data-editar="${esc(r.id)}">Editar</button> <button data-borrar="${esc(r.id)}">Eliminar</button></p>`).join('')}`,
acerca:()=>`<h1>Acerca de</h1><p>Proyecto integrador de Desarrollo de Aplicaciones Web, ITESI, agosto–diciembre 2026.</p><p>Referencias: <a href="https://www.starwars.com/databank">StarWars.com Databank</a>. <a href="assets/CREDITOS.txt">Créditos de las fotos</a>. Star Wars es marca de Lucasfilm Ltd.</p>`};

function filtrar(){
  if(!$('#lista'))return;const q=$('#q').value.toLowerCase(),c=$('#cat').value,o=$('#orden').value,f=leer('favs',[]);
  $('#lista').innerHTML=rejilla(datos.filter(r=>(r.nombre+r.descripcion).toLowerCase().includes(q)&&(!c||r.categoria===c)&&(!$('#fav').checked||f.includes(r.id))).sort((a,b)=>a[o].localeCompare(b[o])));
}
function pintar(){
  const [v,id]=(location.hash.slice(1)||'inicio').split('/');
  $('#vista').innerHTML=(vistas[v]||vistas.inicio)(id);
  $('nav').innerHTML=Object.entries(VISTAS).map(([k,n])=>`<a href="#${k}" class="${k===v?'on':''}">${n}</a>`).join('');
}
async function cambiar(reg,borrarId){
  if(conServidor){
    const r=await fetch(borrarId?`api/registros?id=${encodeURIComponent(borrarId)}`:'api/registros',{method:borrarId?'DELETE':'POST',headers:{'Content-Type':'application/json'},body:reg&&JSON.stringify(reg)});
    if(!r.ok)return alert('No se pudo guardar. Revisa el servidor.');await cargar();
  }else{datos=datos.filter(d=>d.id!==(borrarId||reg.id));if(reg)datos.push(reg);guardar('copia',datos);}
  pintar();
}
document.addEventListener('input',e=>{if(e.target.id==='global'){if(!location.hash.startsWith('#catalogo'))location.hash='catalogo';else{$('#q').value=e.target.value;filtrar()}}else filtrar()});
document.addEventListener('click',e=>{const d=e.target.dataset;
  if(d.fav){const f=leer('favs',[]);guardar('favs',f.includes(d.fav)?f.filter(x=>x!==d.fav):[...f,d.fav]);pintar()}
  if(d.compra)$('#total').textContent=+$('#total').textContent+ +d.compra;
  if(d.borrar&&confirm('¿Eliminar este registro?'))cambiar(null,d.borrar);
  if(d.editar){const r=datos.find(x=>x.id===d.editar),f=$('#fa');['id',...CAMPOS].forEach(c=>f.elements[c].value=r[c]);f.scrollIntoView()}
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
  if(f.id==='fa')cambiar(v);
  if(f.id==='fc'){guardar('com',[v,...leer('com',[])]);pintar()}
  if(f.id==='fq')f.querySelector('output').textContent=`Acertaste ${QUIZ.filter((q,i)=>+v['p'+i]===q[2]).length} de ${QUIZ.length}`;
});
const c=$('#estrellas'),g=c.getContext('2d'),E=Array.from({length:120},()=>[Math.random(),Math.random(),Math.random()*1.6+.3]);
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function cielo(){c.width=innerWidth;c.height=innerHeight;g.fillStyle='#fff';for(const s of E){if(!quieto)s[1]=(s[1]+s[2]*.00015)%1;g.fillRect(s[0]*c.width,s[1]*c.height,s[2],s[2])}requestAnimationFrame(cielo)})();
addEventListener('hashchange',pintar);
cargar().then(pintar).catch(()=>$('#vista').textContent='No se pudo leer el XML. Abre el sitio con un servidor (ver README).');
