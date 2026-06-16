const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src');
const oldUrl = 'https://7f7a-103-186-31-46.ngrok-free.app';
const newUrl = 'https://a7f0-103-186-31-46.ngrok-free.app';

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.tsx') || file.endsWith('.ts')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk(dir);
let changedCount = 0;

files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes(oldUrl)) {
        const result = content.split(oldUrl).join(newUrl);
        fs.writeFileSync(file, result, 'utf8');
        changedCount++;
        console.log(`Updated: ${file}`);
    }
});

console.log(`Done. Updated ${changedCount} files.`);
