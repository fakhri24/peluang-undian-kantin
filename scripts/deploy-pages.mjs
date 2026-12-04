import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const repoUrl = "https://github.com/fakhri24/peluang-undian-kantin.git";

/** @param {string} cwd @param {string[]} args */
function runGit(cwd, args) {
  execFileSync("git", args, { cwd, stdio: "inherit" });
}

execFileSync(process.execPath, [path.join(rootDir, "scripts", "build.mjs")], {
  cwd: rootDir,
  stdio: "inherit",
});

const tmpStage = fs.mkdtempSync(path.join(os.tmpdir(), "peluang-kantin-pages-"));
try {
  fs.cpSync(distDir, tmpStage, { recursive: true });
  fs.writeFileSync(path.join(tmpStage, ".nojekyll"), "", "utf8");
  runGit(tmpStage, ["init", "-b", "gh-pages"]);
  runGit(tmpStage, ["add", "-A"]);
  runGit(tmpStage, ["commit", "-m", "Deploy GitHub Pages: Lab Undian Kantin Sekolah"]);
  runGit(tmpStage, ["push", "-f", repoUrl, "gh-pages"]);
  console.log(`Deploy steril dist/ ke ${repoUrl} (branch gh-pages) selesai.`);
} finally {
  fs.rmSync(tmpStage, { recursive: true, force: true });
}
