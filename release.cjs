const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const assert = require("node:assert/strict");

const {GITHUB_RUN_NUMBER, BEFORE_SHA} = process.env;
assert.match(GITHUB_RUN_NUMBER, /^\d+$/);
const version = "1.0." + GITHUB_RUN_NUMBER;
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const range = /^[a-f0-9]{40}$/.test(BEFORE_SHA) && !/^0+$/.test(BEFORE_SHA)
  ? BEFORE_SHA + "..HEAD" : "-1";
const messages = git("log", "--no-merges", "--format=%B%x00", range);
const notes = messages.split("\0").flatMap(message => {
  const lines = message.trim().split(/\r?\n/);
  const details = lines.filter(line => /^Novidade:\s+\S/i.test(line))
    .map(line => line.replace(/^Novidade:\s+/i, "").trim());
  return details.length ? details : lines[0] ? [lines[0]] : [];
});
if (!notes.length) notes.push(git("log", "-1", "--format=%s"));

const file = "dist/JS/updates.js";
const source = fs.readFileSync(file, "utf8");
const result = source.replace(/\/\* BUILD_RELEASE \*\/ \{[^;]*\}/, () =>
  JSON.stringify({version, notes:[...new Set(notes)]}));
assert.notEqual(result, source);
new Function(result);
fs.writeFileSync(file, result);
console.log("Versão", version, "preparada");
