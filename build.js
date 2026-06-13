const fs = require('fs');
const path = require('path');

function getBase64Image(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  else if (ext === '.svg') mimeType = 'image/svg+xml';
  else if (ext === '.webp') mimeType = 'image/webp';
  
  const binaryData = fs.readFileSync(filePath);
  const b64Str = binaryData.toString('base64');
  return 'data:' + mimeType + ';base64,' + b64Str;
}

function build() {
  const rootDir = __dirname;
  const srcDir = path.join(rootDir, 'src');
  
  console.log("Building horse equestrian website via Node.js...");
  
  const indexHtmlPath = path.join(srcDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.error("Error: src/index.html not found!");
    return;
  }
  
  let html = fs.readFileSync(indexHtmlPath, 'utf8');
  
  // Read src/styles.css and inline it
  const cssPath = path.join(srcDir, 'styles.css');
  if (fs.existsSync(cssPath)) {
    const css = fs.readFileSync(cssPath, 'utf8');
    html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');
    console.log("Inlined styles.css");
  } else {
    console.warn("Warning: src/styles.css not found!");
  }
  
  // Read src/main.js and inline it
  const jsPath = path.join(srcDir, 'main.js');
  if (fs.existsSync(jsPath)) {
    const js = fs.readFileSync(jsPath, 'utf8');
    html = html.replace('<script src="main.js"></script>', '<script>\n' + js + '\n</script>');
    console.log("Inlined main.js");
  } else {
    console.warn("Warning: src/main.js not found!");
  }
  
  // Scan for asset references: assets/filename.ext
  const assetPattern = /assets\/([\w\.-]+\.(jpg|jpeg|png|svg|webp))/g;
  
  html = html.replace(assetPattern, (match) => {
    const fullAssetPath = path.join(srcDir, match);
    if (fs.existsSync(fullAssetPath)) {
      console.log('Embedding asset: ' + match);
      return getBase64Image(fullAssetPath);
    } else {
      console.warn('Warning: Asset not found at ' + fullAssetPath);
      return match;
    }
  });
  
  const outPath = path.join(rootDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  console.log('Build successful! Output: ' + outPath + ' (' + fs.statSync(outPath).size + ' bytes)');
}

build();
