const readline = require('readline');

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
          version: '1.5.0'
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
        sendResponse(id, {
          content: [
            {
              type: 'text',
              text: 'Antigravity OmniSidecar está activo y disponible en el panel auxiliar de Antigravity 2.0.'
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
