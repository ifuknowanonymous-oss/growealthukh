/**
 * After next build with output: 'standalone', copy public and static into standalone.
 * Run as: node scripts/copy-standalone.mjs (from project root)
 */
import fs from "fs";
import path from "path";

const standaloneDir = ".next/standalone";
if (!fs.existsSync(standaloneDir)) {
  process.exit(0);
}

const copy = (src, dest) => {
  try {
    if (fs.existsSync(src)) {
      fs.cpSync(src, dest, { recursive: true });
    }
  } catch (e) {
    // ignore
  }
};

copy("public", path.join(standaloneDir, "public"));
copy(".next/static", path.join(standaloneDir, ".next/static"));
