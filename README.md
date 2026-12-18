# Te prometí la Luna

Una dedicatoria interactiva de Juan Ángel: una única escena nocturna con Luna de alta resolución, narrativa, estrellas con mensajes, constelación personalizada, deseos y carta final.

## Ejecutar

Utiliza Node.js 24 LTS (definido en `.nvmrc` y `package.json`).

```bash
npm install
npm run dev
```

Abre la dirección que imprime Vite (normalmente `http://localhost:5173`). El servidor permite abrir la experiencia desde un teléfono en la misma red usando la IP del equipo y el puerto 5173.

```bash
npm run build
npm run preview
```

La compilación genera `dist/`. No abras `index.html` con `file://`: utiliza un servidor HTTP.

## Personalizar

Edita **`src/experience.config.ts`**:

- `recipient`: nombre de la destinataria; configurado como «Diana».
- `initial`: inicial de su constelación; configurada como D. Incluye trazados A–Z; los acentos se normalizan.
- `author`, `intro`, `journey`, `reveal`, `stars`, `letter`, `moonEnd`, `final`, `welcome`, `exploration`: dedicatorias y narrativa. Mantén entre cinco y siete mensajes de estrellas.
- `colors`: paleta base; los matices atmosféricos complementarios están en `src/styles.css`.
- `timing`: viaje, aparición y presión de la Luna, en milisegundos.
- `starCount`, `animationIntensity`: densidad y movimiento del cielo. La Luna combina flotación suave (16 s), oscilación angular mínima (100 s), halo pulsante (12 s) y parallax de hasta 5 px horizontal / 3 px vertical. Su amplitud sigue `animationIntensity`; el control de movimiento reducido las desactiva. Se pausan al abrir una ventana o esconder la pestaña. El zoom y el área interactiva acompañan a la Luna.
- `assets`: imagen principal de la Luna (`moonImage`), textura equirectangular, relieve, foto alternativa, silueta y música opcional. Deja `moonImage` vacío para utilizar la esfera 3D.

Las instrucciones funcionales (cerrar, guardar, eliminar…) permanecen en sus componentes.

### Recursos incluidos y alternativas

- **Luna principal:** imagen aportada en `public/assets/Luna-nueva.jpg` (2500 × 2500). Se conserva el original y se utiliza `luna-nueva.webp` (2204 × 2204), con recorte circular, transparencia real y borde suavizado para retirar el fondo cuadriculado. Mantiene el halo, el zoom por presión o botón, el indicador y el desbloqueo de la carta. Esta representación no necesita WebGL. Para regenerarla: `node scripts/prepare-custom-moon.mjs` (recorte calibrado para este original).
- **Luna 3D opcional:** mapa astronómico NASA/LROC 4K local en WebP, esfera Three.js y relieve LOLA mediante bump map. Se activa dejando `assets.moonImage` vacío. La fotografía local de Gregory H. Revera sirve de alternativa si falla la imagen principal o WebGL.
- **Cielo:** estrellas Canvas 2D, nebulosas CSS y constelaciones SVG. No requiere descargar imágenes remotas durante la visita.
- **Silueta:** `public/assets/girl.svg` es una silueta vectorial original de espaldas. **No es un recurso fotorrealista.** Para obtener ese acabado, añade una fotografía segmentada con permiso de uso en `public/assets/girl.webp` (fondo transparente, figura completa, vista de espaldas) y cambia `assets.silhouette`. Ajusta `.girl` si la proporción del recurso cambia.
- **Paisaje:** composición original de montañas SVG, niebla y reflejo simulado; no es una fotografía.
- **Audio:** «Donde guardo tu recuerdo», pieza instrumental original de unos 69 segundos a 56 BPM, incluida como `public/assets/recuerdo-lunar.wav`. Tiene una melodía de piano sintetizado, arpegios suaves, acordes nostálgicos y una atmósfera estéreo con reverberación continua entre repeticiones. No es una grabación de piano acústico ni contiene muestras externas. Se reproduce mediante audio nativo HTML, sin depender de que Web Audio se desbloquee en iOS. Las campanillas utilizan Web Audio cuando está disponible. Para regenerar el archivo: `node scripts/prepare-audio.mjs`. Puedes sustituirlo por un MP3/OGG con licencia adecuada mediante `assets.music`; si dejas esa ruta vacía se utiliza la síntesis en vivo.
- **Safari/iPhone:** toca el altavoz de la esquina superior para activar sonido. `play()` y `AudioContext.resume()` se solicitan directamente durante el gesto, sin esperas previas. Se pide una sesión `playback` cuando el navegador admite `navigator.audioSession`. Al regresar de otra pestaña o bloquear la pantalla, un nuevo toque permite reanudar. Si el navegador rechaza la reproducción, se muestra un aviso y el botón permite reintentar. El volumen multimedia y la salida seleccionada (altavoz/Bluetooth) siguen dependiendo del dispositivo.
- Las fuentes se sirven localmente. Créditos y licencias de imágenes: **`public/credits.html`**, también desplegado como `/credits.html`.

