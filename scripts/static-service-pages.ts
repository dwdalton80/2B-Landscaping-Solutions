import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { getOGTags } from "../client/src/lib/og-tags";
import { servicePages, servicePath, SITE_ORIGIN } from "../client/src/lib/service-pages";

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function staticServicePages(): Plugin {
  return {
    name: "static-service-pages",
    apply: "build",
    writeBundle({ dir }) {
      if (!dir) throw new Error("Static service pages require a build output directory.");

      // Reuse the built SPA shell so service pages load the same hashed assets.
      const index = readFileSync(resolve(dir, "index.html"), "utf8");
      const urls = [new URL("/", SITE_ORIGIN).href];
      for (const [slug, { id, title, description }] of Object.entries(servicePages)) {
        if (slug !== id) throw new Error(`Mismatched service path: ${slug} vs ${id}`);
        const pathname = servicePath(id);
        const url = new URL(pathname, SITE_ORIGIN).href;
        const folder = resolve(dir, `services/${id}`);
        const { image } = getOGTags(pathname.slice(0, -1));
        const head = [
          `<title>${escapeHtml(title)}</title>`,
          `<meta name="description" content="${escapeHtml(description)}" />`,
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:title" content="${escapeHtml(title)}" />`,
          `<meta property="og:description" content="${escapeHtml(description)}" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta property="og:image" content="${escapeHtml(image)}" />`,
          `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
          `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
          `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
        ].join("\n    ");
        const html = index
          .replace(/<title>[^<]*<\/title>/i, "")
          .replace(/^[ \t]*<meta (?:name|property)="(?:description|og:(?:title|description|url|image)|twitter:(?:title|description|image))"[^>]*>\r?\n/gm, "")
          .replace("</head>", () => `  ${head}\n  </head>`);

        mkdirSync(folder, { recursive: true });
        writeFileSync(resolve(folder, "index.html"), html);
        urls.push(url);
      }

      writeFileSync(resolve(dir, "sitemap.xml"), [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(url => `  <url><loc>${escapeHtml(url)}</loc></url>`),
        "</urlset>",
        "",
      ].join("\n"));
    },
  };
}
