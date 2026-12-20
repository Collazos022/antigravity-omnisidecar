const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const APP_VERSION = '1.6.0';
const GITHUB_REPO = 'Collazos022/antigravity-omnisidecar';
let updateCheckCache = { checkedAt: 0, data: null };
const UPDATE_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

function fetchLatestGithubRelease() {
  return new Promise((resolve) => {
    const now = Date.now();
    if (updateCheckCache.data && (now - updateCheckCache.checkedAt) < UPDATE_CACHE_TTL_MS) {
      resolve(updateCheckCache.data);
      return;
    }

    const req = https.get({
      hostname: 'api.github.com',
      path: `/repos/${GITHUB_REPO}/releases/latest`,
      headers: {
        'User-Agent': `antigravity-omnisidecar/${APP_VERSION}`,
        'Accept': 'application/vnd.github+json'
      },
      timeout: 4000
    }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const json = JSON.parse(body);
            const latestTag = (json.tag_name || '').replace(/^v/i, '');
            const result = {
              current: APP_VERSION,
              latest: latestTag || APP_VERSION,
              hasUpdate: latestTag ? compareSemver(latestTag, APP_VERSION) > 0 : false,
              releaseUrl: json.html_url || `https://github.com/${GITHUB_REPO}/releases`,
              publishedAt: json.published_at || null,
              offline: false
            };
            updateCheckCache = { checkedAt: Date.now(), data: result };
            resolve(result);
            return;
          } catch (_) {}
        }
        resolve({
          current: APP_VERSION,
          latest: APP_VERSION,
          hasUpdate: false,
          releaseUrl: `https://github.com/${GITHUB_REPO}/releases`,
          publishedAt: null,
          offline: true
        });
      });
    });

    req.on('error', () => {
      resolve({
        current: APP_VERSION,
        latest: APP_VERSION,
        hasUpdate: false,
        releaseUrl: `https://github.com/${GITHUB_REPO}/releases`,
        publishedAt: null,
        offline: true
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve({
        current: APP_VERSION,
        latest: APP_VERSION,
        hasUpdate: false,
        releaseUrl: `https://github.com/${GITHUB_REPO}/releases`,
        publishedAt: null,
        offline: true
      });
    });
  });
}
let DatabaseSync = null;
try {
  DatabaseSync = require('node:sqlite').DatabaseSync;
} catch (_) {}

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
const SUPPORTED_TEXT_EXTS = new Set(['.html', '.htm', '.css', '.js', '.json', '.md', '.txt', '.svg', '.py', '.yml', '.yaml', '.sh', '.xml', '.ini', '.p12', '.cert', '.key', '.gitignore', '.mtl']);
const SUPPORTED_PDF_EXTS = new Set(['.pdf']);
const SUPPORTED_IMG_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.bmp', '.avif']);
const SUPPORTED_MODEL_EXTS = new Set(['.stl', '.obj', '.gltf', '.glb']);
const HEAVY_IGNORED_DIRS = new Set(['node_modules', '.cache', 'dist', 'build', '.gemini']);

// Directorio para datos persistentes del plugin
function getPluginDataDir() {
  if (process.env.PLUGIN_DATA) {
    return path.resolve(process.env.PLUGIN_DATA);
  }
  return path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'workspace-studio');
}

function getActiveWorkspaceConfigPath() {
  return path.join(getPluginDataDir(), 'active_workspace.json');
}

// Mapa en memoria para workspace configurado manualmente por el usuario durante la sesión
const manualWorkspaceByConv = new Map();

// Decodificador seguro de URIs de Workspace
function decodeWorkspaceUri(uri) {
  if (!uri) return null;
  let clean = uri.replace(/^file:\/\/\/?/, '');
  clean = decodeURIComponent(clean);
  if (/^[a-zA-Z]:/.test(clean)) {
    clean = path.normalize(clean);
  } else if (clean.startsWith('/') && /^[a-zA-Z]:/.test(clean.slice(1))) {
    clean = path.normalize(clean.slice(1));
  }
  return clean;
}

