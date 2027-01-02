import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { getPageMetadata, metadataTags, pages } from "../src/data/pageMetadata.mjs";

const marker = "<!-- route-metadata -->";
const escapeHtml = (value) => value.replace(/[&<>"]/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]
);

// Supply both entrances in the initial HTML, before any JS or WebGL runs.
function homeFile(name) {
  return readFileSync(new URL("../src/immersion/" + name, import.meta.url), "utf8");
}
function renderHead(html, page) {
  if (page.canonical === getPageMetadata("/").canonical) {
    const flame = readFileSync(new URL("../src/observatory/flame-256.png", import.meta.url)).toString("base64");
    html = html.replace("initial-scale=1", "initial-scale=1,viewport-fit=cover")
      .replace("#0b0d10", "#000000")
      .replace("</head>", "<style>" + homeFile("home.css") + "</style></head>")
      .replace(/<noscript>[\s\S]*?<\/noscript>/, homeFile("home.html").replace("__FLAME__", "data:image/png;base64," + flame));
  }
  const tags = metadataTags(page).map(([tag, attributes]) =>
    `<${tag} data-route-meta ${Object.entries(attributes).map(([key, value]) =>
      `${key}="${escapeHtml(value)}"`
    ).join(" ")}>`
  );
  return html.replace(marker, [`<title>${escapeHtml(page.title)}</title>`, ...tags].join("\n    "));
}

export default function routeHtml() {
  const lifeImage = pages["/experiments/emergence-of-life"][2];
  const preview = new URL("../research/life/release/social.jpg", import.meta.url);
  return {
    name: "portfolio-route-html",
    configureServer(server) {
      server.middlewares.use(lifeImage, (_, res) => {
        res.setHeader("Content-Type", "image/jpeg");
        res.end(readFileSync(preview));
      });
    },
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const pathname = new URL(context.originalUrl || context.path, "http://localhost").pathname;
      const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
      const image = Object.hasOwn(pages, path) ? pages[path][2] : undefined;
      const src = image && (image.startsWith("/") ? image : `/src/assets/${image}`);
      return renderHead(html, getPageMetadata(path, src));
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        this.emitFile({ type: "asset", fileName: lifeImage.slice(1), source: readFileSync(preview) });
        const entry = bundle["index.html"];
        const template = String(entry.source);
        if (!template.includes(marker)) this.error("Portfolio HTML is missing the route metadata marker.");

        for (const [path, [, , image]] of Object.entries(pages)) {
          let imageUrl = image;
          if (image && !image.startsWith("/")) {
            const asset = Object.values(bundle).find((item) =>
              item.type === "asset" && item.originalFileNames?.some((file) => file.endsWith(`/${image}`))
            );
            if (!asset || !extname(asset.fileName)) this.error(`Missing social image for ${path}: ${image}`);
            imageUrl = `/${asset.fileName}`;
          }
          const html = renderHead(template, getPageMetadata(path, imageUrl));
          if (path === "/") entry.source = html;
          else this.emitFile({ type: "asset", fileName: `${path.slice(1)}.html`, source: html });
        }
        this.emitFile({ type: "asset", fileName: "404.html", source: renderHead(template, getPageMetadata("/not-found")) });
        const urls = Object.keys(pages).map((path) => `  <url><loc>${getPageMetadata(path, undefined).canonical}</loc></url>`);
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, "</urlset>", ""].join("\n"),
        });
      },
    },
  };
}
