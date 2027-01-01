const origin = "https://www.pamelajterrell.com";
const portrait = "/pamela-hero-portrait2.jpg";

export const stabileBrandArtwork = {
  src: "/images/stabile-usa-brand.png",
  alt: "Gold Stabile USA emblem and wordmark over a landscape that transitions from mountains at sunset to a futuristic city",
  width: 1672,
  height: 941,
};

export const nightListenerArtwork = {
  src: "/images/night-listener-brand.png",
  alt: "Night Listener audio storytelling wordmark above a moonlit reading nook with headphones, books, and a glowing lantern",
  width: 1672,
  height: 941,
};

export const pages = {
  "/": ["Innovation, engineered. Founder & Full-Stack Product Developer", "Pamela J. Terrell transforms original ideas into purposeful technology through imagination, design and engineering. Explore her products and computational sculpture."],
  "/work-with-me": ["Discuss Your Vision", "Commission a website, membership platform, mobile experience or full-stack application with Pamela J. Terrell, from product definition through launch and refinement."],
  "/about": ["Vision & Philosophy", "Explore how Pamela J. Terrell uses imagination, mathematics, design and engineering to turn open questions into purposeful digital products."],
  "/collaborate": ["Collaborate", "Share an original idea, a research question or a creative experiment with Pamela J. Terrell."],
  "/experiments": ["Experiments · Beyond the Known", "Explore six interactive works of mathematical art from chaos to gravitational lensing, then visit the Observatory, Signal Path and Genesis Engine.", "/life-exhibition.jpg", "The Emergence of Life, one of five works in Beyond the Known"],
  "/experiments/architecture-of-chaos": [
    "The Architecture of Chaos · Beyond the Known",
    "Trace two paths that start almost together. Explore how tiny differences in starting conditions shape mathematical drawings of chaotic motion.",
    "/images/beyond/architecture-of-chaos.jpg", "The Architecture of Chaos with a drawing of the Lorenz attractor",
  ],
  "/experiments/mathematics-of-nature": [
    "The Mathematics of Nature · Beyond the Known",
    "Watch spots and stripes form in a reaction–diffusion simulation. Change the conditions and see how a mathematical model creates patterns reminiscent of nature.",
    "/images/beyond/mathematics-of-nature.jpg", "The Mathematics of Nature with a simulated reaction–diffusion pattern",
  ],
  "/experiments/beyond-three-dimensions": [
    "Beyond Three Dimensions · Beyond the Known",
    "Turn a four-dimensional shape and watch its projected shadow change. Explore the geometry of higher dimensions through interactive mathematical art.",
    "/images/beyond/beyond-three-dimensions.jpg", "Beyond Three Dimensions with a projected geometric figure",
  ],
  "/experiments/geometry-of-sound": [
    "The Geometry of Sound · Beyond the Known",
    "Draw with waves and listen by choice. Explore how frequency and phase shape computer-generated sound and visual patterns.",
    "/images/beyond/geometry-of-sound.jpg", "The Geometry of Sound with an image drawn by waves",
  ],
  "/experiments/emergence-of-life": [
    "The Emergence of Life · Beyond the Known",
    "Watch simulated flocks and cells, compare paired experiments and inspect the code and data behind six computational studies of emergent patterns.",
    "/life-exhibition.jpg", "The Emergence of Life with aqua and gold particles tracing a projected torus",
  ],
  "/experiments/observatory": ["The Observatory", "Discover connections between thirteen projects in an interactive atlas or browse a text index."],
  "/experiments/shape-of-light": [
    "The Shape of Light · Beyond the Known",
    "Explore gravitational lensing. Align a galaxy into an Einstein ring, infer a hidden mass and discover how different lenses can produce the same arcs.",
    "/images/beyond/shape-of-light.jpg", "The Shape of Light with two blue arcs from one simulated spiral galaxy",
  ],
  "/experiments/laboratory": ["The Laboratory", "Follow five product decisions through Signal Path, an interactive engineering walkthrough."],
  "/experiments/genesis": ["Genesis Engine", "Pair two creations and save a reproducible Discovery Record with original harmonic artwork."],
  "/sculpture": ["Computational Sculpture", "Explore Emergence, Convergence, Continuum and Possibility, four digital sculptures drawn with mathematics and code."],
  "/projects/vinopairings": ["VinoPairings","Find a wine by dish or explore a more specific pairing question with Viv, the AI sommelier in this Next.js guide."],
  "/projects/get-va-buddy": ["Get VA Buddy","A simple route to printable VA forms for veterans and their families."],
  "/projects/big-pace-barbershop-beauty-salon-2": ["Big Pace Barbershop & Beauty Salon 2","A local business website connecting visitors with the storefront, directions and appointment inquiries."],
  "/projects/cosmic-zodiac-astrology": ["Cosmic Zodiac Astrology","Explore a date-driven interface for navigating astrological symbolism."],
  "/projects/psychological-manipulation": ["Psychological Manipulation","A topic directory for readers exploring influence and behavioral patterns."],
  "/projects/redlipsticks-com": ["RedLipsticks.com","An editorial website exploring red lipstick, personal style and confidence."],
  "/web-development-augusta-ga": ["Web Development for Augusta Businesses", "Independent web design and development for Augusta-area businesses and organizations. Explore responsive websites, modern redesigns, and custom React applications."],
  "/projects": ["My Work", "Explore Crime Recordings and twelve more creations by Pamela J. Terrell, from membership platforms to interactive learning and mobile apps."],
  "/stabile-usa": ["About Stabile USA", "Learn about Stabile USA, Pamela J. Terrell’s independent digital media brand for creative products, storytelling, and useful digital tools.", stabileBrandArtwork.src, stabileBrandArtwork.alt],
  "/projects/crime-recordings": ["Crime Recordings Case Study", "Inside Crime Recordings, the public-records archive Pamela J. Terrell designs and operates with structured publishing, media storage and member access.", "crime-recordings-preview.jpg"],
  "/projects/night-listener": ["Night Listener Case Study", "How Pamela J. Terrell created an audio storytelling platform with a listening experience, memberships, and story submissions.", nightListenerArtwork.src, nightListenerArtwork.alt],
  "/projects/wyrmfern-hall": ["Wyrmfern Hall Case Study", "How Pamela J. Terrell turned a vision presented to her into Wyrmfern Hall, an educational preview with four age-based schools and an interactive Lantern Vault.", "/Wyrmfern%20Hall%20Fantasy%20Academy%20Crest.png", "Wyrmfern Hall Fantasy Academy crest"],
  "/projects/medicare-before-you-switch": ["Medicare Before You Switch Case Study", "How Pamela J. Terrell combined consumer education with a Medicare website verification tool and clear explanations of its checks.", "medicare-before-you-switch.jpg"],
  "/projects/super-cleaning-lady": ["Super Cleaning Lady Case Study", "How Pamela J. Terrell developed a character-led site that presents everyday cleaning and home projects as approachable missions.", "supercleaninglady.jpg"],
  "/projects/i-love-you-so-much": ["I Love You So Much Case Study", "How Pamela J. Terrell built a moderated community Love Wall and private love-note sharing for the web and Apple App Store.", "i-love-you-so-much-preview.jpg"],
  "/projects/pinkerton-williams": ["Pinkerton Williams DAV Chapter 18 Case Study", "How Pamela J. Terrell built and has maintained a volunteer website for Pinkerton Williams DAV Chapter 18 since 2016.", "PW.jpg"],
};