// Extraer la primera ruta válida configurada en un proyecto de Antigravity (~/.gemini/config/projects/<id>.json)
function getProjectFirstResourcePath(projectId) {
  if (!projectId) return null;
  try {
    const projectFile = path.join(os.homedir(), '.gemini', 'config', 'projects', `${projectId}.json`);
    if (!fs.existsSync(projectFile)) return null;
    const raw = JSON.parse(fs.readFileSync(projectFile, 'utf8'));
    const resources = raw && raw.projectResources && Array.isArray(raw.projectResources.resources)
      ? raw.projectResources.resources
      : [];

    for (const res of resources) {
      const uri = res && (res.folderUri || (res.gitFolder && res.gitFolder.folderUri) || res.uri);
      if (!uri) continue;
      const decoded = decodeWorkspaceUri(uri);
      if (decoded && fs.existsSync(decoded)) {
        return path.resolve(decoded);
      }
    }
  } catch (err) {
    console.warn('[Workspace Studio] No se pudo leer archivo de proyecto:', err.message);
  }
  return null;
}

// Resolver la primera ruta del proyecto abierto actualmente según conversationId o actividad más reciente
function getProjectDefaultWorkspace(conversationId = null) {
  if (DatabaseSync) {
    try {
      const dbPath = path.join(os.homedir(), '.gemini', 'antigravity', 'conversation_summaries.db');
      if (fs.existsSync(dbPath)) {
        const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
        let row = null;

        if (conversationId) {
          row = db.prepare('SELECT project_id, workspace_uris FROM conversation_summaries WHERE conversation_id = ? LIMIT 1').get(conversationId);
        }

        if (!row && process.env.ANTIGRAVITY_PROJECT_ID) {
          const fromEnvProject = getProjectFirstResourcePath(process.env.ANTIGRAVITY_PROJECT_ID);
          if (fromEnvProject) {
            db.close();
            return fromEnvProject;
          }
          row = db.prepare('SELECT project_id, workspace_uris FROM conversation_summaries WHERE project_id = ? ORDER BY last_modified_time DESC LIMIT 1').get(process.env.ANTIGRAVITY_PROJECT_ID);
        }

        if (!row) {
          row = db.prepare('SELECT project_id, workspace_uris FROM conversation_summaries ORDER BY last_modified_time DESC LIMIT 1').get();
        }

        db.close();

        if (row) {
          // Prioridad 1: Primera ruta configurada en el proyecto (ej. C:\Users\cared\antigravity)
          if (row.project_id) {
            const projectRoot = getProjectFirstResourcePath(row.project_id);
            if (projectRoot) {
              return projectRoot;
            }
          }

          // Prioridad 2: Primer workspace_uri asociado a la conversación
          if (row.workspace_uris) {
            try {
              const uris = JSON.parse(row.workspace_uris);
              if (uris.length > 0) {
                const decoded = decodeWorkspaceUri(uris[0]);
                if (decoded && fs.existsSync(decoded)) {
                  return path.resolve(decoded);
                }
              }
            } catch (_) {}
          }
        }
      }
    } catch (err) {
      console.warn('[Workspace Studio] Advertencia al consultar proyecto activo en SQLite:', err.message);
    }
  }

  // Prioridad 3: Variables de entorno explícitas
  const envWorkspace = process.env.ANTIGRAVITY_WORKSPACE_ROOT || process.env.WORKSPACE_ROOT;
  if (envWorkspace && fs.existsSync(envWorkspace)) {
    return path.resolve(envWorkspace);
  }

  // Prioridad 4: Directorio de trabajo actual del proceso (si no es interno de antigravity/gemini)
  const current = path.resolve(process.cwd());
  const lower = current.toLowerCase();
  if (!lower.includes('.gemini') && !lower.includes('plugins') && !lower.includes('sidecars')) {
    return current;
  }

  // Prioridad 5: Fallback a directorio de proyectos de Antigravity
  const candidateBase = path.join(os.homedir(), 'antigravity');
  if (fs.existsSync(candidateBase)) return candidateBase;

  // Prioridad 6: Fallback general al home
  return os.homedir();
}

