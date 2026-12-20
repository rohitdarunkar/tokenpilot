#!/usr/bin/env node
// Run before submitting: npm run check:submission
// Checks the brief's hard requirements. It is a helper, not part of CI, because it is expected to fail until you finish writing.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const results = [];
const check = (ok, label, detail = "") => results.push({ ok, label, detail });
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const words = (s) => s.replace(/[|#*>`_-]+/g, " ").trim().split(/\s+/).filter(Boolean).length;

// 1. Required files
const required = [
  "README.md", "ARCHITECTURE.md", "BUILD_LOG.md", "RETRO.md", "TESTS.md", "PRICING_SOURCES.md",
  "MODEL_TIERS.md", "PROMPTS.md", "GTM.md", "UNIT_ECONOMICS.md", "CUSTOMER_CONVERSATIONS.md",
  "LANDING_COPY.md", "METRICS.md", ".github/workflows/ci.yml",
];
for (const f of required) check(existsSync(f), `File exists: ${f}`);

// 2. Unfinished markers
for (const f of ["README.md", "BUILD_LOG.md", "RETRO.md", "CUSTOMER_CONVERSATIONS.md"]) {
  const n = (read(f).match(/\bTODO\b/g) ?? []).length;
  check(n === 0, `${f} has no TODO markers`, n ? `${n} left` : "");
}
const promptsTodo = (read("PROMPTS.md").match(/To record/g) ?? []).length;
check(promptsTodo === 0, "PROMPTS.md has real results instead of 'To record'", promptsTodo ? `${promptsTodo} left` : "");

// 3. Word limits
const limit = (f, lo, hi) => {
  const n = words(read(f));
  check(n >= lo && n <= hi, `${f} is ${lo}-${hi} words`, `${n} words`);
};
limit("GTM.md", 300, 700);
limit("UNIT_ECONOMICS.md", 300, 700);
limit("METRICS.md", 200, 500);

const retro = read("RETRO.md").split(/^## \d\./m).slice(1);
check(retro.length === 5, "RETRO.md answers 5 questions", `${retro.length} found`);
retro.forEach((a, i) => {
  const n = words(a);
  check(n >= 150 && n <= 400, `RETRO answer ${i + 1} is 150-400 words`, `${n} words`);
});

const convos = read("CUSTOMER_CONVERSATIONS.md").split(/^## Conversation \d/m).slice(1);
check(convos.length === 3, "CUSTOMER_CONVERSATIONS.md has 3 conversations", `${convos.length} found`);
convos.forEach((c, i) => {
  const n = words(c);
  const quotes = (c.match(/^\d\.\s+"/gm) ?? []).length;
  check(n >= 150 && n <= 300, `Conversation ${i + 1} is 150-300 words`, `${n} words`);
  check(quotes >= 3, `Conversation ${i + 1} has 3+ direct quotes`, `${quotes} found`);
});

// 4. README requirements
const readme = read("README.md");
check((readme.match(/!\[[^\]]*\]\([^)]+\)/g) ?? []).length >= 3, "README has 3+ screenshots");
check(/https:\/\/[^\s)]*vercel\.app/.test(readme) || /https:\/\/[^\s)]+/.test(readme.split("Live app:")[1] ?? ""), "README links the deployed URL");
check(/Demo video:\*\*\s*\[?https?:\/\//.test(readme) || /\(https?:\/\/[^)]*(loom|youtu|vimeo)[^)]*\)/i.test(readme), "README links a demo video");
const decisions = (readme.split(/^## Decisions/m)[1] ?? "").split(/^## /m)[0];
check((decisions.match(/^\d\.\s/gm) ?? []).length >= 5, "README Decisions has 5+ trade-offs");

// 5. BUILD_LOG
const days = (read("BUILD_LOG.md").match(/^## Day \d+/gm) ?? []).length;
check(days >= 6, "BUILD_LOG.md has an entry for each of 6 days", `${days} found`);

// 6. Tests
const testFiles = existsSync("tests") ? readdirSync("tests").filter((f) => f.endsWith(".test.ts")) : [];
const count = (f) => (read(join("tests", f)).match(/^\s*it\(/gm) ?? []).length;
const total = testFiles.reduce((n, f) => n + count(f), 0);
check(total >= 8, "8+ automated tests", `${total} found`);
check(count("engine.test.ts") >= 5, "5+ cost engine tests", `${count("engine.test.ts")} found`);
check(count("intake.test.ts") + count("intake-handler.test.ts") >= 2, "2+ LLM output validation tests");

// 7. Git history
try {
  const days = execSync('git log --pretty=format:"%ad" --date=short', { encoding: "utf8" }).split("\n").filter(Boolean);
  const distinct = new Set(days).size;
  check(distinct >= 5, "Commits on 5+ distinct days", `${distinct} so far`);
  const msgs = execSync('git log --pretty=format:"%s"', { encoding: "utf8" }).split("\n");
  const weak = msgs.filter((m) => /^(update|wip|fix|changes?|day \d+)$/i.test(m.trim()));
  check(weak.length === 0, "No vague commit messages", weak.length ? `e.g. "${weak[0]}"` : "");
} catch {
  check(false, "Git history readable");
}

// 8. Secrets
const secretPatterns = [/sk-ant-[A-Za-z0-9_-]{20,}/, /AIza[0-9A-Za-z_-]{30,}/, /AQ\.[0-9A-Za-z_-]{30,}/, /eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{30,}\./, /re_[A-Za-z0-9]{20,}/];
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (["node_modules", ".next", ".git", "docs"].includes(name)) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const leaked = walk(".").filter((f) => !/\.(png|jpg|ico|webp)$/.test(f) && secretPatterns.some((re) => re.test(read(f))));
check(leaked.length === 0, "No API keys in the repository", leaked.join(", "));
check(!existsSync(".env") && !existsSync(".env.local") || (() => { try { return execSync("git ls-files .env .env.local", { encoding: "utf8" }).trim() === ""; } catch { return true; } })(), "No .env file is tracked by git");

// Report
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.label}${r.detail ? `  (${r.detail})` : ""}`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed${failed ? `, ${failed} to fix before you submit` : ". Ready to submit."}`);
process.exit(failed ? 1 : 0);