export function getPageMetadata(pathname, imageUrl, routes = pages) {
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const page = Object.hasOwn(routes, path) ? routes[path] : undefined;
  const [label, description, socialImage, socialImageAlt] = page ?? ["Page Not Found", "Find current services and selected work from Pamela J. Terrell."];
  const image = imageUrl || (socialImage?.startsWith("/") ? socialImage : undefined);
  return {
    title: `${label} | Pamela J. Terrell`,
    description,
    canonical: page ? origin + path : null,
    image: new URL(image || portrait, origin).href,
    imageAlt: image ? socialImageAlt ?? label.replace(/ Case Study$/, "") + " project screenshot" : "Pamela J. Terrell, founder and full-stack product developer",
    robots: page ? "index,follow" : "noindex,follow",
  };
}

export function metadataTags({ title, description, canonical, image, imageAlt, robots }) {
  return [
    ["meta", { name: "description", content: description }],
    ["meta", { name: "robots", content: robots }],
    ...(canonical ? [["link", { rel: "canonical", href: canonical }]] : []),
    ["meta", { property: "og:title", content: title }],
    ["meta", { property: "og:description", content: description }],
    ...(canonical ? [["meta", { property: "og:url", content: canonical }]] : []),
    ["meta", { property: "og:image", content: image }],
    ["meta", { property: "og:image:alt", content: imageAlt }],
    ["meta", { name: "twitter:title", content: title }],
    ["meta", { name: "twitter:description", content: description }],
    ["meta", { name: "twitter:image", content: image }],
    ["meta", { name: "twitter:image:alt", content: imageAlt }],
  ];
}
