// Script de sincronización: raíz -> sidecars/omnisidecar/ -> ~/.gemini/config/plugins/antigravity-omnisidecar/
const fs = require('fs');
const path = require('path');
const os = require('os');

const REPO_ROOT = path.resolve(__dirname, '..');
const SIDECAR_DIR = path.join(REPO_ROOT, 'sidecars', 'omnisidecar');
const PLUGIN_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'antigravity-omnisidecar');

function copyFileSafe(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('[OmniSidecar Sync] Sincronizando hacia sidecars/omnisidecar/ ...');
copyFileSafe(path.join(REPO_ROOT, 'server.js'), path.join(SIDECAR_DIR, 'server.js'));
copyDirRecursive(path.join(REPO_ROOT, 'public'), path.join(SIDECAR_DIR, 'public'));
copyDirRecursive(path.join(REPO_ROOT, 'assets'), path.join(SIDECAR_DIR, 'assets'));

console.log(`[OmniSidecar Sync] Sincronizando hacia plugin instalado: ${PLUGIN_DIR}`);
const rootFiles = [
  'server.js',
  'mcp_entry.js',
  'mcp_config.json',
  'plugin.json',
  'package.json',
  'README.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'LICENSE'
];
for (const f of rootFiles) {
  copyFileSafe(path.join(REPO_ROOT, f), path.join(PLUGIN_DIR, f));
}

copyDirRecursive(path.join(REPO_ROOT, 'public'), path.join(PLUGIN_DIR, 'public'));
copyDirRecursive(path.join(REPO_ROOT, 'assets'), path.join(PLUGIN_DIR, 'assets'));
copyDirRecursive(path.join(REPO_ROOT, 'rules'), path.join(PLUGIN_DIR, 'rules'));
copyDirRecursive(path.join(REPO_ROOT, 'skills'), path.join(PLUGIN_DIR, 'skills'));
copyDirRecursive(SIDECAR_DIR, path.join(PLUGIN_DIR, 'sidecars', 'omnisidecar'));

console.log('[OmniSidecar Sync] Sincronización completada.');
