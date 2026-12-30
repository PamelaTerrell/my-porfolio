import {voices,proposal,score} from "../beyond/model";

export function readSeed(hash){
  const [,a,b,phase]=hash.split("/");
  const first=voices.find(v=>v.p.id===a)||voices[0];
  const second=voices.find(v=>v!==first&&v.p.id===b)||(first===voices[4]?voices[0]:voices[4]);
  return [first,second,/^\d+$/.test(phase)&&Number(phase)<=180?Number(phase):42];
}
export function seed([a,b,phase]){
  return "#genesis/"+[a.p.id,b.p.id,phase].join("/");
}
const xml=text=>text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
function wrap(text){
  const lines=[""];
  for(const word of text.split(" ")){
    if(lines.at(-1).length+word.length>33)lines.push("");
    lines[lines.length-1]=(lines.at(-1)+" "+word).trim();
  }
  return lines;
}

// Self-contained vector souvenir. Only curated project data and numeric parameters enter the SVG.
export function record([a,b,phase]){
  const question=proposal(a,b);
  const traces=score(a.freq,b.freq,phase);
  const ticks=Array.from({length:120},(_,n)=>'<path transform="rotate('+n*3+')" d="M0 -259v'+(n%10?4:11)+'"/>').join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="800" height="1100">
  <title>${xml(question)}</title>
  <defs>
    <radialGradient id="night"><stop stop-color="#182e53"/><stop offset="1" stop-color="#050916"/></radialGradient>
    <linearGradient id="fire" x2="1" y2="1"><stop stop-color="#1262e6"/><stop offset=".35" stop-color="#40f9e4"/><stop offset=".74" stop-color="#c2acff"/><stop offset="1" stop-color="#ffd483"/></linearGradient>
  </defs>
  <rect width="800" height="1100" fill="#050916"/>
  <circle cx="400" cy="435" r="398" fill="url(#night)"/>
  <rect x="18" y="18" width="764" height="1064" fill="none" stroke="#827257"/>
  <g text-anchor="middle" fill="#f4d497" font-family="monospace" font-size="17" letter-spacing="3">
    <text x="400" y="71">✧  DISCOVERY RECORD  ✧</text>
    <text x="400" y="119" font-family="Georgia,serif" font-size="29" letter-spacing="0" fill="#fff">${xml(a.p.name)} × ${xml(b.p.name)}</text>
    <g transform="translate(400 435) scale(1.08)" fill="none">
      <g stroke="#e8ce9788" stroke-width=".85">${ticks}<circle r="263"/></g>
      <g stroke="url(#fire)" stroke-width=".62" opacity=".68">${traces.map(points=>'<polyline points="'+points+'"/>').join("")}</g>
    </g>
    <text x="400" y="766">GENESIS 01  /  ${a.freq} : ${b.freq}  /  PHASE ${phase}°</text>
    <text font-family="Georgia,serif" font-size="34" letter-spacing="0" fill="#fff">${wrap(question).map((line,i)=>'<tspan x="400" y="'+(828+42*i)+'">'+xml(line)+'</tspan>').join("")}</text>
    <text x="400" y="1005" font-family="Georgia,serif" font-size="28" letter-spacing="0">Pamela J. Terrell</text>
    <text x="400" y="1045" font-size="15">COLLABORATE · PAMELAJTERRELL.COM</text>
  </g></svg>`;
}
