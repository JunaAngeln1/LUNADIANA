export const config = {
  recipient: "Diana",
  initial: "D",
  author: "Juan Ángel",
  colors: {
    space: "#03050D",
    midnight: "#0B132B",
    nebula: "#252447",
    lunar: "#A8B8D0",
    text: "#F4F1E8",
    gold: "#D4B98C",
  },
  animationIntensity: 1,
  starCount: 650,
  timing: { journey: 7000, reveal: 8500, hold: 4000 },
  assets: {
    moonImage: "./assets/luna-nueva.webp",
    moonTexture: "./assets/moon-color.webp",
    moonHeight: "./assets/moon-height.jpg",
    moonFallback: "./assets/full-moon.webp",
    silhouette: "./assets/girl.svg",
    music: "./assets/recuerdo-lunar.wav",
  },
  sharingEndpoint: import.meta.env.VITE_FORMSPREE_ENDPOINT || "",
  skyDate: {
    title: "Diana, tenemos una pequeña cita con el cielo.",
    startsAt: "2026-12-23T17:30:00-05:00",
    endsAt: "2026-12-23T18:00:00-05:00",
    location: "Santa Marta, Colombia",
    reminderMinutes: 30,
    paragraphs: [
      "Este 23 de diciembre, cerca de las 5:30 p. m., si el día te regala un ratito, mira la Luna.",
      "Cuando la sientas más cerca, imagina que el universo se enteró de aquella promesa y que la Luna decidió acercarse un poquito para ayudarme a cumplirla.",
      "Sé que nuestros días están llenos de cosas. No hace falta que coincidamos a la misma hora: me basta con pensar que, entre tantas ocupaciones, podemos compartir un pequeño instante mirando el mismo cielo.",
      "Y si ese día no puedes, no pasa nada. La Luna que construí para ti seguirá aquí.",
    ],
    closing: "Te prometí la Luna. Y cada vez que la miro, me acuerdo de ti.",
  },
  intro: [
    "¿Recuerdas que te prometí bajar la Luna?",
    "Estuve pensando en cómo cumplir aquella promesa...",
  ],
  journey: [
    "Quizás no pueda cambiar las leyes del universo...",
    "Pero eso nunca me ha impedido imaginar cosas bonitas para ti.",
  ],
  reveal: [
    "Quizás no pueda bajarla del cielo...",
    "Pero encontré una manera de acercártela.",
  ],
  stars: [
    "Me gusta escuchar tu voz, incluso cuando no tenemos nada importante de qué hablar.",
    "Hay sonrisas que hacen que cualquier día valga la pena. La tuya es una de ellas.",
    "De todas las casualidades del universo, me alegra haber coincidido contigo.",
    "Me gusta compartir mi tiempo contigo, incluso en los momentos más sencillos.",
    "Hay personas que llegan sin avisar y terminan iluminando lugares que no sabían que estaban oscuros.",
    "Si las estrellas guardaran recuerdos, algunas de ellas llevarían tu nombre.",
    "No necesito conocer todo el universo para saber que hay algo muy bonito en ti.",
  ],
  constellation:
    "Entre tantas constelaciones, quise crear una que solamente existiera para ti.",
  moonEnd: [
    "Puede que no haya conseguido bajarla del cielo...",
    "Pero esta noche, esta Luna es para ti.",
  ],
  wish: {
    title: "Pide un deseo.",
    description:
      "Dicen que cuando ves una estrella fugaz, puedes pedir un deseo. Esta ha venido especialmente para ti.",
    placeholder: "¿Qué le pedirías al universo?",
    confirmation: "El universo te ha escuchado.",
    after: "Ojalá algún día ese deseo encuentre su camino hacia ti.",
  },
  letter: [
    {
      kind: "text",
      content:
        "Quiero empezar con este poema, porque entre sus versos encontré algunas preguntas que, de alguna manera, también viven en mí. Quizás porque hay sentimientos que no he sabido expresar y palabras que se me han quedado guardadas, esperando el momento correcto para salir.",
    },
    { kind: "poem-title", content: "¡ME PREGUNTÓ!" },
    {
      kind: "verse",
      content:
        "Me preguntó si nuestros corazones se están deseando al mismo tiempo.",
    },
    {
      kind: "verse",
      content:
        "Me preguntó si habito en tu mente como tú habitas en la mía.",
    },
    {
      kind: "verse",
      content:
        "Me preguntó por qué no dices lo que tienes atorado en tu garganta, pero me doy cuenta de cuánto yo guardo en la mía.",
    },
    {
      kind: "verse",
      content:
        "Me preguntó si tus abrazos extrañan los míos, porque los míos se sienten vacíos.",
    },
    {
      kind: "verse",
      content:
        "Me preguntó si los dos miramos a la misma estrella, pero el miedo es tan grande que nos quedamos atorados en el hubiera.",
    },
    {
      kind: "verse",
      content:
        "Me preguntó si algún día seamos uno para toda la vida, porque mi amor será todo tuyo, querida.",
    },
    {
      kind: "poem-author",
      content: "— Héctor Olivares, Sentimientos de un poeta.",
    },
    {
      kind: "text",
      content:
        "Y quizás, después de leerlo, entiendo que algunas de esas preguntas no deberían quedarse suspendidas en el aire. Por eso quiero responderte, no con promesas ni con palabras que suenen bonitas, sino con un poco de honestidad.",
    },
    {
      kind: "text",
      content:
        "Tal vez sí, hice las cosas mal. Quizás me ganó el afán. Después de tanto tiempo sin sentir algo verdaderamente especial, llegaste tú y confundí las ganas de conocerte con la necesidad de adelantar el tiempo. Me ilusioné, imaginé posibilidades y quise llegar demasiado pronto a lugares que debíamos descubrir despacio. Y lo lamento, de corazón.",
    },
    {
      kind: "text",
      content:
        "Pero hay algo de lo que jamás me arrepentiré: de haberte conocido. Porque eres una mujer extraordinaria, fuerte, inteligente y con una luz que merece ser admirada. Eres de esas personas que uno no quisiera conocer a medias, de esas por las que vale la pena detenerse, aprender y volver a intentarlo.",
    },
    {
      kind: "text",
      content:
        "Quizás no hice las preguntas correctas, quizás mis sentimientos caminaron más rápido que mis pasos. Pero hoy no quiero apresurar nada, ni pedirte que sientas lo mismo que yo. Quiero hacer las cosas bien, conocerte de verdad, respetar tus tiempos y permitir que la vida nos muestre qué puede nacer de esto.",
    },
    {
      kind: "text",
      content:
        "No me arrepiento de lo que sentí, solo de no haber sabido llevarlo con la calma que merecía. Y si algo quisiera pedirle a esta historia, es la oportunidad de escribirla de nuevo, esta vez sin prisas, sin miedos y con el corazón en el lugar correcto.",
    },
    {
      kind: "text",
      content:
        "Porque, entre todas las preguntas que plantea ese poema, hay una respuesta que sí tengo clara: me gustas. Y si me lo permites, quisiera que esta vez no intentáramos adivinar cómo termina la historia, sino que nos diéramos la oportunidad de disfrutar cómo comienza.",
    },
  ],
  final: "No podía cambiar el cielo, así que decidí crear uno para ti.",
  welcome: "Bienvenida de nuevo. Tu Luna sigue aquí.",
  welcomeWish: "Y tu deseo todavía brilla entre las estrellas.",
  exploration: {
    eyebrow: "LA DISTANCIA ES SOLO UN NÚMERO",
    heading: "Hay un universo.",
    secondLine: "Y luego estás",
    emphasis: "tú.",
    invitation: "Este pequeño universo es tuyo.",
    pace: "Explóralo, sin prisa.",
    moonInvitation: "¿Y si intentamos acercarla un poquito más?",
  },
};
