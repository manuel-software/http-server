// Exchange explorer: pick a recorded request, see the server's real answer
// and the config lines that decided it.
import { CASES, CONFIGS, parse, route, statusOf, pathOf, hostOf, type Case } from "./route";

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const list = $("#cases"), about = $("#about"), req = $("#req"), res = $("#res"), badge = $("#badge");
const conf = $("#conf"), where = $("#where");

const TITLES: Record<string, string> = {
  "default.conf": "default.conf: autoindex, redirects, error page",
  "test/configs/1-multiple_servers_different_ports.conf": "one server per port",
  "test/configs/2-same_port_different_names.conf": "one port, several server names",
  "test/configs/3-default_error_pages.conf": "error pages",
  "test/configs/4-body_size_limit.conf": "body size limit",
  "test/configs/6-indexes.conf": "index files",
  "test/configs/7-methods.conf": "allowed methods, DELETE",
  "test/configs/8-upload_get_back.conf": "upload and get back",
  "test/configs/9-cgi.conf": "CGI",
};

// one group per run of cases with the same config, in file order
let last = "";
for (const c of CASES) {
  if (c.config !== last) {
    const h = document.createElement("h3");
    h.textContent = TITLES[c.config] ?? c.config;
    list.append(h);
    last = c.config;
  }
  const b = document.createElement("button");
  const { code } = statusOf(c);
  b.dataset.case = c.name;
  b.innerHTML = `<span class="code c${String(code)[0]}"></span><span class="t"></span>`;
  b.querySelector(".code")!.textContent = String(code || "—");
  b.querySelector(".t")!.textContent = c.about;
  b.addEventListener("click", () => show(c.name, true));
  list.append(b);
}

function show(name: string, scroll = false) {
  const c = CASES.find((x) => x.name === name) ?? CASES[0];
  for (const b of list.querySelectorAll<HTMLButtonElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.case === c.name));
  about.textContent = c.about;
  const [cmd, ...rest] = c.out.split("\n");
  req.textContent = cmd;
  res.textContent = rest.join("\n").replace(/\n+$/, "");
  const st = statusOf(c);
  badge.textContent = st.code ? `${st.code} ${st.text}` : st.text;
  badge.className = `badge c${String(st.code)[0]}`;
  renderConfig(c);
  document.body.dataset.case = c.name;
  document.body.dataset.status = String(st.code);
  history.replaceState(null, "", `#${c.name}`);
  if (scroll && matchMedia("(max-width: 959px)").matches) $("#exchange").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderConfig(c: Case) {
  const text = CONFIGS[c.config];
  const r = route(c);
  const lines = text.replace(/\n$/, "").split("\n");
  conf.replaceChildren(...lines.map((l, i) => {
    const s = document.createElement("span");
    const n = i + 1;
    s.dataset.n = String(n);
    s.textContent = l || " ";
    if (r && n >= r.block.start && n <= r.block.end) s.classList.add("blk");
    if (r?.location && n >= r.location.line && n <= r.location.end) s.classList.add("loc");
    if (r && n === r.block.start) s.classList.add("head");
    return s;
  }));
  const host = hostOf(c.args);
  where.textContent = r
    ? `${c.config}: the server on port ${c.port}${host ? ` named ${host}` : ""} (lines ${r.block.start}–${r.block.end})` +
      (r.location ? `, location ${r.location.path} for ${pathOf(c.args)}` : `, no location matches ${pathOf(c.args)}`)
    : `${c.config}: no server on port ${c.port}`;
  document.body.dataset.block = r ? String(r.block.start) : "";
  document.body.dataset.location = r?.location?.path ?? "";
  const mark = conf.querySelector<HTMLElement>(".head");
  conf.scrollTop = mark ? Math.max(0, mark.offsetTop - 12) : 0;
}

$("[data-share]").addEventListener("click", async () => {
  const url = location.href;
  try {
    if (navigator.share) await navigator.share({ title: "HTTP server explorer", url });
    else { await navigator.clipboard.writeText(url); $("[data-share]").textContent = "Link copied"; setTimeout(() => ($("[data-share]").textContent = "Share"), 1500); }
  } catch { /* cancelled */ }
});

const fromHash = () => show(decodeURIComponent(location.hash.slice(1)) || CASES[0].name);
window.addEventListener("hashchange", fromHash);
fromHash();

// Probe for the Playwright tests.
(globalThis as unknown as { ws: unknown }).ws = {
  cases: CASES.map((c) => ({ name: c.name, status: statusOf(c).code })),
  route: (name: string) => { const c = CASES.find((x) => x.name === name)!; const r = route(c); return r && { start: r.block.start, names: r.block.names, location: r.location?.path }; },
  blocks: (config: string) => parse(CONFIGS[config]).map((b) => ({ start: b.start, end: b.end, listen: b.listen, names: b.names })),
};
document.body.dataset.ready = "true";
