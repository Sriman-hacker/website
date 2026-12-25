import fs from 'node:fs';
import path from 'node:path';

/**
 * Fix #9: Generates dist/404.html from dist/index.html with noindex metadata
 * so vercel.json can return a true HTTP 404 status on unknown paths while still
 * mounting the interactive React NotFound route.
 */
const distDir = path.resolve(process.cwd(), 'dist');
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const notFoundHtml = indexHtml
  .replace(
    /<title>.*?<\/title>/i,
    '<title>Page not found | D. Harikesavan</title>\n    <meta name="robots" content="noindex" />'
  );

fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');
console.log('Generated dist/404.html for true HTTP 404 handling.');