Para volver a descargar y optimizar los recursos originales (requiere conexión):

```bash
node scripts/prepare-assets.mjs
```

El TIFF 4K se convierte con Sharp. Los recursos ya están incluidos; este paso no es necesario para ejecutar o publicar.

## Recorrido e interacciones

1. Introducción → viaje de 7 segundos → aparición de 8,5 segundos → exploración. «Ir a mi universo» permite omitirla.
2. Siete estrellas revelan una dedicatoria cada una. La constelación dibuja la inicial al descubrirla.
3. La invitación fija a la estrella fugaz abre un selector de **siete deseos**: el original y seis espacios adicionales. Toca un número con «+» para añadir uno. Cada deseo guardado tiene su propia estrella dorada y se puede editar, eliminar o compartir individualmente. Los borradores se conservan al cambiar de espacio mientras la ventana siga abierta.
4. Mantener presionada la Luna durante 4 segundos la acerca. Soltar antes revierte suavemente. «Acercar la Luna» y activar la Luna con teclado ofrecen la alternativa de un solo clic.
5. Se abre la carta final; después puede recuperarse desde el sobre o la propia Luna. No es necesario descubrir todas las estrellas.
6. Los controles inferiores permiten reducir el movimiento y repetir la introducción conservando los recuerdos.

## Persistencia y privacidad
### Invitación del 23 de diciembre

El botón **23 DIC · 5:30 p. m.** está disponible desde la pantalla inicial, sin desbloquear la Luna ni completar el calendario. Abre la dedicatoria para Diana sobre la promesa y la Luna que quiso ayudar a cumplirla.

El texto y la fecha se personalizan en `config.skyDate`. La cita está fijada para el **23 de diciembre de 2026, 17:30 en Santa Marta (UTC−05:00)**. Es una invitación romántica, no una predicción astronómica.

**Recordármelo** descarga un evento `.ics` con aviso 30 minutos antes (17:00). Diana debe abrirlo y confirmar su incorporación a su calendario; la web no programa notificaciones por sí sola. Los horarios se exportan en UTC para conservar el instante correcto en cualquier dispositivo. Después de las 18:00 de ese día se conserva la dedicatoria y se oculta la descarga del recordatorio.

### Recuerdos locales

- `lunar_progress`: introducción, estrellas, constelación, Luna, carta y audio.
- `lunar_wish`: formato `{ version: 2, wishes: [...] }`, con hasta siete deseos. Cada uno guarda espacio (`slot` 0–6), identificador, contenido, fecha, posición, estado de guardado y de compartición.
- Se lee automáticamente el formato anterior de un único deseo y se conserva en el primer espacio, incluyendo su identificador, fecha y estado de compartición. La próxima operación de guardado o borrado persiste el formato nuevo en una sola escritura.
- Cada estrella dorada permite consultar, editar o eliminar solo su deseo. Eliminar uno libera su espacio sin modificar los restantes.
- Se manejan datos dañados y almacenamiento bloqueado; se informa cuando el navegador no puede guardar.
- `localStorage` pertenece al **navegador y origen actuales**: cambiar de dispositivo, dominio, puerto o limpiar datos no conserva los recuerdos.
- **No puedes leer desde tu equipo lo guardado en el teléfono de ella.** No existe sincronización remota ni envío automático.

