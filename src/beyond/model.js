import {atlas} from "../observatory/atlas";

export const works=atlas.flatMap(group=>group.items.map(p=>({
  ...p,id:p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")
})));
export const byId=id=>works.find(p=>p.id===id);

// Editorial themes for navigation, never an inferred visitor profile.
export const lenses=[
  ["Storytelling",0,1,2,3,4],
  ["Decision tools",5,6,7,8,9],
  ["Community",10,11,12,2],
  ["Membership",3,1],
  ["Interactive design",0,5,2,9]
].map(([name,...indices])=>({name,items:indices.map(i=>works[i])}));

export const flows=[
  {id:"crime-recordings", question:"Who can hear a recording?", options:["Public item","Member item"],
    nodes:[
      ["Case page","Next.js","An archive visitor opens a case. The page brings original media and context together."],
      ["Case records","Supabase","Structured records connect each case to its documents and audio. A publishing workflow maintains those relationships."],
      ["Public access","Open material","For a public item, the visitor can listen without a paid membership."],
      ["Membership","Stripe","Subscriptions support membership. The application distinguishes member access from public material."],
      ["Recording","Cloudflare R2","Media is stored separately from case information. Here the selected recording is available to an eligible listener."]]},
  {id:"i-love-you-so-much",question:"Who sees a love note?",options:["Community wall","Unlisted link"],
    nodes:[
      ["Compose","Web & iOS","A sender writes a note and chooses the envelope the recipient will see."],
      ["Audience","Sharing choice","The sender chooses between community publication and an unlisted note."],
      ["Review","Moderation","Community notes go through review before publication. This example follows an approved note."],
      ["Share link","Unlisted","Anyone with the link can read the note without an account. It stays off the public wall."],
      ["Read","Recipient","The note opens in its chosen envelope. The audience depends on the sharing choice."]]},
  {id:"vinopairings",question:"How do you find a pairing?",options:["Known dish","Open question"],
    nodes:[
      ["Start","VinoPairings","A cook wants to choose a wine for dinner. The Next.js guide offers two ways to find a match."],
      ["Choose","Visitor intent","A visitor can look for a direct match or describe a more specific question."],
      ["Finder","Direct match","The steak shortcut offers Cabernet Sauvignon without requiring a conversation."],
      ["Viv","AI sommelier","Viv uses the OpenAI Responses API for open-ended pairing guidance."],
      ["Suggestion","Wine pairing","Both experiences help the visitor decide what to serve. No live AI service runs in this illustration."]]}
];

export const voices=[
  ["wyrmfern-hall","discovery through play",3],
  ["crime-recordings","a searchable archive",5],
  ["i-love-you-so-much","personal messages",7],
  ["vinopairings","guided recommendations",8],
  ["night-listener","narrated stories",11],
  ["super-cleaning-lady","comic missions",13]
].map(([id,idea,freq])=>({p:byId(id),idea,freq}));

// Two phase-coupled oscillations, sampled once per change. Frequencies are artistic choices.
export function score(a,b,phase){
  return Array.from({length:32},(_,j)=>{
    const points=[];
    const angle=phase*Math.PI/180+j*.014;
    for(let i=0;i<=720;i++){
      const t=i*Math.PI/360;
      const x=172*Math.sin(a*t+angle)+68*Math.cos(b*t);
      const y=172*Math.sin(b*t)+68*Math.cos(a*t-angle);
      points.push(Math.round(x)+","+Math.round(y));
    }
    return points.join(" ");
  });
}

// Editorial prompts for the 15 unordered pairs. These are speculative pitches.
const prompts=[
  ["Could a family archive open one memory at a time through clues?",
   "What if someone could hide a love note inside a tiny puzzle?",
   "Could a tasting game help friends discover a favorite flavor?",
   "What if a listener could unlock the next chapter by solving a clue?",
   "Could a scavenger hunt turn tidying a room into a comic adventure?"],
  ["What if a family could collect letters for a future birthday?",
   "Could a recipe archive recommend a pairing from a family cookbook?",
   "Could an oral history collection let listeners follow one place across generations?",
   "What if a searchable repair library taught each fix as a comic mission?"],
  ["Could a dinner invitation suggest a menu from a friend’s favorite flavors?",
   "What if a letter opened with the sound of its author’s voice?",
   "Could friends send each other tiny illustrated acts of kindness?"],
  ["Could a tasting guide tell a vineyard’s story as you choose a wine?",
   "What if a comic guide suggested a kitchen task based on the time you have?"],
  ["Could a narrated comic help a child finish a five-minute cleanup?"]
];
export function proposal(a,b){
  const [i,j]=[voices.indexOf(a),voices.indexOf(b)].sort((x,y)=>x-y);
  return prompts[i][j-i-1];
}
