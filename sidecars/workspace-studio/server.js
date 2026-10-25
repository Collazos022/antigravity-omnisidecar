const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

function resolvePublicDir() {
  const candidates = [
    path.join(__dirname, 'public'),
    __dirname,
    path.join(__dirname, '..', '..', 'public'),
    path.join(__dirname, '..', 'public')
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) {
      return dir;
    }
  }
  return __dirname;
}

const PUBLIC_DIR = resolvePublicDir();

// Extensiones de archivos admitidas para exploración
const SUPPORTED_TEXT_EXTS = new Set(['.html', '.htm', '.css', '.js', '.json', '.md', '.txt', '.svg', '.py', '.yml', '.yaml', '.sh', '.xml', '.ini', '.p12', '.cert', '.key', '.gitignore']);
const SUPPORTED_PDF_EXTS = new Set(['.pdf']);
const HEAVY_IGNORED_DIRS = new Set(['node_modules', '.cache', 'dist', 'build', '.gemini']);

// Obtener el espacio de trabajo activo (Workspace)
function getActiveWorkspace() {
  const envWorkspace = process.env.ANTIGRAVITY_WORKSPACE_ROOT || process.env.WORKSPACE_ROOT;
  if (envWorkspace && fs.existsSync(envWorkspace)) {
    return path.resolve(envWorkspace);
  }
  const current = path.resolve(process.cwd());
  // Si cwd es la carpeta interna del plugin o sidecar, buscar el espacio de proyectos del usuario
  if (current.includes('.gemini') || current.includes('plugins') || current.includes('sidecars')) {
    const candidateFermi = path.join(os.homedir(), 'antigravity', 'mysterious-fermi');
    if (fs.existsSync(candidateFermi)) return candidateFermi;
    const candidateBase = path.join(os.homedir(), 'antigravity');
    if (fs.existsSync(candidateBase)) return candidateBase;
  }
  return current;
}

// Escanear árbol jerárquico de carpetas y subcarpetas recursivo (estilo openFile)
function scanWorkspaceTree(dir, baseDir = dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    // Ordenar: primero carpetas alfabéticamente, luego archivos alfabéticamente
    entries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });

    const items = [];
    for (const entry of entries) {
      if (HEAVY_IGNORED_DIRS.has(entry.name)) continue;

      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');

      if (entry.isDirectory()) {
        const children = scanWorkspaceTree(fullPath, baseDir);
        items.push({
          type: 'folder',
          name: entry.name,
          relPath: relPath,
          fullPath: fullPath,
          children: children
        });
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        let size = 0;
        let mtime = 0;
        try {
          const stats = fs.statSync(fullPath);
          size = stats.size;
          mtime = stats.mtimeMs;
        } catch (_) {}

        items.push({
          type: 'file',
          name: entry.name,
          relPath: relPath,
          fullPath: fullPath,
          ext: ext,
          size: size,
          mtime: mtime
        });
      }
    }
    return items;
  } catch (err) {
    console.error('[Workspace Studio] Error al escanear árbol de directorio:', err.message);
    return [];
  }
}

// Aplanar árbol a lista plana para compatibilidad con búsquedas y referencias
function flattenTree(tree, result = []) {
  for (const node of tree) {
    if (node.type === 'file') {
      result.push(node);
    } else if (node.type === 'folder' && Array.isArray(node.children)) {
      flattenTree(node.children, result);
    }
  }
  return result;
}

// Escanear archivos en el workspace (compatibilidad)
function scanWorkspaceFiles(dir, baseDir = dir) {
  const tree = scanWorkspaceTree(dir, baseDir);
  return flattenTree(tree);
}

// MIME types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject'
};

