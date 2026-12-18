import { useState } from "react";
import { RotateCcw } from "lucide-react";
import "./advent-artwork.css";

const scenes: Record<string, { name: string; caption: string }> = {
  "18": { name: "moon", caption: "La Luna está preparando algo para ti" },
  "19": { name: "envelope", caption: "Una promesa sellada con una estrella" },
  "20": { name: "icecream", caption: "Un poquito de dulzura entre las estrellas" },
  "21": { name: "picnic", caption: "Nuestro picnic tiene el cielo por techo" },
  "22": { name: "kisses", caption: "Besitos entre las estrellas, solo si quieres" },
  "23": { name: "car", caption: "Una pequeña aventura viene en camino" },
  "24": { name: "chocolate", caption: "La Nochebuena sabe más dulce contigo" },
  "25": { name: "christmas", caption: "Hoy la magia lleva tu nombre" },
  "26": { name: "oil", caption: "Un poquito de cariño para Chimuela" },
  "27": { name: "wash", caption: "Hoy Chimuela brilla como una estrella" },
  "28": { name: "cooking", caption: "El ingrediente especial es el cariño" },
  "29": { name: "cinema", caption: "Dos entradas para nuestro pequeño universo" },
  "30": { name: "breakfast", caption: "Una mañana bonita empieza contigo" },
  "31": { name: "hug", caption: "Un abrazo bajo la última Luna del año" },
  "01": { name: "date", caption: "El primer recuerdo de un nuevo año" },
};

function Star({ x, y, size = 5 }: { x: number; y: number; size?: number }) {
  return <path d={`M${x} ${y-size} Q${x} ${y} ${x+size} ${y} Q${x} ${y} ${x} ${y+size} Q${x} ${y} ${x-size} ${y} Q${x} ${y} ${x} ${y-size}`} fill="currentColor" stroke="none" />;
}
function Heart({ x = 200, y = 102 }: { x?: number; y?: number }) {
  return <path d={`M${x} ${y+35} C${x-70} ${y-8} ${x-25} ${y-50} ${x} ${y-20} C${x+25} ${y-50} ${x+70} ${y-8} ${x} ${y+35}Z`} />;
}
function Bike() {
  return <g className="art-bike"><circle cx="142" cy="162" r="28" /><circle cx="265" cy="162" r="28" /><circle cx="142" cy="162" r="20" /><circle cx="265" cy="162" r="20" /><path d="M142 162l40-47 32 47h-72l29-27h62l-11-38h-18m18 0h24l19 65M168 111h37" /><path d="M177 120q24-37 48-7l-1 17h-44Z" fill="var(--art-accent)" /><path d="M248 116h13" strokeWidth="7" /><path className="art-headlight" d="M263 110l60-17v51l-60-20" fill="#ffe9a830" stroke="none" /></g>;
}
function Envelope({ heart = false }: { heart?: boolean }) {
  return <g><rect x="126" y="96" width="148" height="90" rx="8" fill="#24344b" /><path className="art-flap" d="M126 100l74-58 74 58-74 48Z" fill="#3c4c65" /><g className="art-letter"><rect x="145" y="64" width="110" height="100" rx="4" fill="#ece1cb" stroke="none" />{heart ? <g transform="translate(80 55) scale(.6)" fill="#bf798a" stroke="none"><Heart /></g> : <g fill="#ad834e" stroke="none"><Star x={200} y={103} size={17} /><path d="M170 130h60M180 140h40" stroke="#ad834e" /></g>}</g><path d="M126 104l74 48 74-48v82H126Z" fill="#2c3e57" /><path d="M126 186l59-47m89 47-59-47" /><Star x={200} y={160} size={9} /></g>;
}

