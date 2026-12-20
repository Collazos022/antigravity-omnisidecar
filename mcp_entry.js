const readline = require('readline');
const fs = require('fs');
const path = require('path');
const os = require('os');

function getOpenFileRequestPath() {
  return path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'omnisidecar', 'open_file_request.json');
}

function enqueueOpenFileInSidecar(rawPath) {
  const cleaned = String(rawPath || '').trim().replace(/^file:\/\/\/?/i, '');
  if (!cleaned) return { ok: false, error: 'Ruta vacía' };
  const resolved = path.resolve(decodeURIComponent(cleaned));
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return { ok: false, error: `Archivo no encontrado: ${resolved}` };
  }
  const reqPath = getOpenFileRequestPath();
  fs.mkdirSync(path.dirname(reqPath), { recursive: true });
  const payload = { path: resolved, timestamp: Date.now(), consumed: false };
  fs.writeFileSync(reqPath, JSON.stringify(payload, null, 2), 'utf8');
  return { ok: true, path: resolved, name: path.basename(resolved) };
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

function sendResponse(id, result, error = null) {
  const response = {
    jsonrpc: '2.0',
    id: id
  };
  if (error) {
    response.error = error;
  } else {
    response.result = result;
  }
  process.stdout.write(JSON.stringify(response) + '\n');
}

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  try {
    const msg = JSON.parse(trimmed);
    const id = msg.id !== undefined ? msg.id : null;

    if (msg.method === 'initialize') {
      sendResponse(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'omnisidecar_mcp',
          version: '1.6.0'
        }
      });
      return;
    }

    if (msg.method === 'notifications/initialized') {
      return;
    }

    if (msg.method === 'tools/list') {
      sendResponse(id, {
        tools: [
          {
            name: 'open_omnisidecar',
            description: 'Abre Antigravity OmniSidecar (suite universal para modelos 3D, PDF, imágenes con pan & zoom, CodeMirror 6 y live preview) en el panel auxiliar.',
            inputSchema: {
              type: 'object',
              properties: {
                filePath: {
                  type: 'string',
                  description: 'Ruta opcional del archivo a abrir directamente en Antigravity OmniSidecar.'
                }
              }
            }
          },
          {
            name: 'open_workspace_studio',
            description: 'Alias compatible para abrir Antigravity OmniSidecar en el panel auxiliar.',
            inputSchema: {
              type: 'object',
              properties: {
                filePath: {
                  type: 'string',
                  description: 'Ruta opcional del archivo a abrir.'
                }
              }
            }
          }
        ]
      });
      return;
    }

    if (msg.method === 'tools/call') {
      const toolName = msg.params?.name;
      if (toolName === 'open_omnisidecar' || toolName === 'open_workspace_studio') {
        const filePathArg = msg.params?.arguments?.filePath;
        if (filePathArg) {
          const result = enqueueOpenFileInSidecar(filePathArg);
          if (!result.ok) {
            sendResponse(id, {
              isError: true,
              content: [{ type: 'text', text: `No se pudo abrir en OmniSidecar: ${result.error}` }]
            });
            return;
          }
          sendResponse(id, {
            content: [
              {
                type: 'text',
                text: `Archivo "${result.name}" (${result.path}) enviado a OmniSidecar. Si el panel auxiliar no está visible, haz clic en [OmniSidecar](sidecar://antigravity-omnisidecar/omnisidecar/index.html) para enfocarlo.`
              }
            ]
          });
          return;
        }

        sendResponse(id, {
          content: [
            {
              type: 'text',
              text: 'Antigravity OmniSidecar está activo y disponible en el panel auxiliar: [OmniSidecar](sidecar://antigravity-omnisidecar/omnisidecar/index.html).'
            }
          ]
        });
        return;
      }
      sendResponse(id, null, { code: -32601, message: `Tool not found: ${toolName}` });
      return;
    }

    sendResponse(id, null, { code: -32601, message: `Method not found: ${msg.method}` });
  } catch (err) {
    sendResponse(null, null, { code: -32700, message: `Parse error: ${err.message}` });
  }
});