// Última marca de tiempo de guardado (para live reload)
let lastSaveTimestamp = Date.now();

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = parsedUrl.pathname;
  const query = Object.fromEntries(parsedUrl.searchParams.entries());

  // Habilitar CORS para integración fluida en Auxiliary Pane
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API: Espacio de trabajo activo
  if (pathname === '/api/workspace' && req.method === 'GET') {
    const ws = getActiveWorkspace();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ workspace: ws }));
    return;
  }

  // API: Listar archivos y árbol jerárquico de carpetas
  if (pathname === '/api/files' && req.method === 'GET') {
    const customDir = query.dir ? path.resolve(query.dir) : getActiveWorkspace();
    const tree = scanWorkspaceTree(customDir);
    const rootName = path.basename(customDir) || 'mysterious-fermi';
    const flatFiles = flattenTree(tree);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ 
      workspace: customDir, 
      rootName: rootName,
      tree: tree,
      files: flatFiles 
    }));
    return;
  }

  // API: Obtener archivo (contenido de texto o binario)
  if (pathname === '/api/file' && req.method === 'GET') {
    const targetPath = query.path;
    if (!targetPath) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Ruta no especificada' }));
      return;
    }

    const resolved = path.isAbsolute(targetPath) ? targetPath : path.resolve(getActiveWorkspace(), targetPath);
    if (!fs.existsSync(resolved)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const isRaw = query.raw === '1' || ext === '.pdf';

    if (isRaw) {
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const stat = fs.statSync(resolved);
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': stat.size,
        'Content-Disposition': `inline; filename="${encodeURIComponent(path.basename(resolved))}"`
      });
      const stream = fs.createReadStream(resolved);
      stream.pipe(res);
      return;
    }

    try {
      const content = fs.readFileSync(resolved, 'utf8');
      const stats = fs.statSync(resolved);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        path: resolved,
        name: path.basename(resolved),
        ext: ext,
        content: content,
        mtime: stats.mtimeMs
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // API: Revelar archivo en el Explorador de archivos del sistema operativo (Show in File Explorer)
  if (pathname === '/api/reveal' && (req.method === 'GET' || req.method === 'POST')) {
    const targetPath = query.path;
    if (!targetPath) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Ruta no especificada' }));
      return;
    }

    const resolved = path.isAbsolute(targetPath) ? targetPath : path.resolve(getActiveWorkspace(), targetPath);
    if (!fs.existsSync(resolved)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
      return;
    }

    try {
      const { exec } = require('child_process');
      const winPath = resolved.replace(/\//g, '\\');
      exec(`explorer.exe /select,"${winPath}"`);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, path: winPath }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // API: Guardar cambios en un archivo de texto/código
  if (pathname === '/api/save' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!data.path || (typeof data.content !== 'string' && typeof data.base64 !== 'string')) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Datos de guardado inválidos' }));
          return;
        }

        const resolved = path.isAbsolute(data.path) ? data.path : path.resolve(getActiveWorkspace(), data.path);
        
        if (data.base64) {
          const buf = Buffer.from(data.base64, 'base64');
          fs.writeFileSync(resolved, buf);
        } else {
          fs.writeFileSync(resolved, data.content, 'utf8');
        }
        lastSaveTimestamp = Date.now();

        const stats = fs.statSync(resolved);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          path: resolved,
          mtime: stats.mtimeMs,
          message: 'Archivo guardado correctamente'
        }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Guardar documento PDF binario compilado con pdf-lib
  if (pathname === '/api/save-pdf' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!data.path || !data.base64) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Faltan parámetros requeridos (path o base64)' }));
          return;
        }

        const resolved = path.isAbsolute(data.path) ? data.path : path.resolve(getActiveWorkspace(), data.path);
        const buf = Buffer.from(data.base64, 'base64');
        fs.writeFileSync(resolved, buf);
        lastSaveTimestamp = Date.now();

        const stats = fs.statSync(resolved);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          path: resolved,
          mtime: stats.mtimeMs,
          message: 'Documento PDF guardado correctamente'
        }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Comprobar actualización para Live Reload
  if (pathname === '/api/live-status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ lastSaveTimestamp: lastSaveTimestamp }));
    return;
  }

  // Renderizado en vivo de HTML (Live View) con recarga automática inyectada
  if (pathname === '/live-view' && req.method === 'GET') {
    const targetPath = query.path;
    if (!targetPath) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Ruta no especificada');
      return;
    }

    const resolved = path.isAbsolute(targetPath) ? targetPath : path.resolve(getActiveWorkspace(), targetPath);
    if (!fs.existsSync(resolved)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Archivo no encontrado');
      return;
    }

    try {
      let htmlContent = fs.readFileSync(resolved, 'utf8');
      const reloadScript = `
        <script>
          (function() {
            let lastTs = ${lastSaveTimestamp};
            setInterval(async () => {
              try {
                const res = await fetch('/api/live-status');
                const data = await res.json();
                if (data.lastSaveTimestamp > lastTs) {
                  lastTs = data.lastSaveTimestamp;
                  window.location.reload();
                }
              } catch (e) {}
            }, 800);
          })();
        </script>
      `;

      if (htmlContent.includes('</body>')) {
        htmlContent = htmlContent.replace('</body>', `${reloadScript}</body>`);
      } else {
        htmlContent += reloadScript;
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(htmlContent);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error al procesar vista previa: ' + err.message);
    }
    return;
  }

  // Servir activos estáticos de la carpeta public/
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('File not found: ' + pathname);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    const stream = fs.createReadStream(filePath);
    stream.on('error', (streamErr) => {
      console.error('[Workspace Studio] Error de lectura en flujo:', streamErr);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Error al leer el archivo: ' + streamErr.message);
    });
    stream.pipe(res);
  });
});

