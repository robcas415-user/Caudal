# Instalación de Caudal (para Robert)

Todo es gratis: Google Sheets guarda los datos, Apps Script es la "API" y manda los
correos, GitHub Pages sirve la app, y Atajos/Scriptable en el iPhone hacen la captura
rápida y el widget. Tiempo aproximado: 25–30 minutos la primera vez.

```
Atajo "Anotar gasto" (Back Tap / Siri) ───┐
iPhone (app Caudal en GitHub Pages) ──────┼──► Apps Script (web app) ──► Google Sheet
Widget Scriptable / Siri ─────────────────┘           │
                                                      └─► correo diario (recordatorios)
```

---

## 1. La hoja de Google y la API (Apps Script) · ~10 min

1. Abre la hoja **Caudal** en tu Google Drive (si no existe, crea una hoja en blanco
   con ese nombre en [sheets.new](https://sheets.new)).
2. Menú **Extensiones → Apps Script**. Se abre el editor.
3. En el editor:
   - Renombra el archivo `Código.gs` a **Code** y pega todo el contenido de
     [`apps-script/Code.gs`](../apps-script/Code.gs).
   - Botón **+ → Secuencia de comandos**, llámalo **Calculos** y pega
     [`apps-script/Calculos.gs`](../apps-script/Calculos.gs).
   - ⚙️ **Configuración del proyecto** → Zona horaria: **(GMT-06:00) Ciudad de México**
     (o Mérida). Es importante para las fechas de corte.
   - Guarda (💾).
4. Arriba, en el selector de funciones, elige **instalar** y pulsa **Ejecutar**.
   Google pedirá permisos: *Revisar permisos → tu cuenta → Configuración avanzada →
   Ir a Caudal (no seguro) → Permitir*. (Dice "no seguro" porque el script es tuyo y no
   está verificado por Google; es normal.)
   Esto crea las pestañas **Movimientos**, **Config** y **Cuentas** (DiDi y Nu), una **clave secreta** y el
   recordatorio diario de las 8 am.
5. **Implementar → Nueva implementación** → tipo ⚙️ **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   - **Implementar** y copia la URL (termina en `/exec`).

   > Si después cambias el código: **Implementar → Gestionar implementaciones → ✏️ →
   > Versión: Nueva versión → Implementar**. Así la URL no cambia.

6. Regresa a la hoja, pestaña **Config**, y llena los datos de la tarjeta
   (también se pueden cambiar después desde la app, en *Ajustes*):

   | clave | qué poner |
   |---|---|
   | `dia_corte` | día de corte de la DiDi Card |
   | `dia_limite` | día límite de pago (o deja vacío y usa `dias_para_pagar`) |
   | `cashback_pct` | 6 (o lo que dé hoy la tarjeta) |
   | `cashback_tope` | tope mensual de cashback en pesos, si lo hay |
   | `categorias_cashback` | categorías que sí dan cashback (ej. `Súper`) |
   | `avisos_correo` | correos para recordatorios, separados por coma (el de ella y el tuyo) |
   | `limite_credito` | opcional |

   El `token` es la clave de la API: no lo cambies a mano a menos que quieras
   "cerrar la puerta" (si lo cambias, hay que volver a mandar el enlace).

## 2. La app en GitHub Pages · ~5 min

1. En GitHub, abre el repositorio **Caudal → Settings → Pages**.
2. En **Build and deployment → Source** elige **GitHub Actions**.
3. El flujo `.github/workflows/pages.yml` publica la carpeta `web` cada vez que se
   sube un cambio a `main` (también se puede lanzar a mano desde **Actions**).
4. La app queda en `https://robcas415-user.github.io/Caudal/`.
5. Copia esa dirección en la hoja, pestaña **Config → `url_app`**.

## 3. Abrir la app en los iPhones · ~3 min

1. En la hoja (recarga la página para que aparezca el menú): **Caudal → Mostrar enlace para la app**.
2. Manda ese enlace por WhatsApp a tu mamá (y a ti).
3. En el iPhone, ábrelo en **Safari** (no dentro de WhatsApp: toca el enlace y luego
   el ícono de Safari / "Abrir en Safari").
4. Botón **Compartir → Agregar a inicio → Agregar**. Aparece el ícono verde **Caudal**.
5. Abre la app desde el ícono. Si pide el enlace (el iPhone a veces separa Safari de las
   apps de inicio), **pega el mismo enlace una vez** y listo; queda guardado.

Tú ves exactamente el mismo panel con el mismo enlace. Para probar sin datos reales:
abre la app y pulsa **Ver demostración**.

## 4. Primeros datos

En la app de tu mamá:

- En **Cuadrar**, copia el saldo de débito y el **Saldo a la fecha** de la tarjeta. Para una
  cuenta de solo débito basta el primer importe. Revisa el Libre previsto y confirma.
- Si parte de la deuda inicial ya aparece en el estado de cuenta, registra primero esa parte
  en **Cuadrar → Ajuste individual → Tarjeta** y marca que viene en el estado de cuenta.
  Después concilia el total.
- **Recibí dinero** cada vez que le den dinero.

## 5. Atajos y widget

- Atajos del iPhone (anotar gasto, Siri, recordatorio diario):
  [ATAJOS.md](ATAJOS.md)
- Widget en la pantalla de inicio: [`scriptable/Caudal-widget.js`](../scriptable/Caudal-widget.js)
  (instrucciones al inicio del archivo; app gratis **Scriptable** del App Store).
  - **Chico (cuadrado), mediano o grande, sin parámetro**: un solo widget con las cuentas apiladas (una ficha de vidrio por
    cuenta, con su color y lo que le toca según su tipo). Vistas previas en
    [`capturas-widget/`](capturas-widget/) (simulación, no capturas del iPhone).
  - **Con parámetro** (`DiDi`, `Nu`…): solo esa cuenta, chico o mediano.
  - Para actualizar, abre el mismo script en Scriptable y sustituye el código desde
    `// 2. Pantalla de inicio` hasta el final por el mismo tramo del archivo nuevo.
    Conserva tus líneas privadas `API` y `CLAVE`. Guarda y pulsa ▶ para comprobar la vista previa.
    Si tu versión no tiene ese comentario, pega el archivo completo y configura ambas líneas de nuevo.

### Si el widget falla

- **Choose a script** aparece antes de ejecutar Caudal. Mantén pulsado el widget → **Editar widget**
  → **Script** → elige el script que acabas de probar. Deja **Parameter** vacío para ver ambas cuentas.
  Si el script no aparece, comprueba que se abre en Scriptable. Si ya estaba seleccionado y sigue
  igual, vuelve a añadir solo el widget de Scriptable y elige el script de nuevo.
- **Sin datos** en una ficha indica que faltó esa respuesta. Las demás muestran cifras actualizadas.
  **Cuenta no encontrada** indica que debes revisar el nombre o ID en **Parameter**.
- **Copia** muestra la hora de la última consulta completa de ese día en el teléfono.
  Si falla toda la consulta, comprueba los importes en la app antes de usarlos. En pantalla
  bloqueada se ocultan los importes de la copia. iOS decide cuándo vuelve a ejecutar el widget.
- La copia usa el llavero de Scriptable e incluye la dirección y la clave para comprobar que
  sigue siendo la misma conexión. No compartas el script configurado ni lo subas al repositorio.
  Si cambiaste de versión, ejecuta el script con conexión para crear la primera copia.
- **Caudal: no se pudo cargar** muestra el motivo y la versión del script. Revisa la dirección terminada en `/exec`,
  la clave y la implementación de Apps Script. No hace falta cambiar la hoja para esta actualización.
- Para volver al [widget de la v64](https://raw.githubusercontent.com/robcas415-user/Caudal/v64/scriptable/Caudal-widget.js), pega ese archivo en Scriptable y vuelve a configurar `API` y `CLAVE`.

## 6. Recordatorios

- **Correo**: cada día a las 8 am el script revisa y, solo si hay algo (faltan 5, 2 o 0
  días para el pago, el pago venció, no alcanza en débito, el Libre está bajo o
  negativo, o hoy cortó la tarjeta), manda un correo a `avisos_correo`.
  Prueba: menú **Caudal → Probar correo de recordatorio**.
- **La hoja Cuentas es la base de datos de las cuentas** (una fila por cuenta): `tipo` (`credito` o
  `debito`), `dia_corte` y `dia_limite` (solo crédito; el corte es obligatorio), `tiene_cashback`
  (`si`/`no`, solo crédito) con `cashback_pct`, `categorias_cashback` y `cashback_tope` (solo si lleva
  cashback; al apagarlo se conservan), y `aviso_libre_bajo`. Al cambiar el tipo en Ajustes, la app muestra
  solo lo que aplica y la hoja nunca queda con datos que no corresponden (una cuenta de solo débito no
  guarda corte, límite ni cashback). Las hojas de versiones anteriores se actualizan solas.
- **Cada cuenta tiene su propio aviso.** En Ajustes, con la cuenta elegida, se pone «Avisar si el
  Libre baja de» (en una cuenta de solo débito, «…el saldo baja de»). DiDi conserva $500; Nu
  empieza sin umbral (solo avisa si queda en negativo) hasta que se le ponga uno. Las cuentas de
  solo débito no tienen corte ni límite, así que no mandan recordatorios de pago. Con varias
  cuentas, cada aviso y cada correo empieza con el nombre de la cuenta (por ejemplo «Nu: Te quedan
  solo $300.00 en Nu.»).
- **Notificación en el iPhone**: automatización diaria de Atajos (ver ATAJOS.md, atajo 4).

## Conciliar y deshacer

Para activar esta pantalla actualiza juntos `Code.gs` y `Calculos.gs` en la implementación
actual de Apps Script, como se explica abajo. Si el servidor sigue en la versión anterior,
la aplicación conserva el ajuste individual.

1. Usa **Pagué tarjeta** únicamente para un pago realizado desde débito. El saldo a la fecha
   indica la deuda total. El importe del corte puede ser menor. Comprueba el estado de cuenta
   si los cargos o abonos aún no aparecen. Una alerta de posible duplicado permite cancelar.
2. Abre **Cuadrar** y escribe los importes completos, sin separador de miles. Puedes
   añadir los rendimientos acumulados. La primera lectura es la referencia. En adelante se
   separa el incremento del resto de la diferencia en débito. No hay conexión directa al banco.
3. Revisa el Libre y las diferencias. Los ajustes no generan gastos ni cashback. Un cuadre
   de tarjeta no se registra como pago del corte. El pendiente estimado se limita a la deuda total.
   Si los datos cambiaron, cierra la pantalla, actualiza y compara de nuevo.
4. **Cuadres recientes** muestra los últimos 15 apuntes de conciliación de la cuenta.
   **Deshacer último** anula la última operación registrada en esa cuenta, incluso si se
   anotó con fecha anterior. Un cuadre se anula completo. En la hoja se conserva el tipo
   original con el prefijo `anulado/`. No edites por separado las filas agrupadas.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| "La clave no es correcta" | El enlace está incompleto o cambiaste el `token`. Vuelve a mandar el enlace. |
| "La hoja no respondió bien" | La implementación no tiene acceso "Cualquier usuario", o falta implementar una *nueva versión* tras pegar código. |
| Fechas raras / corte un día corrido | Zona horaria del proyecto de Apps Script (paso 1.3). |
| Saldo de DiDi débito distinto al de la app | Falta anotar algo, o hubo una compra con débito que no se registró. Anota primero los movimientos que faltan y luego usa **Cuadrar** con los saldos del banco. |


## Actualizar a la versión con cuentas (DiDi + Nu)

Si ya usabas Caudal, solo hay que poner el código nuevo en la hoja. No se pierde nada:

1. En la hoja: **Extensiones → Apps Script**. Reemplaza todo el contenido de `Code.gs` y de
   `Calculos.gs` por los de la carpeta `apps-script/` y guarda (💾).
2. **Implementar → Administrar implementaciones** → ✏️ (editar) → *Versión*: **Nueva versión**
   → **Implementar**. (Así la dirección `/exec` no cambia y el iPhone sigue conectado.)
3. Abre la app una vez. En ese momento la hoja crea sola la pestaña **Cuentas** (DiDi con los
   datos de su tarjeta que ya estaban en Config, y Nu como solo débito en morado) y agrega la
   columna **cuenta** a Movimientos, marcando todo lo de antes como DiDi.

La pestaña **Cuentas** se puede editar a mano: `tipo` es `credito` (tarjeta + débito, como
DiDi) o `debito` (solo débito, como Nu), y `color` es el color de marca (`#RRGGBB`). Lo mismo
se cambia desde la app en *Ajustes*, donde también se agregan cuentas.
