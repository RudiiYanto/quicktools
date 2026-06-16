const fs = require('fs');
const path = require('path');

const OLD_URL = 'a1a8-2a09-bac5-55fb-1028-00-19c-277.ngrok-free.app';
const NEW_URL = 'f7ac-113-212-162-99.ngrok-free.app';

function replaceInFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes(OLD_URL)) {
    const newContent = content.split(OLD_URL).join(NEW_URL);
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✅ Updated: ${filePath}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory() && file !== 'node_modules' && file !== 'dist') {
      walkDir(fullPath);
    } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx'))) {
      replaceInFile(fullPath);
    }
  }
}

console.log(`Replacing: ${OLD_URL} → ${NEW_URL}`);
walkDir('./src');
console.log('✅ Done! All URLs replaced.');
