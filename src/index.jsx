import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./site/Site";
import { Analytics } from "@vercel/analytics/react";
import ScrollToTop from "./components/ScrollToTop";
import "./index.css";

const root = createRoot(document.getElementById("root"));
const previews = import.meta.env.DEV || import.meta.env.MODE === "prototype";
const concept = window.location.pathname.split("/")[1];
if (previews && ["parallax","signal","duet"].includes(concept)) {
  document.querySelectorAll('link[rel="icon"]').forEach(link=>link.remove());
  const mark=document.createElement("link");
  mark.rel="icon";
  mark.href="/favicon.ico";
  document.head.appendChild(mark);
  import("./beyond/Beyond").then(({default: Beyond}) => root.render(<Beyond concept={concept} />));
} else if (previews && ["observatory","flagship","quiet","executive","form","future","signature","art"].includes(concept)) {
  document.title = "Pamela J. Terrell | The Observatory of Possibilities";
  document.querySelectorAll('link[rel="icon"]').forEach(icon => icon.remove());
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "/favicon.ico";
  document.head.appendChild(icon);
  document.querySelector('meta[name="theme-color"]').content = "#050916";
  if (concept === "art") {
    import("./sculpture/Art").then(({default: Art}) => root.render(<Art />));
  } else if (concept === "signature") {
    import("./signature/Signature").then(({default: Signature}) => root.render(<Signature />));
  } else if (["executive","form","future"].includes(concept)) {
    import("./innovation/Innovation").then(({default: Innovation}) =>
      root.render(<Innovation concept={concept} />));
  } else if (concept === "quiet") {
    import("./quiet/Quiet").then(({default: Quiet}) => root.render(<Quiet />));
  } else if (concept === "flagship") {
    import("./flagship/Flagship").then(({default: Flagship}) => root.render(<Flagship />));
  } else import("./observatory/Observatory").then(({ default: Observatory }) => root.render(<Observatory />));
} else if (previews && ["threads", "lab", "cinema"].includes(concept)) {
  document.title = "Pamela J. Terrell | " + concept;
  import("./explorations/Worlds").then(({ default: Worlds }) =>
    root.render(<Worlds concept={concept} />));
} else if (previews &&
    /^\/studio\/?$/.test(window.location.pathname)) {
  document.title = "Pamela J. Terrell | Founder & Full-Stack Product Developer";
  import("./studio/Studio").then(({ default: Studio }) => root.render(<Studio />));
} else if (document.getElementById("immersion")) {
  import("./immersion/start");
  if (import.meta.env.PROD && /^(www\.)?pamelajterrell\.com$/.test(location.hostname)) {
    root.render(<Analytics />);
  }
} else {
  root.render(
    <BrowserRouter>
      <ScrollToTop />
      <App />
    </BrowserRouter>,
  );
}