Utilidad local en la consola:

```js
window.lunarDebug()
```

La utilidad devuelve `wishes` con la colección completa y `wish` con el primer deseo para compatibilidad.

Para reiniciar manualmente todos los recuerdos de tu propio navegador durante desarrollo:

```js
localStorage.removeItem('lunar_progress')
localStorage.removeItem('lunar_wish')
location.reload()
```

### Compartir voluntariamente con Formspree

1. Crea y activa un formulario en Formspree.
2. Copia `.env.example` a `.env.local`.
3. Define `VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/TU_ID`.
4. Reinicia Vite o recompila el sitio.

Después de guardar un deseo, al abrirlo aparece la opción para compartir. Exige marcar explícitamente que Juan Ángel podrá leerlo y pulsar el botón de envío. Los cambios deben guardarse antes de compartir; editar el contenido reinicia su estado de compartición. Se comprueba la respuesta del servicio y se permite reintentar si falla. Sin endpoint, la experiencia local es completa.

El endpoint es una dirección pública incorporada en el frontend, no una contraseña. Nunca pongas claves privadas en variables `VITE_*`. Para probar el envío real debes configurar tu formulario; no se incluye ninguna cuenta externa ni se han enviado deseos reales durante las pruebas.

## Calendario lunar de adviento

### Botón temporal de pruebas

`ADVENT_PREVIEW_ENABLED = true` al inicio de `server/advent.mjs` habilita «Probar todas las cartas». Cualquier visitante puede usar esta vista previa para abrir todas las fechas; no guarda aperturas ni permite marcar canjes. «Salir del modo de pruebas» restaura el calendario normal. Para desactivarlo, cambia la constante a `false` y vuelve a desplegar: el servidor también deshabilita el acceso anticipado con `?preview=1`.

El acceso «Calendario lunar» aparece en la cabecera al entrar al universo. Incluye mensajes de anticipación el 18 y 19 de diciembre de 2026 y trece cupones del 20 de diciembre al 1 de enero de 2027. Los días 22, 28 y 31 regalan besos (solo si quiere), su comida favorita cocinada con cariño y un abrazo opcional para terminar el año. Navidad tiene un regalo sorpresa y el 1 de enero una salida especial.

- Las casillas se habilitan desde las 00:00 de su fecha en **America/Bogota**, y siguen disponibles después. Los cupones no vencen.
- Cada fecha tiene una ilustración SVG y una animación breve propia en `src/components/AdventArtwork.tsx` y `advent-artwork.css`. «Repetir la magia» reproduce la escena de nuevo. La opción de movimiento reducido muestra las composiciones finales sin la secuencia animada.
- `server/advent.mjs` guarda los textos exclusivamente en el servidor. `/api/advent` entrega solo las fechas y estados; al abrir una casilla vuelve a validar la fecha antes de devolver su contenido. Cambiar el reloj o el almacenamiento del navegador no desbloquea regalos futuros.
- `api/advent.mjs` sirve la función en Vercel; Vite proporciona la misma API en desarrollo y vista previa. **El calendario necesita esta API: subir únicamente `dist/` a un alojamiento estático no es suficiente.** En otros proveedores hay que adaptar la función.
- `lunar_advent_2026` guarda identificadores de casillas abiertas y marcas de canje en este navegador. «Marcar como canjeado» es un registro personal reversible, no envía una solicitud ni sincroniza dispositivos.
- Sin conexión al servidor no se abren nuevas casillas. El calendario actualiza sus estados cada minuto y al volver a la pestaña.
- Para personalizar regalos o fechas, edita `server/advent.mjs`. No importes ese módulo desde `src/` para mantener las sorpresas fuera del código público.
- Verificación: `node --test tests/advent-server.test.mjs` y `npx playwright test tests/advent.spec.ts`.

## Publicar la experiencia base como sitio estático

