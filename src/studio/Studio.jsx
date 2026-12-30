import React, { useState } from "react";
import { portfolioProjects } from "../data/projects";
import { contactEmail } from "../data/contact";
import portrait from "../assets/pamela-hero-portrait2.jpg";
import ExternalLink from "../components/ExternalLink";
import "./studio.css";

const screens = import.meta.glob("./screens/*.jpg", { eager: true, import: "default" });
const stories = [
  ["wyrmfern-hall", "Interactive learning", "How do you turn a school into a place to explore?", "I took a vision for a fantasy academy and designed four schools with distinct identities. In the live preview, a hidden passage leads to the Lantern Vault, where exploration becomes a reasoning challenge."],
  ["crime-recordings", "Membership platforms", "How do you make an archive navigable?", "I organized recordings, documents and context around one case record. Supabase stores the relationships, R2 holds media and Stripe supports memberships. A publishing workflow lets me keep adding cases."],
  ["i-love-you-so-much", "Mobile & web", "Who gets to see a love note?", "I designed two paths for a message. Public notes go through moderation. Unlisted links let anyone with the link open a note without an account. I took the experience through iOS packaging and App Store review."],
  ["VinoPairings", "AI & discovery", "When does a wine finder need a conversation?", "A familiar dish like steak gets a direct pairing. For a more specific question, visitors can ask Viv, the AI sommelier. I simplified my first full-stack app into a Next.js product and added conversational guidance."],
  ["night-listener", "Audio publishing", "How can a listener try a story before joining?", "I write and narrate the stories, then publish them in a library with free listening and member access. The quiet interface leaves room for the voice."],
  ["medicare-before-you-switch", "Consumer education", "What can a website check actually tell you?", "I separated signs of how a domain presents itself from a technical threat check. A clean result alone cannot establish that an offer is trustworthy."],
  ["super-cleaning-lady", "Story & interaction", "How can a comic help someone start cleaning?", "I built household missions around recurring illustrated characters. Each story gives the reader a manageable task to try."],
  ["pinkerton-williams", "Community service", "What makes a community site worth maintaining?", "I’ve volunteered on this chapter website since 2016. Modernizing it meant keeping event details, contacts and chapter resources easy for returning visitors to find."],
  ["Get VA Buddy", "Public resources", "How do you start a paper application online?", "A category index guides veterans and families to the relevant official source for a printable form."],
  ["Big Pace Barbershop & Beauty Salon 2", "Local business", "What does a first-time visitor need?", "The storefront, call link and directions help visitors recognize the shop and plan a visit from their phone."],
  ["RedLipsticks.com", "Consumer guides", "Where does a shade search start?", "Color-led editorial guides connect undertones with practical lipstick choices."],
  ["Psychological Manipulation", "Editorial design", "How do readers find the right language?", "A topic index gives readers a place to start exploring difficult relationship patterns."],
  ["Cosmic Zodiac Astrology", "Personal discovery", "How can a date become a starting point?", "A date-based entry leads visitors into an illustrated collection of zodiac stories."],
].map(([id, field, question, answer]) => {
  const project = portfolioProjects.find(p => (p.slug || p.name) === id);
  const href = project.liveUrl || project.url;
  const file = href.replace("https://", "").replaceAll("/", "_");
  return { ...project, field, question, answer, href, screen: screens["./screens/" + file + ".jpg"] };
});

// A second path through the work follows a shared product decision.
const connections = {
  "wyrmfern-hall": ["super-cleaning-lady", "Story as motivation"],
  "crime-recordings": ["night-listener", "Member access for audio"],
  "night-listener": ["i-love-you-so-much", "Sharing personal stories"],
  "i-love-you-so-much": ["crime-recordings", "Public and restricted content"],
  "VinoPairings": ["RedLipsticks.com", "Guided choices"],
  "RedLipsticks.com": ["Cosmic Zodiac Astrology", "Personalized discovery"],
  "Cosmic Zodiac Astrology": ["wyrmfern-hall", "Illustrated worlds"],
  "super-cleaning-lady": ["VinoPairings", "Help with daily decisions"],
  "medicare-before-you-switch": ["Get VA Buddy", "Navigating public resources"],
  "Get VA Buddy": ["pinkerton-williams", "Serving veterans"],
  "pinkerton-williams": ["Big Pace Barbershop & Beauty Salon 2", "Finding local services"],
  "Big Pace Barbershop & Beauty Salon 2": ["Get VA Buddy", "Getting to the next step"],
  "Psychological Manipulation": ["medicare-before-you-switch", "Consumer awareness"],
};

