import { expect, it } from "vitest";
import { getPageMetadata, metadataTags } from "./pageMetadata.mjs";

it.each([
  "architecture-of-chaos",
  "mathematics-of-nature",
  "beyond-three-dimensions",
  "geometry-of-sound",
  "emergence-of-life",
  "shape-of-light",
])("provides public exhibition metadata for %s", (slug) => {
  const path = "/experiments/" + slug;
  const page = getPageMetadata(path + "/");
  expect(page.title).toContain("Beyond the Known");
  expect(page.robots).toBe("index,follow");
  expect(page.canonical).toBe("https://www.pamelajterrell.com" + path);
  expect(page.image).toMatch(/\/(images\/beyond\/[^/]+|life-exhibition)\.jpg$/);
  const tags = metadataTags(page).map(([, attributes]) => attributes);
  expect(tags).toContainEqual({ property: "og:url", content: page.canonical });
  expect(tags).toContainEqual({ name: "twitter:image", content: page.image });
});