- **Netlify / Cloudflare Pages:** comando `npm run build`, directorio de publicación `dist`.
- **Vercel:** configuración incluida en `vercel.json`; sigue los pasos de la sección siguiente.
- **GitHub Pages:** publica el contenido de `dist` en la rama o mediante GitHub Actions. `base: './'` permite servirlo bajo un subdirectorio.
- **Otro alojamiento:** sube todo `dist/`, incluyendo `assets` y `credits.html`.

La experiencia base no necesita backend ni reglas de rutas especiales. El calendario requiere la API descrita arriba (incluida para Vercel). Configura la variable de Formspree antes de compilar si quieres habilitarla.

### Desplegar este repositorio en Vercel

1. En Vercel, selecciona **Add New → Project** e importa `JunaAngeln1/LUNADIANA` desde GitHub.
2. Selecciona la rama `main` y deja **Root Directory** en la raíz del repositorio.
3. Vercel usará **Vite**, **Node.js 24.x**, instalación `npm ci`, compilación `npm run build` y salida `dist`, según la configuración incluida.
4. Opcionalmente, añade `VITE_FORMSPREE_ENDPOINT` en **Environment Variables** para habilitar el envío voluntario de deseos. No hace falta configurar ninguna variable para la experiencia local.
5. Pulsa **Deploy**. Vercel generará la URL pública HTTPS al terminar.

Los siguientes pushes a `main` actualizarán producción automáticamente una vez conectado el repositorio. Si cambias una variable `VITE_*`, realiza un nuevo despliegue: su valor se incorpora durante la compilación. Se sirven todos los recursos desde `public/`, incluidos la Luna y `/credits.html`; no es necesaria una reescritura global de rutas.

No se versionan `node_modules`, `dist`, archivos `.env`, resultados de pruebas ni datos locales de Vercel. Los deseos siguen siendo locales a cada navegador y dominio; utiliza la URL definitiva para conservarlos entre visitas.

## Arquitectura

```text
src/
  experience.config.ts        Contenido, recursos y parámetros
  components/
    ExperienceController.tsx Escenas y coordinación de interacciones
    CinematicIntro.tsx        Secuencia narrativa
    UniverseScene.tsx         Capas de composición
    StarField.tsx             Campo de partículas Canvas 2D
    Moon.tsx                  Three.js, relieve, luz y fallback
    Constellation.tsx         Inicial configurable A–Z
    WishExperience.tsx        Guardar, editar, eliminar y compartir
    FinalLetter.tsx           Carta progresiva
    Modal.tsx                 Dialog nativo y restauración del foco
  lib/audio.ts               Síntesis y control de audio
  lib/storage.ts             Validación, persistencia y depuración
  styles.css                 Composición responsive y animaciones
public/assets/               Recursos locales
tests/experience.spec.ts     Pruebas de navegación e integración
```

La escena 3D solo se carga de forma diferida cuando no se configura una imagen principal. La resolución WebGL se limita a 1,75×, Canvas a 1,5× y el número de estrellas se reduce en móvil. Las animaciones y audio se pausan con la pestaña oculta; hay limpieza de eventos y recursos gráficos. `prefers-reduced-motion` evita movimiento ambiental, pero conserva las decisiones narrativas. Los diálogos nativos mantienen el foco dentro, cierran con Escape y devuelven el foco al control de origen.

## Verificar

```bash
npm run build
npx playwright install chromium webkit
npx playwright test
```

Pruebas Chromium en escritorio y emulación iPhone, más WebKit con perfil iPhone: recorrido completo, estrellas, constelación, validación y persistencia de deseos, edición y eliminación, acercamiento y carta, teclado, Escape, presión cancelada, movimiento reducido y fallback sin WebGL. `tests/wishes-audio.spec.ts` comprueba la migración del deseo original, los siete espacios, operaciones independientes, activación de audio durante un gesto, reintento tras bloqueo y reproducción nativa con Web Audio suspendido. Las capturas quedan en `test-results/`. Las pruebas WebKit no sustituyen una comprobación de audibilidad en un iPhone físico.