// Directorio para server_info.json del sidecar
function getSidecarDataDir() {
  if (process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR) {
    return path.resolve(process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR);
  }
  return path.join(os.homedir(), '.gemini', 'antigravity', 'sidecar_data', 'workspace-studio', 'workspace-studio', 'data');
}

let activeServerInfoPath = null;

function writeServerInfo(port) {
  const dataDir = getSidecarDataDir();
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const infoPath = path.join(dataDir, 'server_info.json');
    const payload = {
      host: '127.0.0.1',
      port: port,
      token: process.env.ANTIGRAVITY_SIDECAR_UI_TOKEN || null,
      pid: process.pid
    };
    fs.writeFileSync(infoPath, JSON.stringify(payload, null, 2), 'utf-8');
    activeServerInfoPath = infoPath;
    console.log(`[Workspace Studio] Sidecar listo. server_info.json escrito en: ${infoPath}`);
    return infoPath;
  } catch (err) {
    console.warn(`[Workspace Studio] Advertencia al escribir server_info.json:`, err.message);
    return null;
  }
}

function cleanupServerInfo() {
  if (activeServerInfoPath && fs.existsSync(activeServerInfoPath)) {
    try {
      fs.unlinkSync(activeServerInfoPath);
      console.log(`[Workspace Studio] server_info.json eliminado al cerrar.`);
    } catch (_) {}
  }
}

process.once('SIGINT', () => { cleanupServerInfo(); process.exit(0); });
process.once('SIGTERM', () => { cleanupServerInfo(); process.exit(0); });
process.once('exit', () => cleanupServerInfo());

function startServer(port = null) {
  const sidecarPort = process.env.ANTIGRAVITY_SIDECAR_WEB_PORT ? parseInt(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT, 10) : null;
  const envPort = process.env.PORT ? parseInt(process.env.PORT, 10) : null;
  const targetPort = port || sidecarPort || envPort || 58900;

  server.listen(targetPort, '127.0.0.1', () => {
    const actualPort = server.address().port;
    console.log(`[Workspace Studio] Servidor activo en http://127.0.0.1:${actualPort}`);
    console.log(`[Workspace Studio] Espacio de trabajo activo: ${getActiveWorkspace()}`);
    writeServerInfo(actualPort);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`[Workspace Studio] Puerto ${targetPort} en uso, probando puerto ${targetPort + 1}...`);
      startServer(targetPort + 1);
    } else {
      console.error('[Workspace Studio] Error fatal al iniciar servidor:', err);
    }
  });

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { server, startServer, scanWorkspaceFiles, writeServerInfo, cleanupServerInfo };
