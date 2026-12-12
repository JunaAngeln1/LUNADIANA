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
- **Audio:** armonías originales sintetizadas con Web Audio, envolventes tipo piano suave y campanillas; no es una grabación de piano acústico. Para usar una pieza instrumental real, añade un MP3/OGG con licencia adecuada y configura `assets.music`. El audio solo arranca tras una interacción y se controla desde la esquina superior.
- Las fuentes se sirven localmente. Créditos y licencias de imágenes: **`public/credits.html`**, también desplegado como `/credits.html`.

Para volver a descargar y optimizar los recursos originales (requiere conexión):

```bash
node scripts/prepare-assets.mjs
```

El TIFF 4K se convierte con Sharp. Los recursos ya están incluidos; este paso no es necesario para ejecutar o publicar.

## Recorrido e interacciones

1. Introducción → viaje de 7 segundos → aparición de 8,5 segundos → exploración. «Ir a mi universo» permite omitirla.
2. Siete estrellas revelan una dedicatoria cada una. La constelación dibuja la inicial al descubrirla.
3. La invitación fija a la estrella fugaz abre el deseo sin perseguir un objetivo móvil.
4. Mantener presionada la Luna durante 4 segundos la acerca. Soltar antes revierte suavemente. «Acercar la Luna» y activar la Luna con teclado ofrecen la alternativa de un solo clic.
5. Se abre la carta final; después puede recuperarse desde el sobre o la propia Luna. No es necesario descubrir todas las estrellas.
6. Los controles inferiores permiten reducir el movimiento y repetir la introducción conservando los recuerdos.

## Persistencia y privacidad

- `lunar_progress`: introducción, estrellas, constelación, Luna, carta y audio.
- `lunar_wish`: identificador, contenido, fecha, posición, estado de guardado y de compartición.
- La estrella dorada permite consultar, editar o eliminar el deseo.
- Se manejan datos dañados y almacenamiento bloqueado; se informa cuando el navegador no puede guardar.
- `localStorage` pertenece al **navegador y origen actuales**: cambiar de dispositivo, dominio, puerto o limpiar datos no conserva los recuerdos.
- **No puedes leer desde tu equipo lo guardado en el teléfono de ella.** No existe sincronización remota ni envío automático.

Utilidad local en la consola:

```js
window.lunarDebug()
```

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

## Publicar como sitio estático

- **Netlify / Cloudflare Pages:** comando `npm run build`, directorio de publicación `dist`.
- **Vercel:** configuración incluida en `vercel.json`; sigue los pasos de la sección siguiente.
- **GitHub Pages:** publica el contenido de `dist` en la rama o mediante GitHub Actions. `base: './'` permite servirlo bajo un subdirectorio.
- **Otro alojamiento:** sube todo `dist/`, incluyendo `assets` y `credits.html`.

No necesita backend ni reglas de rutas especiales. Configura la variable de Formspree antes de compilar si quieres habilitarla.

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
npx playwright install chromium
npx playwright test
```

Pruebas Chromium en escritorio y emulación iPhone: recorrido completo, estrellas, constelación, validación y persistencia de deseos, edición y eliminación, acercamiento y carta, teclado, Escape, presión cancelada, movimiento reducido y fallback sin WebGL. Las capturas quedan en `test-results/`. La emulación no sustituye una prueba en Safari/iOS físico.
