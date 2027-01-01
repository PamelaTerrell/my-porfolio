import Missing from "./Missing";
import React, { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import PageMetadata from "../components/PageMetadata";
import { Mark, Portrait } from "../innovation/Innovation";
import Emergence from "../sculpture/Emergence";
import { projectInquiryUrl } from "../data/contact";
import "../signature/signature.css";
import "../sculpture/art.css";
import "./site.css";

const Light = lazy(() => import("../light/Light"));
const Life = lazy(() => import("../life/Life"));
const Sound = lazy(() => import("../sound/Sound"));
const Dimensions = lazy(() => import("../dimensions/Dimensions"));
const Nature = lazy(() => import("../nature/Nature"));
const Chaos = lazy(() => import("../chaos/Chaos"));
const Studio = lazy(() => import("./Studio"));
const Work = lazy(() => import("./Work"));
const Project = lazy(() => import("./Project"));
const Interactive = lazy(() => import("./Interactive"));
const links = [
  ["/projects", "My Work"],
  ["/about", "Vision & Philosophy"],
  ["/experiments", "Experiments"],
  ["/work-with-me", "Discuss Your Vision"],
  ["/collaborate", "Collaborate"],
];
const directory = [
  ["/sculpture", "Computational Sculpture"],
  ["/stabile-usa", "Stabile USA"],
  ["/web-development-augusta-ga", "Augusta Web Development"],
  ["https://github.com/PamelaTerrell", "GitHub"],
  ["https://bsky.app/profile/stabileusa.bsky.social", "Bluesky"],
  ["https://www.instagram.com/stabileusa/", "Instagram"],
  [projectInquiryUrl, "Email Pamela"],
];

function Home() {
  return (
    <>
      <section className="sigHero">
        <div id="work" className="sigPitch">
          <h1>
            Innovation,
            <br /> <em>engineered.</em>
          </h1>
          <p>
            I transform original ideas into purposeful technology through
            imagination, design and engineering.
          </p>
          <a className="sigAction" href="/projects" id="product-switchboard">
            Explore My Work <span aria-hidden="true">→</span>
          </a>
        </div>
        <figure className="signaturePiece">
          <Emergence kinetic />
          <figcaption>
            <a
              href="/sculpture"
              aria-label="Emergence No. 01, explore computational sculpture"
            >
              Emergence No. 01 <span aria-hidden="true">↗</span>
            </a>
          </figcaption>
        </figure>
      </section>
      <section className="sigFounder" id="about">
        <Portrait size="(max-width:700px) 38vw, 240px" />
        <div>
          <h2>I’m Pamela.</h2>
          <p>
            What would you like people to be able to do? I work directly with
            you to shape the idea, design the experience and build the
            technology behind it.
          </p>
          <a href="/about">Vision &amp; Philosophy →</a>
        </div>
      </section>
    </>
  );
}
// Run after lazy route content mounts, including on a cold deep link.
function Fragment() {
  const { hash } = useLocation();
  useEffect(() => {
    const id = hash.slice(1);
    if (!id || id.startsWith("genesis/")) return;
    const target =
      id === "directory" || id.startsWith("directory-") ? "more" : id;
    const section = document.getElementById(target);
    if (target === "beyond-the-known") section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: "instant" });
  }, [hash]);
  return null;
}

export default function Site() {
  const { pathname, hash } = useLocation();
  return (
    <div className="innovation signature site">
      <PageMetadata />
      <div className="sigFrame">
        <a
          className="bypass"
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main-content").focus();
          }}
        >
          Skip to content
        </a>
        <header>
          <a className="sigBrand" href="/">
            <Mark />
            <span>
              Pamela J. Terrell
              <small>Founder &amp; Full-Stack Product Developer</small>
            </span>
          </a>
          <nav aria-label="Main">
            {links.map(([url, label]) => (
              <a
                key={url}
                href={url}
                aria-current={pathname === url ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
        </header>
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<p role="status">Opening…</p>}>
            <Fragment />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/experiments/shape-of-light" element={<Light />} />
              <Route
                path="/experiments/emergence-of-life"
                element={<Life key={hash} />}
              />
              <Route
                path="/experiments/geometry-of-sound"
                element={<Sound key={hash} />}
              />
              <Route
                path="/experiments/beyond-three-dimensions"
                element={<Dimensions key={hash} />}
              />
              <Route
                path="/experiments/mathematics-of-nature"
                element={<Nature key={hash} />}
              />
              <Route
                path="/experiments/architecture-of-chaos"
                element={<Chaos />}
              />
              <Route path="/projects" element={<Work />} />
              <Route path="/projects/:slug" element={<Project />} />
              {[
                "about",
                "work-with-me",
                "collaborate",
                "stabile-usa",
                "web-development-augusta-ga",
                "experiments",
                "sculpture",
              ].map((page) => (
                <Route
                  key={page}
                  path={page}
                  element={<Studio page={page} />}
                />
              ))}
              {["observatory", "laboratory", "genesis"].map((page) => (
                <Route
                  key={page}
                  path={"experiments/" + page}
                  element={<Interactive page={page} />}
                />
              ))}
              <Route path="*" element={<Missing />} />
            </Routes>
          </Suspense>
        </main>
        <footer id="contact">
          <a href="/">© {new Date().getFullYear()} Pamela J. Terrell</a>
          <div>
            {[...links, ...directory].map(([url, label]) => (
              <a key={url} href={url}>
                {label}
              </a>
            ))}
          </div>
        </footer>
      </div>
      {import.meta.env.PROD &&
        /^(www\.)?pamelajterrell\.com$/.test(window.location.hostname) && (
          <Analytics />
        )}
    </div>
  );
}
