/**
 * SIGNAL Static HTML Partials Builder
 * Stitches modular /src/partials/*.html into root index.html with zero external dependencies.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = __dirname;
const TEMPLATE_FILE = path.join(ROOT_DIR, 'src', 'template.html');
const OUTPUT_FILE = path.join(ROOT_DIR, 'index.html');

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

  fs.writeFileSync(OUTPUT_FILE, templateContent, 'utf8');
  console.log(`[SUCCESS] Built index.html successfully (${templateContent.split('\n').length} lines assembled).\n`);
}

build();
