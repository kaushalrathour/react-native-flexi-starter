const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeFile(filePath, content, overwrite = true) {
  ensureDir(path.dirname(filePath));

  if (!overwrite && fs.existsSync(filePath)) {
    return;
  }

  fs.writeFileSync(filePath, content, 'utf8');
}

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function copyFile(src, dest, overwrite = true) {
  ensureDir(path.dirname(dest));

  if (!overwrite && fs.existsSync(dest)) {
    return;
  }

  fs.copyFileSync(src, dest);
}

function copyDir(srcDir, destDir, overwrite = true) {
  ensureDir(destDir);

  for (const item of fs.readdirSync(srcDir)) {
    const srcPath = path.join(srcDir, item);
    const destPath = path.join(destDir, item);

    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDir(srcPath, destPath, overwrite);
    } else {
      copyFile(srcPath, destPath, overwrite);
    }
  }
}

function replaceInFile(filePath, searchValue, replaceValue) {
  if (!fs.existsSync(filePath)) return;

  const content = readFile(filePath);

  if (!content.includes(searchValue)) return;

  writeFile(
    filePath,
    content.replace(searchValue, replaceValue),
    true
  );
}

function appendIfMissing(filePath, text) {
  const content = fs.existsSync(filePath) ? readFile(filePath) : '';

  if (content.includes(text)) return;

  writeFile(filePath, content + '\n' + text, true);
}

module.exports = {
  ensureDir,
  writeFile,
  readFile,
  copyFile,
  copyDir,
  replaceInFile,
  appendIfMissing,
};
