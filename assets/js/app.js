const $ = id => document.getElementById(id);
const pages = ['aventura','familia','accesible'];
function navigate(){
  let page=location.hash.slice(1);
  if(!pages.includes(page)) page='aventura';
  pages.forEach(id=>$(id).hidden=id!==page);
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.dataset.page===page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.title='Explora Perú | '+({aventura:'Aventura',familia:'Familia',accesible:'Viaje accesible'}[page]);
}
window.addEventListener('hashchange',navigate);
navigate();
function normalize(text){return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
const cards=[...document.querySelectorAll('#destinos .card')];
function filter(){
  let count=0;
  cards.forEach(card=>{
    const match=normalize(card.dataset.name).includes(normalize($('buscar').value))&&(!$('tipo').value||card.dataset.type===$('tipo').value)&&(!$('dificultad').value||card.dataset.level===$('dificultad').value);
    card.hidden=!match;if(match) count++;
  });
  $('resultados').textContent=count+' destino(s) encontrado(s).';
}
['buscar','tipo','dificultad'].forEach(id=>$(id).addEventListener('input',filter));
filter();
let suggestion=null;
function clearSuggestion(){
  suggestion=null;$('aplicar').hidden=true;$('descartar').hidden=true;$('sugerencia').textContent='';
}
['interes','nivel'].forEach(id=>$(id).addEventListener('change',clearSuggestion));
$('recomendar').onclick=()=>{
  suggestion=cards.find(c=>c.dataset.type===$('interes').value&&c.dataset.level===$('nivel').value);
  $('sugerencia').textContent=suggestion?'Te sugerimos: '+suggestion.dataset.name+'.':'No hay coincidencias exactas. Cambia tus preferencias o busca manualmente.';
  $('aplicar').hidden=!suggestion;$('descartar').hidden=!suggestion;
};
$('aplicar').onclick=()=>{if(!suggestion)return;$('buscar').value=suggestion.dataset.name;$('tipo').value=suggestion.dataset.type;$('dificultad').value=suggestion.dataset.level;filter();clearSuggestion();};
$('descartar').onclick=clearSuggestion;
let saved='';
function showSaved(){
  $('guardado').textContent=saved?'Destino guardado: '+saved:'Todavía no has guardado un destino.';
  $('quitar').disabled=!saved;$('descargar').disabled=!saved;
}
document.querySelectorAll('.guardar').forEach(b=>b.onclick=()=>{saved=b.dataset.destino;showSaved();$('estadoDescarga').textContent='';});
$('quitar').onclick=()=>{saved='';showSaved();$('estadoDescarga').textContent='';};
$('descargar').onclick=()=>{
  if(!saved)return;
  const safe=saved.replace(/[<>&]/g,'');
  const documentText='<!doctype html><html lang="es"><meta charset="utf-8"><title>Mi itinerario</title><h1>'+safe+'</h1><p>Ficha ilustrativa de Explora Perú. No es un mapa geográfico ni una ruta real.</p><h2>Ruta esquemática</h2><svg xmlns="http://www.w3.org/2000/svg" width="320" height="150"><path d="M35 110 L150 40 L280 110" stroke="#205b43" stroke-width="5" fill="none"/><g fill="#205b43"><circle cx="35" cy="110" r="7"/><circle cx="150" cy="40" r="7"/><circle cx="280" cy="110" r="7"/></g><g font-size="12"><text x="10" y="135">Inicio</text><text x="115" y="25">Descanso</text><text x="250" y="135">Destino</text></g></svg><h2>Antes de viajar</h2><p>Revisar requisitos, condiciones y transporte con el proveedor.</p></html>';
  const url=URL.createObjectURL(new Blob([documentText],{type:'text/html'}));
  const a=document.createElement('a');a.href=url;a.download='itinerario-explora.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('estadoDescarga').textContent='Ficha preparada para descargar. Revise las descargas de su navegador.';
};
const activities=[...document.querySelectorAll('.activity')];
let plan=[],idea=null;
const money=n=>'S/ '+n.toFixed(2);
const num=id=>Math.max(0,Number($(id).value)||0);
const base=()=>num('transporte')+num('alojamiento')+num('alimentacion');
const cost=()=>plan.reduce((sum,a)=>sum+Number(a.dataset.cost),0);
function updatePlan(){
  const age=num('edad');
  let removed=plan.filter(a=>Number(a.dataset.age)>age);
  plan=plan.filter(a=>Number(a.dataset.age)<=age);
  if(removed.length)$('estadoPlan').textContent='Se retiraron actividades no adecuadas para la edad indicada.';
  activities.forEach(a=>{
    const allowed=age>=Number(a.dataset.age);
    a.querySelector('.eligibility').textContent=allowed?'Apta según edad indicada':'No apta para la edad indicada';
    a.querySelector('.eligibility').classList.toggle('warning',!allowed);
    a.querySelector('button').disabled=!allowed||plan.includes(a);
    a.querySelector('button').textContent=plan.includes(a)?'Agregada':'Agregar';
    a.hidden=!normalize(a.dataset.name).includes(normalize($('buscarFamilia').value));
  });
  $('itinerario').replaceChildren();
  if(!plan.length){const li=document.createElement('li');li.textContent='Sin actividades seleccionadas';$('itinerario').append(li);}
  plan.forEach(a=>{
    const li=document.createElement('li');li.textContent=a.dataset.name+' · '+money(Number(a.dataset.cost))+' ';
    const b=document.createElement('button');b.className='secondary';b.textContent='Quitar';b.onclick=()=>{plan=plan.filter(x=>x!==a);$('estadoPlan').textContent='Actividad retirada.';updatePlan();};li.append(b);$('itinerario').append(li);
  });
  $('costoActividades').textContent=money(cost());$('total').textContent=money(base()+cost());
  const balance=num('presupuesto')-base()-cost();
  $('saldo').textContent=balance>=0?'Disponible: '+money(balance):'Excede el presupuesto por '+money(-balance);
  $('saldo').classList.toggle('warning',balance<0);
}
function add(a){if(!a||plan.includes(a)||num('edad')<Number(a.dataset.age))return;plan.push(a);$('estadoPlan').textContent='Actividad agregada. Puedes quitarla cuando quieras.';updatePlan();}
activities.forEach(a=>a.querySelector('button').onclick=()=>add(a));
function clearIdea(){idea=null;$('ideaPlan').textContent='';$('aceptarPlan').hidden=true;$('rechazarPlan').hidden=true;}
['edad','presupuesto','transporte','alojamiento','alimentacion','adultos','ninos','destinoFamilia','buscarFamilia'].forEach(id=>$(id).addEventListener('input',()=>{clearIdea();updatePlan();}));
$('sugerirPlan').onclick=()=>{
  idea=activities.find(a=>!plan.includes(a)&&Number(a.dataset.age)<=num('edad')&&Number(a.dataset.cost)<=num('presupuesto')-base()-cost());
  $('ideaPlan').textContent=idea?'Sugerencia: '+idea.dataset.name+'. Revise las condiciones antes de agregar.':'No hay alternativas dentro del presupuesto y la edad seleccionados.';
  $('aceptarPlan').hidden=!idea;$('rechazarPlan').hidden=!idea;
};
$('aceptarPlan').onclick=()=>{add(idea);clearIdea();};$('rechazarPlan').onclick=clearIdea;
let pending=null;
function confirmAction(message,action){
  pending=action;$('textoDialogo').textContent=message;$('confirmacion').returnValue='cancelar';$('confirmacion').showModal();
}
$('confirmacion').addEventListener('close',()=>{if($('confirmacion').returnValue==='confirmar'&&pending)pending();pending=null;});
$('guardarPlan').onclick=()=>{
  if(!plan.length){$('estadoPlan').textContent='Agrega una actividad antes de guardar.';return;}
  if(!['adultos','ninos','edad','presupuesto','transporte','alojamiento','alimentacion'].every(id=>$(id).checkValidity())){$('estadoPlan').textContent='Revisa los valores ingresados.';return;}
  if(num('presupuesto')<base()+cost()){$('estadoPlan').textContent='Ajusta el presupuesto o elimina una actividad.';return;}
  confirmAction('¿Guardar este itinerario de '+$('destinoFamilia').value+' por '+money(base()+cost())+'? No se realizará ningún pago.',()=>{
    const data={destino:$('destinoFamilia').value,actividades:plan.map(a=>a.dataset.name),total:base()+cost()};
    try{localStorage.setItem('exploraPlan',JSON.stringify(data));$('estadoPlan').textContent='Itinerario guardado en este navegador.';}catch(e){$('estadoPlan').textContent='Itinerario confirmado en esta sesión.';}
  });
};
try{const old=JSON.parse(localStorage.getItem('exploraPlan'));if(old&&Array.isArray(old.actividades)){$('destinoFamilia').value=old.destino;plan=activities.filter(a=>old.actividades.includes(a.dataset.name));}}catch(e){}
updatePlan();
const services=[...document.querySelectorAll('#servicios .card')];
function searchService(){
  let count=0;services.forEach(c=>{c.hidden=!normalize(c.dataset.name).includes(normalize($('buscarAccesible').value));if(!c.hidden)count++;});
  $('estadoVoz').textContent=count+' servicio(s) encontrado(s).';
}
$('buscarAccesible').addEventListener('input',searchService);
$('voz').onclick=()=>{$('vozPanel').hidden=false;$('frase').focus();};
$('cancelarVoz').onclick=()=>{$('vozPanel').hidden=true;$('estadoVoz').textContent='Búsqueda por voz cancelada.';$('voz').focus();};
$('usarVoz').onclick=()=>{$('buscarAccesible').value=$('frase').value;$('vozPanel').hidden=true;searchService();$('buscarAccesible').focus();};
$('limpiarBusqueda').onclick=()=>{$('buscarAccesible').value='';searchService();};
let size=16;
function changeSize(delta){size=Math.max(16,Math.min(24,size+delta));document.documentElement.style.fontSize=size+'px';$('estadoAccesibilidad').textContent='Tamaño de texto: '+size+' px';}
$('menos').onclick=()=>changeSize(-2);$('mas').onclick=()=>changeSize(2);
$('contraste').onclick=()=>{const on=document.body.classList.toggle('high');$('contraste').setAttribute('aria-pressed',String(on));$('estadoAccesibilidad').textContent=on?'Alto contraste activado.':'Alto contraste desactivado.';};
document.querySelectorAll('.elegir').forEach(b=>b.onclick=()=>confirmAction('¿Seleccionar '+b.dataset.servicio+'? Es una demostración y no implica una reserva ni un cobro.',()=>{$('estadoServicio').textContent='Selección confirmada: '+b.dataset.servicio+'. No se realizó una reserva.';}));
