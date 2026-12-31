import React, { useState } from "react";
import { Portrait } from "../innovation/Innovation";
import { Study, works as sculptures } from "../sculpture/Studies";
import { formatInquiry } from "./inquiry";
import { contactEmail } from "../data/contact";
import { externalSites, portfolioProjects } from "../data/projects";
import { stabileBrandArtwork } from "../data/pageMetadata.mjs";

const OpenLesson =
  import.meta.env.DEV || import.meta.env.MODE === "prototype"
    ? React.lazy(() => import("../learning/OpenLesson"))
    : null;
function Row({ title, children, id, headingId }) {
  return (
    <section id={id} className="sigDetail">
      <h2 id={headingId} tabIndex={headingId ? -1 : undefined}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
function Art({ index }) {
  return (
    <figure>
      <Study index={index} />
      <figcaption>
        <a href={"/sculpture#" + sculptures[index][0].toLowerCase()}>
          {sculptures[index][0]} No. 0{index + 1} ↗
        </a>
      </figcaption>
    </figure>
  );
}
function Gallery() {
  const [i, set] = useState(() =>
    Math.max(
      0,
      sculptures.findIndex(
        ([name]) => "#" + name.toLowerCase() === location.hash,
      ),
    ),
  );
  const [name, intent, math] = sculptures[i];
  return (
    <section className="exhibit">
      <h1>Computational Sculpture</h1>
      <div className="essay">
        <Study index={i} />
        <div>
          <div aria-live="polite">
            <h2>
              {name} <em>No. 0{i + 1}</em>
            </h2>
            <p>{intent}</p>
            <p>{math}</p>
            <p>
              {
                [
                  "I vary the spacing of the lines to give the fold its depth. The brightest edge is where the most curves meet.",
                  "Follow a single ellipse through the crossing. The shared form belongs equally to both families.",
                  "The parametric trefoil revisits familiar ground at a new depth, much as a product changes with every revision.",
                  "The harmonic saddle starts with a simple ring. Each wave carries the surface a little farther beyond it.",
                ][i]
              }
            </p>
          </div>
          <div className="plates" role="group" aria-label="Choose a sculpture">
            {sculptures.map(([label], j) => (
              <button
                aria-pressed={j === i}
                key={label}
                onClick={() => {
                  set(j);
                  history.replaceState(null, "", "#" + label.toLowerCase());
                }}
              >
                0{j + 1}　{label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {(import.meta.env.DEV || import.meta.env.MODE === "prototype") && (
        <OpenLesson key={i} index={i} />
      )}
    </section>
  );
}

function DraftActions({ draft }) {
  const [state, setState] = useState("ready");
  async function copy() {
    setState("copying");
    try {
      await navigator.clipboard.writeText(draft.text);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <div className="sigLinks draftActions">
        <a href={draft.href}>Open draft in email app ↗</a>
        <button type="button" disabled={state === "copying"} onClick={copy}>
          Copy complete inquiry
        </button>
      </div>
      <div role="status" className="copyNotice">
        {state === "copied" &&
          "Inquiry copied to your clipboard. Paste it into your email service, then review and send."}
        {state === "manual" &&
          "Automatic copying is unavailable. Select and copy the text below."}
      </div>
      {state === "manual" && (
        <label>
          Complete inquiry
          <textarea
            readOnly
            rows={8}
            value={draft.text}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
    </>
  );
}

function Inquiry({ peer = false }) {
  const [draft, setDraft] = useState("");
  const fields = peer
    ? [
        "Introduce yourself and your interests",
        "What idea would you like to explore?",
        "What could you contribute?",
      ]
    : [
        "Your name or organization",
        "What do you want to create or improve?",
        "Goals, challenges and desired outcomes",
        "Website or timing, if known",
      ];
  const subject = peer
    ? "Creative collaboration"
    : "Product development inquiry";
  function prepare(e) {
    e.preventDefault();
    setDraft(formatInquiry(subject, new FormData(e.currentTarget)));
  }
  return (
    <Row
      id="inquiry"
      title={peer ? "Share an idea." : "Let’s discuss your vision."}
    >
      <p>
        Prepare your inquiry, then open it in your email app or copy it for
        webmail. You choose when to send it. Leave out confidential details.
      </p>
      <form method="post" onSubmit={prepare} onInput={() => setDraft("")}>
        {fields.map((label, i) => (
          <label key={label}>
            {label}
            {i > 1 ? " (optional)" : ""}
            <textarea
              rows={i === 1 ? 4 : 2}
              maxLength={i === 1 ? 450 : 180}
              name={label}
              required={i < 2}
              onInput={(e) =>
                e.target.setCustomValidity(
                  e.target.required && !e.target.value.trim()
                    ? "Please enter a few words."
                    : "",
                )
              }
            />
          </label>
        ))}
        <button className="sigAction">Prepare email →</button>
        <div role="status" className="srOnly">
          {draft &&
            "Draft ready. Open it in your email app or copy the inquiry."}
        </div>
        {draft && <DraftActions draft={draft} />}
      </form>
      <p>
        Prefer to write directly?{" "}
        <a
          href={
            "mailto:" + contactEmail + "?subject=" + encodeURIComponent(subject)
          }
        >
          {contactEmail}
        </a>
      </p>
    </Row>
  );
}
function Commission() {
  return (
    <>
      <section className="essay">
        <div>
          <small>Discuss Your Vision</small>
          <h1>
            Your vision. <em>Engineered into reality.</em>
          </h1>
        </div>
        <div>
          <p>
            What could your customers, members or readers do if your idea
            existed today? Bring a sketch, a detailed brief or a problem you
            want to solve. Together we’ll define what to build first.
          </p>
          <a className="sigAction" href="#inquiry">
            Begin a conversation ↓
          </a>
        </div>
      </section>
      <Row title="From idea to prototype">
        <p>
          We start with the person you want to reach. What are they trying to
          do? I map the simplest useful version of that experience, sketch the
          visual identity and prototype the moments where a choice matters.
        </p>
        <p>
          A prototype lets us test an unconventional idea early. For example,
          could children navigate a school by exploring an illustrated hall?
        </p>
        <a href="/projects/wyrmfern-hall">Step inside Wyrmfern Hall →</a>
      </Row>
      <Row title="Design and engineering">
        <p>
          I design responsive websites and build full-stack applications, from
          the first screen to the tools you use to run them. A membership
          platform needs account access, billing and publishing to work
          together. A mobile app might depend on getting a single gesture right.
        </p>
        <div className="sigLinks">
          <a href="/projects/crime-recordings">Membership and media →</a>
          <a href="/projects/i-love-you-so-much">Web and iOS →</a>
        </div>
      </Row>
      <Row title="Launch and evolution">
        <p>
          I test navigation, accessibility and key tasks across screen sizes
          before launch. For existing products, I can revisit a difficult
          workflow, integrate a service or develop a custom interaction as the
          audience grows.
        </p>
        <a href="/projects/vinopairings">
          Explore two ways to find a pairing →
        </a>
      </Row>
      <Inquiry />
    </>
  );
}
function Philosophy() {
  return (
    <>
      <section className="essay bio">
        <div>
          <small>Vision &amp; Philosophy</small>
          <h1>
            The future is not something we wait for.{" "}
            <em>It is something we create.</em>
          </h1>
          <p>
            I believe the most meaningful innovations begin with the willingness
            to imagine beyond what already exists.
          </p>
          <p>
            Through imagination, mathematical thinking, thoughtful design and
            engineering, we can transform unexplored possibilities into
            purposeful technology.
          </p>
          <a href="/stabile-usa">Stabile USA, my independent studio →</a>
        </div>
        <Portrait size="(max-width:700px) 80vw, 440px" />
      </section>
      <Row title="Question the familiar">
        <p>
          What if a child could find a lesson by discovering a hidden passage?
          In Wyrmfern Hall, the entrance to a reasoning challenge is part of the
          puzzle. Even the way a child moves through the school can invite
          curiosity.
        </p>
        <p>
          That’s where I like to start a product conversation. Which part of the
          experience do we take for granted? What could someone discover if we
          changed it?
        </p>
        <a href="/projects/wyrmfern-hall">Explore the Lantern Vault →</a>
      </Row>
      <section className="essay">
        <Art index={2} />
        <div>
          <h2>Change one variable</h2>
          <p>
            In Continuum, I vary the radius and phase of a curve. Follow one
            line and you see a knot. Step back and the lines become a ribbon.
          </p>
          <p>
            I bring that same curiosity to engineering. A designer might see a
            shape, a scientist might ask what governs it, and a developer can
            make the rule something we can test. I want to see what we can
            create when those perspectives meet.
          </p>
          <a href="/collaborate">Collaborate →</a>
        </div>
      </section>
    </>
  );
}
function Experiments() {
  return (
    <>
      <section className="essay">
        <div>
          <small>Experiments</small>
          <h1>
            What else <em>is possible?</em>
          </h1>
          <p>
            What could a listening library borrow from a puzzle? Try a different
            way to navigate, change a design decision or turn two ideas into a
            drawing.
          </p>
        </div>
        <Art index={3} />
      </section>
      <Row title="Beyond the Known" headingId="beyond-the-known">
        <p>
          How can a few simple rules draw something that feels alive? Start
          with a work of art, then change one thing and see what happens.
        </p>
        <nav className="knownWorks" aria-label="Beyond the Known">
          <a href="/experiments/architecture-of-chaos">001 · The Architecture of Chaos <small>Follow two paths that begin almost together.</small></a>
          <a href="/experiments/mathematics-of-nature">002 · The Mathematics of Nature <small>Watch spots and stripes grow from two spreading colors.</small></a>
          <a href="/experiments/beyond-three-dimensions">003 · Beyond Three Dimensions <small>Turn a shape and see its shadow change.</small></a>
          <a href="/experiments/geometry-of-sound">004 · The Geometry of Sound <small>Draw with waves. Listen when you choose.</small></a>
          <a href="/experiments/emergence-of-life">005 · The Emergence of Life <small>Explore six works, from a flock in flight to a world short of food.</small></a>
        </nav>
      </Row>
      {[
        [
          "The Observatory",
          "Choose a lens in the Interactive Atlas. Look for a connection between projects that serve different audiences. You can also browse the text index.",
          "observatory",
          "Explore the atlas",
        ],
        [
          "The Laboratory",
          "Follow Signal Path through five product decisions. Switch branches to see how a different choice changes the experience.",
          "laboratory",
          "Trace a decision",
        ],
        [
          "Genesis Engine",
          "Pair two projects to uncover a question for a new experiment. Adjust the phase to reshape the harmonic drawing. Save your Discovery Record as SVG or PNG. Copy the page address to recreate the same combination.",
          "genesis",
          "Make a record",
        ],
        [
          "Computational Sculpture",
          "Four studies in how a line becomes a surface. Explore each work alongside its mathematical construction.",
          "",
          "Enter the collection",
        ],
      ].map(([title, text, path, action]) => (
        <Row title={title} key={title}>
          <p>{text}</p>
          <a href={path ? "/experiments/" + path : "/sculpture"}>{action} →</a>
        </Row>
      ))}
    </>
  );
}
export default function Studio({ page }) {
  switch (page) {
    case "about":
      return <Philosophy />;
    case "experiments":
      return <Experiments />;
    case "sculpture":
      return <Gallery />;
    case "work-with-me":
      return <Commission />;
    case "collaborate":
      return (
        <>
          <section className="essay">
            <div>
              <small>Collaborate</small>
              <h1>
                Imagine what we could <em>create together.</em>
              </h1>
              <p>
                I’d love to hear from developers, designers, researchers,
                entrepreneurs and independent creative thinkers. What tool do
                you wish existed in your field?
              </p>
              <a href="#inquiry">Start a conversation ↓</a>
            </div>
            <Art index={1} />
          </section>
          <Row title="A shared experiment">
            <p>
              Bring a research question, a surprising use for an emerging
              technology or a sketch of an experience you can’t yet build. Let’s
              compare what we each see and choose one small experiment to try.
            </p>
            <p>Have a product you’d like to commission?</p>
            <a href="/work-with-me">Discuss Your Vision →</a>
          </Row>
          <Inquiry peer />
        </>
      );
    case "stabile-usa":
      return (
        <>
          <section className="essay">
            <div>
              <h1>Stabile USA</h1>
              <p>Stories that inspire. Solutions that endure.</p>
              <p>
                As founder of Stabile USA, I explore how technology can give
                people new ways to tell stories, find information and connect.
              </p>
              <a href={externalSites.stabileUSA}>Visit Stabile USA ↗</a>
            </div>
            <img {...stabileBrandArtwork} />
          </section>
          <Row title="Independent ventures" id="ventures">
            {portfolioProjects
              .filter(
                (p) => p.parent === "Stabile USA" || p.name === "VinoPairings",
              )
              .map((p) => (
                <div key={p.name}>
                  <a href={p.caseStudyPath || "/projects/vinopairings"}>
                    {p.name} →
                  </a>
                </div>
              ))}
          </Row>
        </>
      );
    default:
      return (
        <>
          <section className="essay">
            <h1>
              Web development <em>in Augusta, Georgia.</em>
            </h1>
            <div>
              <p>
                I work with small businesses, founders and organizations in the
                Augusta area and remotely. I can design a responsive website,
                rebuild an existing one or develop a custom React application.
              </p>
              <a className="sigAction" href="/work-with-me">
                Discuss Your Vision →
              </a>
            </div>
          </section>
          <Row title="Start with a local need">
            <p>
              Can a customer find your storefront, call or get directions on a
              phone? Can a chapter member find current information? I start with
              those tasks and plan how to keep them working as your business
              changes.
            </p>
            <div className="sigLinks">
              <a href="/projects/big-pace-barbershop-beauty-salon-2">
                Big Pace →
              </a>
              <a href="/projects/pinkerton-williams">Volunteer work →</a>
            </div>
          </Row>
        </>
      );
  }
}
