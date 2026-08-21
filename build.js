/**
 * SIGNAL Static HTML Partials & Asset Builder
 * Stitches modular /src/partials/*.html into root index.html & /dist/ with zero external dependencies.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = __dirname;
const TEMPLATE_FILE = path.join(ROOT_DIR, 'src', 'template.html');
const OUTPUT_FILE = path.join(ROOT_DIR, 'index.html');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function build() {
  console.log('[BUILD] Assembling modular HTML partials...');

  if (!fs.existsSync(TEMPLATE_FILE)) {
    console.error(`[ERROR] Template file not found at ${TEMPLATE_FILE}`);
    process.exit(1);
  }

  let templateContent = fs.readFileSync(TEMPLATE_FILE, 'utf8');

  // Match <!-- @include path/to/file.html --> or <!-- include: path/to/file.html -->
  const includeRegex = /<!--\s*(?:@include|include:)\s*([^\s]+)\s*-->/g;

  templateContent = templateContent.replace(includeRegex, (match, includePath) => {
    const fullIncludePath = path.join(ROOT_DIR, 'src', includePath);
    if (!fs.existsSync(fullIncludePath)) {
      console.warn(`[WARN] Partial not found: ${fullIncludePath}`);
      return `<!-- Missing Partial: ${includePath} -->`;
    }
    console.log(`  + Included: src/${includePath}`);
    return fs.readFileSync(fullIncludePath, 'utf8');
  });

  // 1. Output root index.html (for local preview & GitHub Pages)
  fs.writeFileSync(OUTPUT_FILE, templateContent, 'utf8');
  console.log(`[SUCCESS] Built index.html successfully (${templateContent.split('\n').length} lines assembled).`);

  // 2. Output to /dist/ for Cloudflare Pages / Workers / Vercel / Netlify
  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), templateContent, 'utf8');

  // Copy assets to dist
  copyDirRecursive(path.join(ROOT_DIR, 'src', 'css'), path.join(DIST_DIR, 'src', 'css'));
  copyDirRecursive(path.join(ROOT_DIR, 'src', 'js'), path.join(DIST_DIR, 'src', 'js'));
  copyDirRecursive(path.join(ROOT_DIR, 'imgs'), path.join(DIST_DIR, 'imgs'));

  console.log(`[SUCCESS] Built /dist bundle for Cloudflare Pages deployment.\n`);
}

build();
