// Which server block and location of a config answer a request: the same
// rules the server applies (Server::config_resolve, location matching),
// written small so the explorer can point at the lines.
import data from "./data.gen.json";

export type Case = { name: string; config: string; port: number; args: string; about: string; out: string };
export const CASES = data.cases as Case[];
export const CONFIGS = data.configs as Record<string, string>;

export type Block = { start: number; end: number; listen: number[]; names: string[]; locations: { path: string; line: number; end: number }[] };

/** Server blocks with their 1-based line ranges, skipping commented lines. */
export function parse(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.split("\n");
  let depth = 0, cur: Block | null = null, loc: Block["locations"][number] | null = null;
  lines.forEach((raw, i) => {
    const l = raw.replace(/#.*/, "").trim();
    const n = i + 1;
    if (!l) return;
    if (depth === 0 && /^server\s*\{/.test(l)) { cur = { start: n, end: n, listen: [], names: [], locations: [] }; blocks.push(cur); depth = 1; return; }
    if (!cur) return;
    const m = /^location\s+(\S+)\s*\{/.exec(l);
    if (depth === 1 && m) { loc = { path: m[1], line: n, end: n }; cur.locations.push(loc); depth = 2; if (l.endsWith("}")) { depth = 1; loc = null; } return; }
    if (depth === 1) {
      const listen = /^listen\s+(\S+);/.exec(l);
      if (listen && /^\d+$/.test(listen[1])) cur.listen.push(Number(listen[1]));
      const names = /^server_name\s+([^;]+);/.exec(l);
      if (names) cur.names.push(...names[1].split(/\s+/));
    }
    if (l === "}" || l.endsWith("}")) {
      depth--;
      if (depth === 1 && loc) { loc.end = n; loc = null; }
      if (depth === 0) { cur.end = n; cur = null; }
    }
  });
  for (const b of blocks) if (!b.listen.length) b.listen.push(8080); // the default port
  return blocks;
}

/** Host header from the curl arguments, if one is set. */
export function hostOf(args: string): string | undefined {
  return /-H '[Hh]ost: ([^':]+)/.exec(args)?.[1];
}

export function pathOf(args: string): string {
  return /URL(\/[^\s']*)/.exec(args)?.[1].split("?")[0] ?? "/";
}

/** The block for a port and Host (first block on the port when no name matches),
 * and its longest matching location prefix. */
export function route(c: Case): { block: Block; location?: Block["locations"][number] } | undefined {
  const onPort = parse(CONFIGS[c.config]).filter((b) => b.listen.includes(c.port));
  const host = hostOf(c.args);
  const block = (host && onPort.find((b) => b.names.includes(host))) || onPort[0];
  if (!block) return undefined;
  const path = pathOf(c.args);
  const location = block.locations.filter((l) => path.startsWith(l.path) || path + "/" === l.path)
    .sort((a, b) => b.path.length - a.path.length)[0];
  return { block, location };
}

/** Status line of a recorded response ("HTTP/1.1 404 Not Found"). */
export function statusOf(c: Case): { code: number; text: string } {
  const line = c.out.split("\n").find((l) => l.startsWith("HTTP/")) ?? "";
  const m = /^HTTP\/\S+ (\d{3}) ?(.*)$/.exec(line);
  return m ? { code: Number(m[1]), text: m[2] } : { code: 0, text: "no response" };
}
