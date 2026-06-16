const fs = require('fs');
const path = require('path');

const dir = 'd:/Usaha/src/pages/Ping/components';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

const replacements = [
  { from: /text-\[8px\]/g, to: 'text-[10px]' },
  { from: /text-\[9px\]/g, to: 'text-xs' },
  { from: /text-\[10px\]/g, to: 'text-sm' },
  { from: /text-\[11px\]/g, to: 'text-base' },
  { from: /text-xs/g, to: 'text-sm' },
  { from: /text-sm/g, to: 'text-base' },
  { from: /text-base/g, to: 'text-lg' },
  { from: /w-3 h-3/g, to: 'w-4 h-4' },
  { from: /w-4 h-4/g, to: 'w-5 h-5' },
  { from: /w-5 h-5/g, to: 'w-6 h-6' },
  { from: /w-6 h-6/g, to: 'w-8 h-8' },
  { from: /w-8 h-8/g, to: 'w-10 h-10' },
  { from: /p-3/g, to: 'p-5' },
  { from: /p-2/g, to: 'p-3' },
  { from: /px-3 py-1\.5/g, to: 'px-4 py-2.5' },
  { from: /px-2 py-1\.5/g, to: 'px-3 py-2.5' },
  { from: /px-3 py-2/g, to: 'px-5 py-3' },
  { from: /gap-1\.5/g, to: 'gap-3' },
  { from: /gap-2/g, to: 'gap-4' },
  { from: /mb-1/g, to: 'mb-2' },
  { from: /mb-2/g, to: 'mb-4' },
  { from: /h-5/g, to: 'h-8' },
  { from: /w-1.5 h-1.5/g, to: 'w-2 h-2' },
  { from: /w-2.5 h-2.5/g, to: 'w-3 h-3' },
  { from: /py-2.5/g, to: 'py-4' }, // Header
  { from: /gap-3/g, to: 'gap-5' },
];

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  for (const r of replacements) {
    content = content.replace(r.from, r.to);
  }
  fs.writeFileSync(filePath, content);
}
console.log('Bump sizes done!');
