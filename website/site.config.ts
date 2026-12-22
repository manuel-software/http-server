// Per-repo settings. Everything else in website/ is the shared docs template
// (templates/docs-fumadocs in the pipeline repo); keep repo-specific values here.
export const site = {
  name: "http server",
  repo: "mlrcbsousa/http-server",
  branch: "master",
  // label shown as ~/<path> in the header, lowercase like the design system
  path: "http-server",
  description: "A non-blocking HTTP/1.1 server in C++98 on one epoll or kqueue loop: nginx-style config, virtual hosts, autoindex, redirects, uploads, DELETE and PHP CGI, with recorded exchanges replayed in CI and an explorer of them in the browser.",
  // GitHub Pages project path; overridden by DOCS_BASE_PATH (empty for a custom domain)
  basePath: process.env.DOCS_BASE_PATH ?? "/http-server",
  // the explorer lives at <basePath>/demo/ (web/dist copied in by scripts/sync.mjs)
  demo: true,
  portfolio: "https://manuel.software/projects/http-server",
  // public URL of the site (for absolute link-preview URLs); no trailing slash
  url: process.env.SITE_URL ?? "https://mlrcbsousa.github.io/http-server",
  // 1200×630 link-preview card, rendered by web/scripts/og.mjs into docs/assets/
  ogImage: "assets/og.jpg",
  ogAlt: "An HTTP server in C++98: a recorded request, the response and the config block that answered",
};
