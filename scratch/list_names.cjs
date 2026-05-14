const fs = require('fs');
const path = require('path');

function listFiles(dir, prefix = '') {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    if (file === 'node_modules' || file === '.git') return;
    const fullPath = path.join(dir, file);
    const stats = fs.statSync(fullPath);
    if (stats.isDirectory()) {
      console.log(`${prefix}📁 ${file}/`);
      listFiles(fullPath, prefix + '  ');
    } else {
      console.log(`${prefix}📄 ${file}`);
    }
  });
}

console.log('--- Project Structure ---');
listFiles(process.cwd());
