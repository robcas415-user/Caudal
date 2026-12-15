// Ejecuta el script completo con la API de Caudal en memoria y registra el texto de Scriptable.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { crearHoja, crearLibro, cargar, leer } = require('./mock-sheets');
const fuente = leer('scriptable/Caudal-widget.js');
const api = cargar(crearLibro([
  crearHoja('Config', [['clave', 'valor'], ['token', 'tok']]),
  crearHoja('Movimientos', [['id', 'fecha', 'tipo', 'medio', 'monto']])
]), [leer('apps-script/Calculos.gs'), leer('apps-script/Code.gs')], '2026-11-18');

async function ejecutar({ parametro = '', familia = 'small', clave = 'tok', memoria = new Map(),
  consultar = p => api.get(p) } = {}) {
  const textos = [], llamadas = [];
  function vista() {
    return new Proxy({}, { get(_, metodo) {
      if (metodo === "then") return undefined;
      return valor => {
        if (metodo === 'addText') textos.push(valor);
        return vista();
      };
    } });
  }
  const contexto = {
    args: { widgetParameter: parametro }, config: { widgetFamily: familia, runsInWidget: true },
    ListWidget: vista, Color: vista, Font: vista(), LinearGradient: vista, Size: vista, Point: vista,
    DrawContext: vista, Path: vista, SFSymbol: vista(), DateFormatter: class { string() { return '9:15'; } },
    Script: { name: () => 'Caudal', setWidget() {}, complete() {} },
    Keychain: { contains: k => memoria.has(k), get: k => memoria.get(k),
      set: (k,v) => memoria.set(k,v), remove: k => memoria.delete(k) },
    Request: class {
      constructor(url) { this.p = Object.fromEntries(new URL(url).searchParams); }
      async loadJSON() { llamadas.push(this.p); return consultar(this.p); }
    }
  };
  const js = fuente.replace('PEGA_AQUI_LA_DIRECCION_DE_LA_API', 'https://script.google.com/macros/s/demo/exec')
    .replace('PEGA_AQUI_LA_CLAVE', clave);
  await vm.runInNewContext('(async () => {\n' + js + '\n})()', contexto);
  return { texto: textos.join(' '), llamadas };
}
function sinRed() { throw Error('offline'); }

test('las fichas muestran ambas cuentas y conservan la que sí responde', async () => {
  for (const familia of ['small', 'medium', 'large']) {
    const completo = await ejecutar({ familia });
    assert.match(completo.texto, /DiDi.*Nu/);
    const parcial = await ejecutar({ familia, consultar: p => p.cuenta === 'nu' ? sinRed() : api.get(p) });
    assert.match(parcial.texto, /DiDi.*\$.*Nu.*Sin datos/);
    assert.equal(parcial.llamadas.length, 3);
  }
});

test('copia identificada, sin mezclar credenciales ni ocultar una clave rechazada', async () => {
  const memoria = new Map();
  await ejecutar({ memoria });
  assert.match((await ejecutar({ memoria, consultar: sinRed })).texto, /Copia.*9:15/);
  assert.doesNotMatch((await ejecutar({ memoria, clave: 'otra', consultar: sinRed })).texto, /\$/);
  assert.match((await ejecutar({ memoria, consultar: () => ({ok:false, error:'Clave incorrecta'}) })).texto, /clave no es correcta/);
  assert.doesNotMatch((await ejecutar({ memoria, consultar: sinRed })).texto, /\$/);
});

test('caché corrupta, caducada o de solo lectura no rompe el widget', async () => {
  const memoria = new Map();
  await ejecutar({ memoria });
  for (const [k,v] of memoria) memoria.set(k, JSON.stringify({...JSON.parse(v), t: 1}));
  assert.doesNotMatch((await ejecutar({ memoria, consultar: sinRed })).texto, /\$/);
  for (const k of memoria.keys()) memoria.set(k, '{');
  assert.match((await ejecutar({ memoria, consultar: sinRed })).texto, /conexión/);
  memoria.set = () => { throw Error('llavero bloqueado'); };
  assert.match((await ejecutar({ memoria })).texto, /DiDi.*Nu/);
});

test('cuenta individual y parámetros equivocados no muestran saldos ajenos', async () => {
  assert.match((await ejecutar({ parametro: 'Nu' })).texto, /En Nu/);
  assert.doesNotMatch((await ejecutar({ parametro: 'Nuu' })).texto, /\$/);
  const sinConfig = await ejecutar({ clave: '' });
  assert.equal(sinConfig.llamadas.length, 0);
  assert.match(sinConfig.texto, /Falta.*clave/);
});

test('una sola cuenta evita la segunda consulta de resumen', async () => {
  const resultado = await ejecutar({ consultar(p) {
    const j = api.get(p);
    if (p.accion === 'cuentas') j.cuentas = j.cuentas.slice(0,1);
    return j;
  } });
  assert.equal(resultado.llamadas.length, 2);
  assert.match(resultado.texto, /Libre/);
});

test('datos incompletos y saldos negativos se distinguen de cero', async () => {
  const { texto } = await ejecutar({ consultar(p) {
    const j = api.get(p);
    if (p.cuenta === 'didi') j.resumen.libre = null;
    if (p.cuenta === 'nu') Object.assign(j.resumen, { libre: -40, estado_libre: 'negativo', gastado_mes: 12480 });
    return j;
  } });
  assert.match(texto, /DiDi Sin datos Nu Revisa −\$40 Gasto mes \$12,480/);
  assert.doesNotMatch(texto, /NaN|undefined/);
});

test('pantalla bloqueada oculta importes de respaldo y los recupera al reconectar', async () => {
  for (const familia of ['accessoryInline', 'accessoryRectangular', 'accessoryCircular']) {
    const opciones = { familia, memoria: new Map() };
    assert.match((await ejecutar(opciones)).texto, /\$/);
    assert.equal((await ejecutar({ ...opciones, consultar: sinRed })).texto, 'Copia · 9:15');
    assert.match((await ejecutar(opciones)).texto, /\$/);
  }
});

test('el mensaje de error no reproduce la URL de la petición', async () => {
  const { texto } = await ejecutar({ consultar() { throw Error('URL con ?token=privado'); } });
  assert.doesNotMatch(texto, /privado|token=/);
});