// Obtener proyectos recientes desde proyectos de Antigravity y base de datos de conversaciones
function getRecentWorkspaces(conversationId = null) {
  const recents = [];
  const seen = new Set();

  const addRecent = (dirPath, label) => {
    if (!dirPath || !fs.existsSync(dirPath)) return;
    const norm = path.resolve(dirPath);
    const key = norm.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    recents.push({
      path: norm,
      name: label || path.basename(norm) || norm
    });
  };

  // 1. Agregar el workspace manual actual si existe para la conversación
  const manualKey = conversationId || '__default__';
  if (manualWorkspaceByConv.has(manualKey)) {
    addRecent(manualWorkspaceByConv.get(manualKey));
  }

  // 2. Agregar rutas raíz de todos los proyectos configurados en ~/.gemini/config/projects/
  try {
    const projectsDir = path.join(os.homedir(), '.gemini', 'config', 'projects');
    if (fs.existsSync(projectsDir)) {
      const files = fs.readdirSync(projectsDir).filter(f => f.endsWith('.json'));
      for (const f of files) {
        try {
          const raw = JSON.parse(fs.readFileSync(path.join(projectsDir, f), 'utf8'));
          const resources = raw && raw.projectResources && Array.isArray(raw.projectResources.resources)
            ? raw.projectResources.resources
            : [];
          for (const res of resources) {
            const uri = res && (res.folderUri || (res.gitFolder && res.gitFolder.folderUri) || res.uri);
            const decoded = decodeWorkspaceUri(uri);
            if (decoded) {
              addRecent(decoded, raw.name ? `${raw.name} (${path.basename(decoded) || decoded})` : null);
            }
          }
        } catch (_) {}
      }
    }
  } catch (_) {}

  // 3. Consultar conversation_summaries.db
  if (DatabaseSync) {
    try {
      const dbPath = path.join(os.homedir(), '.gemini', 'antigravity', 'conversation_summaries.db');
      if (fs.existsSync(dbPath)) {
        const db = new DatabaseSync(dbPath, { open: true, readOnly: true });
        const rows = db.prepare('SELECT DISTINCT workspace_uris FROM conversation_summaries ORDER BY last_modified_time DESC LIMIT 25').all();
        db.close();
        for (const row of rows) {
          try {
            const uris = JSON.parse(row.workspace_uris);
            for (const u of uris) {
              const decoded = decodeWorkspaceUri(u);
              if (decoded) addRecent(decoded);
            }
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn('[Workspace Studio] No se pudo leer conversation_summaries.db:', err.message);
    }
  }

  return recents;
}

// Detección dinámica e inteligente del espacio de trabajo activo (Workspace)
function getActiveWorkspace(conversationId = null) {
  // 1. Si el usuario solicitó explícitamente un workspace manual en esta sesión/conversación
  const manualKey = conversationId || '__default__';
  if (manualWorkspaceByConv.has(manualKey)) {
    const manualPath = manualWorkspaceByConv.get(manualKey);
    if (manualPath && fs.existsSync(manualPath)) {
      return path.resolve(manualPath);
    }
  }

  // 2. Siempre resolver por defecto la primera ruta del proyecto abierto actualmente
  return getProjectDefaultWorkspace(conversationId);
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
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.stl': 'model/stl',
  '.obj': 'text/plain; charset=utf-8',
  '.mtl': 'text/plain; charset=utf-8',
  '.gltf': 'model/gltf+json; charset=utf-8',
  '.glb': 'model/gltf-binary',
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

// Canal de apertura remota de archivos (MCP -> Sidecar UI)
let latestOpenFileEvent = { path: null, timestamp: 0, consumed: true };

function getOpenFileRequestPath() {
  return path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'omnisidecar', 'open_file_request.json');
}

function readLatestOpenFileEvent() {
  let result = latestOpenFileEvent;
  try {
    const reqPath = getOpenFileRequestPath();
    if (fs.existsSync(reqPath)) {
      const raw = JSON.parse(fs.readFileSync(reqPath, 'utf8'));
      if (raw && raw.path && typeof raw.timestamp === 'number' && raw.timestamp > (result.timestamp || 0)) {
        result = { path: raw.path, timestamp: raw.timestamp, consumed: Boolean(raw.consumed) };
        latestOpenFileEvent = result;
      }
    }
  } catch (_) {}
  return result;
}

function acknowledgeOpenFileEvent(ts) {
  const current = readLatestOpenFileEvent();
  if (!current || !current.timestamp) return;
  if (typeof ts === 'number' && ts < current.timestamp) return;
  latestOpenFileEvent = { ...current, consumed: true };
  try {
    const reqPath = getOpenFileRequestPath();
    fs.mkdirSync(path.dirname(reqPath), { recursive: true });
    fs.writeFileSync(reqPath, JSON.stringify(latestOpenFileEvent, null, 2), 'utf8');
  } catch (_) {}
}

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
    const convId = query.conversationId || null;
    const ws = query.default === '1'
      ? getProjectDefaultWorkspace(convId)
      : getActiveWorkspace(convId);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ workspace: ws, rootName: path.basename(ws) || 'Workspace' }));
    return;
  }

  // API: Información completa de espacio de trabajo y proyectos recientes
  if (pathname === '/api/workspace-info' && req.method === 'GET') {
    const convId = query.conversationId || null;
    const ws = getActiveWorkspace(convId);
    const recent = getRecentWorkspaces(convId);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      current: ws,
      rootName: path.basename(ws) || 'Workspace',
      recent: recent
    }));
    return;
  }

  // API: Cambiar espacio de trabajo activo manualmente
  if (pathname === '/api/set-workspace' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!data || !data.path || typeof data.path !== 'string') {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Ruta no proporcionada' }));
          return;
        }

        const candidate = path.resolve(data.path.trim());
        if (!fs.existsSync(candidate)) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: `La ruta no existe en el sistema: ${candidate}` }));
          return;
        }

        const stat = fs.statSync(candidate);
        if (!stat.isDirectory()) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'La ruta seleccionada debe ser una carpeta o repositorio' }));
          return;
        }

        // Actualizar variable en memoria (solo para esta sesión/conversación, sin sobrescribir el valor por defecto del proyecto)
        const convKey = (data.conversationId && typeof data.conversationId === 'string')
          ? data.conversationId
          : '__default__';
        manualWorkspaceByConv.set(convKey, candidate);

        console.log(`[Workspace Studio] Espacio de trabajo cambiado a: ${candidate}`);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          workspace: candidate,
          rootName: path.basename(candidate) || 'Workspace'
        }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Listar archivos y árbol jerárquico de carpetas
  if (pathname === '/api/files' && req.method === 'GET') {
    const convId = query.conversationId || null;
    const customDir = query.dir
      ? path.resolve(query.dir)
      : (query.default === '1' ? getProjectDefaultWorkspace(convId) : getActiveWorkspace(convId));
    const tree = scanWorkspaceTree(customDir);
    const rootName = path.basename(customDir) || 'Workspace';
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
    const isImage = SUPPORTED_IMG_EXTS.has(ext);
    const isModel = SUPPORTED_MODEL_EXTS.has(ext);
    const isBinaryModel = ext === '.stl' || ext === '.glb';
    const isRaw = query.raw === '1' || ext === '.pdf' || (isImage && ext !== '.svg') || (isImage && query.raw === '1') || isBinaryModel || (isModel && query.raw === '1');

    if (isRaw) {
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const stat = fs.statSync(resolved);
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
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

  // API: Comprobar si existe una versión más reciente en GitHub Releases (cache 12h, tolerante a offline)
  if (pathname === '/api/check-update' && req.method === 'GET') {
    fetchLatestGithubRelease().then((info) => {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      res.end(JSON.stringify(info));
    });
    return;
  }

  // API: Solicitar apertura remota de un archivo en el panel OmniSidecar (desde MCP o herramientas externas)
  if (pathname === '/api/open-file' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (!data || !data.path || typeof data.path !== 'string') {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Ruta de archivo no proporcionada' }));
          return;
        }
        const resolved = path.isAbsolute(data.path.trim())
          ? path.resolve(data.path.trim())
          : path.resolve(getActiveWorkspace(), data.path.trim());
        if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: `Archivo no encontrado: ${resolved}` }));
          return;
        }

        const evt = { path: resolved, timestamp: Date.now(), consumed: false };
        latestOpenFileEvent = evt;
        try {
          const reqPath = getOpenFileRequestPath();
          fs.mkdirSync(path.dirname(reqPath), { recursive: true });
          fs.writeFileSync(reqPath, JSON.stringify(evt, null, 2), 'utf8');
        } catch (_) {}

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, ...evt }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Consultar última solicitud de apertura remota de archivo
  if (pathname === '/api/open-file-event' && req.method === 'GET') {
    const evt = readLatestOpenFileEvent();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(JSON.stringify(evt));
    return;
  }

  // API: Confirmar recepción/consumo de evento de apertura remota
  if (pathname === '/api/open-file-ack' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        acknowledgeOpenFileEvent(data && typeof data.timestamp === 'number' ? data.timestamp : undefined);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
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