function Explorer({index, setIndex}) {
  const [inside, setInside] = useState(false);
  const entry = stories[index];
  const [target, bridge] = connections[entry.slug || entry.name];
  const next = stories.findIndex(p => (p.slug || p.name) === target);
  function choose(i) {
    setIndex((i + stories.length) % stories.length);
  }
  return <section className="gallery" id="work" aria-label="Product explorer">
    <div className="wrap">
      <div className="bar">
        <h2>Product explorer</h2>
        <div className="arrows">
          <button aria-label="Previous product" onClick={() => choose(index - 1)}>←</button>
          <button aria-label="Next product" onClick={() => choose(index + 1)}>→</button>
        </div>
      </div>
      <div className="picker" onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          choose(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}>
        <span>{String(index + 1).padStart(2, "0")} / {stories.length}</span>
        <select aria-label="Choose a product" value={index} onChange={e => choose(Number(e.target.value))}>
          {stories.map((p,i) => <option key={p.name} value={i}>{p.name}</option>)}
        </select>
      </div>
      <div className="spread">
        <div className="screen">
          <div className="browser"><span aria-hidden="true">● ● ●</span>{new URL(entry.href).hostname}</div>
          <a href={entry.href} aria-label={"Visit " + entry.name}>
            <img key={entry.screen} src={entry.screen} alt={entry.name + " website preview"} width="1180" height="900" />
          </a>
        </div>
        <div>
          <div className="modes">{["The idea","How it works"].map((label,i) =>
            <button key={label} aria-pressed={inside === Boolean(i)} onClick={() => setInside(Boolean(i))}>{label}</button>)}</div>
          <div aria-live="polite" aria-atomic="true">
            <small>{entry.field} · {entry.name}</small>
            <h3>{entry.question}</h3>
            <p>{inside ? entry.answer : entry.thesis || entry.description}</p>
          </div>
          <div className="links">
            {entry.caseStudyPath && <a href={entry.caseStudyPath}>Case study →</a>}
            <ExternalLink href={entry.href}>Visit product</ExternalLink>
            {entry.appStoreUrl && <ExternalLink href={entry.appStoreUrl}>App Store</ExternalLink>}
          </div>
        </div>
      </div>
      <button className="bridge" onClick={() => {
        choose(next);
        document.querySelector("#work select").focus({preventScroll:true});
        document.getElementById("work").scrollIntoView();
      }}>
        <span>Follow the connection · {bridge}</span>
        <strong>{stories[next].name} →</strong>
      </button>
    </div>
  </section>;
}

function Invitation({peer = false}) {
  const [message,setMessage] = useState("");
  const subject = peer ? "Collaboration idea" : "Project inquiry";
  const prompt = peer ? "What I’m exploring and where we could work together" : "Who it’s for and what I’d like them to be able to do";
  const draft = "mailto:" + contactEmail + "?subject=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent("Hi Pamela,\n\n" + prompt + "\n\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setMessage("Address copied");
    } catch {
      setMessage("Select the address below to copy it.");
    }
  }
  return <article id={peer ? "build" : "hire"} tabIndex={-1}>
    <small>{peer ? "Collaboration" : "Client projects"}</small>
    <h3>{peer ? "Build with me" : "Hire me"}</h3>
    <p>{peer ? "Developers, designers and founders — what would you love to test with someone else? I’m interested in ideas we could shape together, from a playful learning experience to a new venture." : "Bring a rough idea, a site that needs attention or a product ready for its next release. I can help define the first version, design the experience and build the systems behind it."}</p>
    <p>{peer ? "Share a question, what you’d bring and where you want another perspective. This is an exploratory conversation. Terms would be discussed together." : "Tell me who it’s for and what they need to do. A few sentences are enough to start. No technical brief or budget required."}</p>
    <div className="links"><a className="action" href={draft}>{peer ? "Explore an idea" : "Discuss a project"} ↗</a>
      <button onClick={copy}>Copy email</button></div>
    <span role="status">{message}</span>
    <div className="email">Opens your email app · {contactEmail}</div>
  </article>;
}

export default function Studio() {
  const [index, setIndex] = useState(1);
  return <div className="studio">
    <a className="skip" href="#intro">Skip to introduction</a>
    <header className="wrap bar">
      <a className="brand" href="#intro"><span aria-hidden="true">✳</span> Pamela J. Terrell</a>
      <nav><a href="#work">Work</a><a href="#about">About</a><a href="#hire">Hire me</a><a href="#build">Build with me</a></nav>
    </header>
    <main id="intro">
      <div className="hero wrap">
        <div>
          <small>Founder &amp; Full-Stack Product Developer</small>
          <h1>From idea<br/>to <em>launch.</em></h1>
          <p>I’m Pamela. I design, build and run digital products, from a public records archive to an iOS app for sending love notes.</p>
          <div className="links"><a className="action" href="#hire">Hire me ↘</a><a className="action" href="#build">Build with me ↘</a></div>
        </div>
        <figure>
          <a href="#work" onClick={() => setIndex(0)}><img src={stories[0].screen} width="1180" height="900" alt="Explore Wyrmfern Hall, an illustrated fantasy academy"/></a>
          <figcaption><span>Wyrmfern Hall <i> / </i> Interactive learning</span><a href="/projects/wyrmfern-hall">View study ↗</a></figcaption>
        </figure>
      </div>
      <Explorer index={index} setIndex={setIndex}/>
      <section id="about" className="wrap story">
        <img src={portrait} loading="lazy" alt="Pamela J. Terrell"/>
        <div><small>About Pamela · Augusta, Georgia</small>
          <h2>What happens <em>after launch?</em></h2>
          <p>In 2016, a college assignment became a volunteer commitment to a veterans’ chapter. In 2024, I kept working on my Per Scholas final project. Today, VinoPairings can suggest a wine for dinner and offer more guidance through Viv.</p>
          <p>That’s how I like to work. Start with one useful task, ship it, then keep asking where people need help. I founded Stabile USA as a home for my independent digital products and stories.</p>
          <div className="links"><a href="/stabile-usa">About Stabile USA →</a><ExternalLink href="https://github.com/PamelaTerrell">GitHub</ExternalLink></div>
        </div>
      </section>
      <section className="wrap invites" aria-label="Work together"><Invitation/><Invitation peer/></section>
    </main>
    <footer className="wrap bar"><a href="#intro">Pamela J. Terrell ↑</a><a href="/projects">Full portfolio →</a></footer>
  </div>;
}
