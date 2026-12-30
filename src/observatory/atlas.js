import { portfolioProjects } from "../data/projects";

const screens = import.meta.glob("../studio/screens/*.jpg", {eager:true, import:"default"});
export const atlas = [
  ["Stories", "Explore how people hear, share and step inside a story.", ["wyrmfern-hall","night-listener","i-love-you-so-much","crime-recordings","super-cleaning-lady"]],
  ["Guides", "Explore tools that help people interpret information and make choices.", ["VinoPairings","medicare-before-you-switch","RedLipsticks.com","Psychological Manipulation","Cosmic Zodiac Astrology"]],
  ["Community", "Find local businesses, veterans’ services and official forms.", ["pinkerton-williams","Get VA Buddy","Big Pace Barbershop & Beauty Salon 2"]]
].map(([name,caption,ids])=>({name,caption,items:ids.map(id=>{
  const p=portfolioProjects.find(item=>(item.slug || item.name)===id);
  const url=p.liveUrl || p.url;
  return {...p,url,screen:screens["../studio/screens/"+url.slice(8).replaceAll("/","_")+".jpg"]};
})}));

export const lab = {
  "wyrmfern-hall":[
    ["A world","How do you make a school feel like a place?", "I took a vision for a fantasy academy and gave four age groups distinct school identities. The illustrated Great Hall is the navigation."],
    ["A passage","What rewards a curious visitor?", "A hidden passage gives visitors a reason to examine the environment. The Next.js and React preview pairs illustrated spaces with interactive controls."],
    ["A challenge","When does exploration become learning?", "The passage opens into the Lantern Vault, where visitors work through a reasoning challenge. The public release is a preview of the larger academy."]],
  "crime-recordings":[
    ["Case","How can a reader follow a record?", "I organize context, documents and recordings around a case. Related records in Supabase keep those connections intact as the archive grows."],
    ["Media","Where do the original files fit?", "Cloudflare R2 holds media. Publishing tools let me organize the files and explain their relationship to the case."],
    ["Access","Who can open each item?", "Public and member material coexist within a case. Stripe supports subscriptions while the application determines access to individual records."]],
  "VinoPairings":[
    ["Input","Where does a pairing begin?", "Choose a dish or start with a wine. I kept both directions when I simplified the original database-backed class project into a Next.js product."],
    ["Match","What if there’s an obvious answer?", "Try steak in the finder. The Cabernet Sauvignon result gives a direct answer without asking someone to start a conversation."],
    ["Guidance","What if the dish is unusual?", "Viv, the AI sommelier, handles open-ended questions through the OpenAI Responses API. Visitors can choose when extra guidance is useful."]],
  "i-love-you-so-much":[
    ["Compose","How personal should sharing feel?", "The envelope carries the sender’s visual choice into the recipient’s experience on this web and iOS product."],
    ["Public","Who sees a public message?", "Public notes go through moderation before publication. The community can react and report without opening a public comment thread."],
    ["Unlisted","How does a recipient open a note?", "An unlisted link keeps the note off the community wall. Anyone with the link can open it without creating an account."]]
};
