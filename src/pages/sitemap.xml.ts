import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { writeUpOrder } from "../lib/projects";
import { SITE } from "../lib/site";

export const prerender = true;

export const GET: APIRoute = async () => {
  const entries = await getCollection("projects");
  const writeUps = writeUpOrder(entries.map((e) => e.id));
  const locs = [SITE.url, ...writeUps.map((slug) => `${SITE.url}/projects/${slug}`)];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locs.map((loc) => `  <url><loc>${loc}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
