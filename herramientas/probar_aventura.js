// Ejecutar con node herramientas/probar_aventura.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function reglas(nombre,desde,hasta){
 const s=fs.readFileSync(path.join(__dirname,'../juego',nombre+'.js'),'utf8');
 const i=s.indexOf(desde), j=s.indexOf(hasta,i);
 assert(i>=0&&j>i);
 return s.slice(i,j);
}
const codigo=reglas('juego','const mcd =','function avisoAbierta')+reglas('minijuegos','const areaPol =','const gemas =');
const {compararAbierta,abiertaPosible,contornoSimple,perpendicular,areaPol}=vm.runInNewContext(codigo+';({compararAbierta,abiertaPosible,contornoSimple,perpendicular,areaPol})');
const d={enunciado:'Escribe una fracción irreducible',opciones:['17/20','34/40','3/20','20/17'],correcta:0,modalidad:'irreducible'};
assert(abiertaPosible(d));
for(const t of ['0,85','34/40'])assert.equal(compararAbierta(d,t).motivo,'simplificar');
assert.equal(compararAbierta(d,'1/0').motivo,'cero');
assert(compararAbierta(d,'17 / 20').ok);
assert(!compararAbierta(d,'15/20').ok);
assert(compararAbierta({...d,opciones:['-1/2']},'1/−2').ok);
assert(!abiertaPosible({...d,modalidad:'seleccion'}));
assert(!abiertaPosible({...d,modalidad:null,enunciado:'¿Cuál de estas fracciones es irreducible?'}));
assert(abiertaPosible({opciones:['5'],correcta:0,forzarAbierta:true,enunciado:'Resuelve'}));
for(const puntos of [[[2,0],[3,1],[1,3],[0,2]],[[0,0],[2,0],[2,2],[0,2]]]){
  assert(contornoSimple(puntos));assert.equal(areaPol(puntos),4);
  assert(puntos.every((_,i)=>perpendicular(puntos,i)));
}
assert(!contornoSimple([[0,0],[2,2],[0,2],[2,0]]));
assert(!contornoSimple([[0,0],[1,1],[0,0]]));
assert(!perpendicular([[0,0],[2,1],[3,3],[1,2]],0));
console.log('Pruebas superadas · respuesta escrita, fracciones y geometría');
