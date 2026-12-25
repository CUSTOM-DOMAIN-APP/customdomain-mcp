#!/usr/bin/env node
/**
 * check-live-tools.mjs: compares this repository's listings with the live hosted CustomDomain™ MCP server.
 * It reads the tool names in TOOLS.md's first table (the hosted list) and in server.json, and the live manifest at
 * https://mcp.customdomain.ai/.well-known/agent/mcp.json, and fails when the names differ. A version difference is
 * reported, and fails only with --strict-version (the repo can be ahead of the server until a release ships).
 * Needs Node 18 or later and nothing else. MCP_MANIFEST_URL overrides the manifest address.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.MCP_MANIFEST_URL || "https://mcp.customdomain.ai/.well-known/agent/mcp.json";
const strictVersion = process.argv.includes("--strict-version");

/** The tool names of the first table in TOOLS.md: the tools the hosted server lists. */
export function hostedToolsFromMarkdown(md) {
  const firstTable = md.split(/^## /m)[0];
  return [...firstTable.matchAll(/^\| \[`([a-z0-9-]+)`\]/gm)].map((m) => m[1]);
}

/** What is in a and not in b. */
const minus = (a, b) => a.filter((x) => !b.includes(x));

async function main() {
  const md = readFileSync(join(root, "TOOLS.md"), "utf8");
  const manifest = JSON.parse(readFileSync(join(root, "server.json"), "utf8"));
  const docTools = hostedToolsFromMarkdown(md);
  const jsonTools = manifest._meta["io.modelcontextprotocol.registry/publisher-provided"].tools.map((t) => t.name);

  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`check-live-tools: ${url} answered ${res.status}`);
  const live = await res.json();
  const liveTools = (live.tools || []).map((t) => t.name);

  const problems = [];
  for (const [name, list] of [["TOOLS.md", docTools], ["server.json", jsonTools]]) {
    const missing = minus(liveTools, list);
    const extra = minus(list, liveTools);
    if (missing.length) problems.push(`${name} lacks live tools: ${missing.join(", ")}`);
    if (extra.length) problems.push(`${name} lists tools the live server does not: ${extra.join(", ")}`);
  }
  const versionNote = `server.json says ${manifest.version}, the live server says ${live.version}`;
  if (manifest.version !== live.version) {
    if (strictVersion) problems.push(versionNote);
    else console.log(`check-live-tools: note: ${versionNote} (pass --strict-version to fail on it)`);
  }
  if (problems.length) {
    for (const p of problems) console.error(`check-live-tools: ${p}`);
    process.exit(1);
  }
  console.log(`check-live-tools: TOOLS.md and server.json list the same ${liveTools.length} tools as the live server`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(2);
  });
}