function Illustration({ scene }: { scene: string }) {
  switch (scene) {
    case "kisses": return <g><g className="art-letter"><path d="M132 128q39-42 68-17 29-25 68 17-68 68-136 0Z" fill="#c98294" /><path d="M132 128q68 10 136 0" stroke="#f4d3ca" /></g><g className="art-secret-hearts" fill="#dca0b4" stroke="none"><g transform="translate(27 15) scale(.5)"><Heart /></g><g transform="translate(200 5) scale(.4)"><Heart /></g><g transform="translate(102 -17) scale(.5)"><Heart /></g></g><Star x={285} y={146} size={9} /></g>;
    case "cooking": return <g><g className="art-breakfast-tray"><path d="M124 122h152v34q0 34-36 34h-80q-36 0-36-34Z" fill="#87aeb4" /><path d="M124 131q-34-12-34 8t34 14m152-22q34-12 34 8t-34 14" /><path d="M113 121h174" strokeWidth="6" /></g><g className="art-box-lid"><path d="M122 104q78-60 156 0Z" fill="#b6cecc" /><path d="M189 74v-9h22v9" /></g><g className="art-steam"><path d="M164 92q-12-14 0-28m72 28q12-14 0-28" /></g><g className="art-twinkle" transform="translate(120 10) scale(.4)" fill="#e0a8aa" stroke="none"><Heart /></g></g>;
    case "hug": return <g><g className="art-hug-left"><circle cx="170" cy="91" r="23" fill="#d6bba1" /><path d="M132 183v-47q0-31 34-31 32 0 43 34l-9 45Z" fill="#a18cae" /><path d="M149 132q18 46 82 16" fill="none" stroke="#d6bba1" strokeWidth="14" /></g><g className="art-hug-right"><circle cx="230" cy="91" r="23" fill="#dfc5ac" /><path d="M267 183v-47q0-31-34-31-22 0-33 27l9 52Z" fill="#86a9b2" /><path d="M249 132q-14 45-72 22" fill="none" stroke="#dfc5ac" strokeWidth="14" /></g><g className="art-twinkle" transform="translate(129 9) scale(.35)" fill="#e8acb8" stroke="none"><Heart /></g><Star x={100} y={89} size={10} /><Star x={305} y={121} size={10} /><text x="200" y="214" fill="currentColor" stroke="none" textAnchor="middle" fontSize="12" letterSpacing="4">UN AÑO MÁS CERQUITA</text></g>;
    case "moon": return <g className="art-moon-wake"><path d="M238 48a65 65 0 1 0 18 112 60 60 0 0 1-18-112Z" fill="#eddfb1" /><path d="M167 128q8 8 16 0m20 1q8 8 16 0m-30 13q6 5 12 0" stroke="#766d63" /><g className="art-twinkle"><Star x={262} y={73} size={12} /><Star x={281} y={125} size={7} /></g></g>;
    case "envelope": return <Envelope />;
    case "heart": return <Envelope heart />;
    case "icecream": return <g><path d="M164 125l36 77 36-77Z" fill="#c89965" /><path d="M171 139l45 21m-37-4 28 13m21-31-39 45m28-51-37 39" stroke="#9e7047" /><g className="art-scoop"><path d="M157 125a43 43 0 0 1 86 0q-12 12-22 0-10 12-21 0-11 12-21 0-12 10-22 0" fill="#edb6bf" /><circle cx="200" cy="80" r="28" fill="#e9dcc4" /><circle cx="201" cy="49" r="7" fill="#c8717c" /></g><g className="art-sprinkles" strokeWidth="4"><path d="M177 108l4 4m17-8 3 5m21-1 3-4M190 75l4-3m16 9 3-4" /></g></g>;
    case "picnic": return <g><path d="M96 154h208l36 45H60Z" fill="#b7788255" /><path d="M112 154l-16 45m53-45-8 45m49-45v45m44-45 8 45m34-45 16 45M80 174h240" stroke="#ecc5b060" /><path d="M148 106h104l-13 66h-78Z" fill="#f0dfc7" /><path d="M170 108l8 63m43-63-5 63" stroke="#bb6875" strokeWidth="14" /><g className="art-box-lid"><path d="M144 103l17-34h78l17 34Z" fill="#bf7781" /></g><g className="art-food" fill="#d1a16b"><path d="M176 107q-25-37 2-40 25 2 7 40Zm35-3q-12-37 14-37 24 15-2 41Z" /></g><Star x={285} y={87} size={12} /></g>;
    case "constellation": return <g><path className="art-drawn-heart" pathLength="1" d="M200 182L117 109 135 64 177 59 200 83 224 59 268 64 285 109Z" fill="#dba9ce12" /><g className="art-twinkle">{[[200,182],[117,109],[135,64],[177,59],[200,83],[224,59],[268,64],[285,109]].map(([x,y]) => <Star key={`${x}-${y}`} x={x} y={y} size={7} />)}</g></g>;
    case "car": return <g><path d="M25 180q90-22 175 0t175 0" strokeDasharray="4 9" /><g className="art-car"><path d="M111 142l28-8 29-33h61l35 33 25 9v24H111Z" fill="#93b8c4" /><path d="M150 133l23-25h22v25Zm52-25h22l26 25h-48Z" fill="#25374b" /><circle cx="151" cy="166" r="17" fill="#182336" /><circle cx="251" cy="166" r="17" fill="#182336" /><circle cx="151" cy="166" r="7" /><circle cx="251" cy="166" r="7" /><path d="M277 145h10" stroke="#f9e3ab" strokeWidth="5" /></g></g>;
    case "chocolate": return <g><rect x="122" y="103" width="156" height="88" rx="9" fill="#9d596b" /><g fill="#664738">{[0,1,2].map(i => <g key={i}><rect x={135+i*47} y="115" width="36" height="26" rx="6" /><rect x={135+i*47} y="150" width="36" height="26" rx="6" /><path d={`M${143+i*47} 121l18 13m-18 21 18 13`} stroke="#b88964" /></g>)}</g><g className="art-box-lid"><rect x="117" y="66" width="166" height="49" rx="7" fill="#bd7b89" /><path d="M200 67v48m-8-48q-45-35-36-4 8 13 44 4 35 9 44-4 8-31-36 4" /></g></g>;
    case "christmas": return <g><path d="M91 61l-32 50h17l-30 40h89l-28-40h17Z" fill="#638779" /><path d="M91 151v25" /><Star x={91} y={52} size={9} /><rect x="145" y="117" width="118" height="76" rx="5" fill="#ac6575" /><path d="M204 117v76" strokeWidth="13" /><g className="art-box-lid"><rect x="138" y="100" width="132" height="23" rx="4" fill="#dba5ae" /><path d="M203 100q-59-47-50-14 6 17 50 14 44 3 50-14 9-33-50 14Z" fill="none" /></g><g className="art-christmas-secret"><Star x={204} y={70} size={22} /><Star x={277} y={84} size={8} /></g></g>;
    case "oil": return <g><Bike /><g className="art-oil-drop"><path d="M191 43q-22 28 0 29 22-1 0-29" fill="#e7bc70" /></g></g>;
    case "wash": return <g><Bike /><g className="art-bubbles" fill="#aadce425">{[[111,103,14],[172,66,9],[252,76,18],[288,123,10],[207,91,13]].map(([x,y,r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g><g className="art-clean-shine"><Star x={161} y={112} size={12} /><Star x={270} y={150} size={9} /></g></g>;
    case "cinema": return <g><rect x="99" y="45" width="202" height="130" rx="5" fill="#e7ddc4" /><path d="M185 83l34 22-34 22Z" fill="#8b7997" /><g className="art-curtain-left"><path d="M99 45h100v130H99Z" fill="#956071" /><path d="M118 50v120m22-120v120m22-120v120m22-120v120" stroke="#633b51" /></g><g className="art-curtain-right"><path d="M201 45h100v130H201Z" fill="#956071" /><path d="M218 50v120m22-120v120m22-120v120m22-120v120" stroke="#633b51" /></g><path d="M135 167h130v32H135Z" fill="#d5b984" strokeDasharray="3 4" /><text x="200" y="188" textAnchor="middle" fill="#4b3b40" stroke="none" fontSize="13">PARA DOS</text><path d="M72 161h35l-5 39H78Z" fill="#c9848a" /><g fill="#f0dfb8"><circle cx="79" cy="158" r="9" /><circle cx="94" cy="151" r="11" /><circle cx="105" cy="160" r="8" /></g></g>;
    case "breakfast": return <g><g className="art-breakfast-tray"><path d="M91 173h218l-12 17H103Z" fill="#b78c6a" /><ellipse cx="160" cy="164" rx="45" ry="9" fill="#ede3cc" /><path d="M130 153q-5-32 29-32t30 32Z" fill="#d6a267" /><path d="M151 127l-7 25m29-25-7 25" /><path d="M222 117h47v35q0 25-24 25t-23-25Zm47 6q33-4 18 23h-18" fill="#d2e1db" /></g><g className="art-steam" fill="none"><path d="M234 105q-12-10 0-22t0-22m16 44q-12-10 0-22" /></g><g className="art-twinkle"><Star x={142} y={65} size={18} /></g></g>;
    case "fireworks": return <g>{[[123,87],[272,86],[200,135]].map(([x,y],i) => <g key={x} className={`art-firework art-firework-${i}`} style={{ transformOrigin: `${x}px ${y}px` }}>{Array.from({length:8},(_,j) => <path key={j} d={`M${x} ${y-18}v-24`} transform={`rotate(${j*45} ${x} ${y})`} />)}<Star x={x} y={y} size={10} /></g>)}<text x="200" y="207" fill="currentColor" stroke="none" textAnchor="middle" fontSize="22" letterSpacing="7">UN NUEVO AÑO</text></g>;
    default: return <g><path d="M226 37a34 34 0 1 0 15 58 31 31 0 0 1-15-58Z" fill="#eddfb1" /><path className="art-date-path" pathLength="1" d="M200 219q100-36 8-58t0-45" strokeDasharray="3 7" /><g className="art-date-seats"><path d="M119 136v42h44v-42m-44 28h44m-39 14v20m34-20v20M237 136v42h44v-42m-44 28h44m-39 14v20m34-20v20" /><path d="M118 137h46v26h-46Zm118 0h46v26h-46Z" fill="#aa819c" /><path d="M182 149h36m-18 0v34" /><path d="M193 137h14l-3 12h-8Z" fill="#dbb981" /></g><Star x={130} y={76} size={8} /><Star x={282} y={99} size={6} /></g>;
  }
}

export function AdventArtwork({ date }: { date: string }) {
  const [replay, setReplay] = useState(0);
  const scene = scenes[date.slice(8)] ?? scenes["01"];
  return <div className={`advent-artwork art-theme-${scene.name}`}>
    <div key={`${date}-${replay}`} className="advent-art-stage">
      <svg viewBox="0 0 400 235" role="img" aria-label={scene.caption} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="200" cy="119" rx="148" ry="103" className="art-halo" stroke="none" />
        <g className="art-background-stars" opacity=".55">{[[45,58],[332,42],[65,188],[346,161],[110,29],[304,207]].map(([x,y]) => <Star key={x} x={x} y={y} size={4} />)}</g>
        <Illustration scene={scene.name} />
        {scene.name === "christmas" && <g className="art-snow" fill="#f5ecdb" stroke="none">{[0,1,2,3,4,5,6,7].map(i => <circle key={i} cx={55+i*43} cy={28+(i*31)%145} r={2+(i%2)} />)}</g>}
      </svg>
    </div>
    <p className="art-caption">{scene.caption}</p>
    <button className="text-button art-replay" onClick={() => setReplay(value => value + 1)}><RotateCcw size={13} /> Repetir la magia</button>
  </div>;
}
