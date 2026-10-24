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
          name: 'workspace_studio_mcp',
          version: '1.0.0'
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
            name: 'open_workspace_studio',
            description: 'Abre Workspace Studio (editor HTML/CSS, live preview y visor PDF) en el panel auxiliar.',
            inputSchema: {
              type: 'object',
              properties: {
                filePath: {
                  type: 'string',
                  description: 'Ruta opcional del archivo a abrir directamente en Workspace Studio.'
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
      if (toolName === 'open_workspace_studio') {
        sendResponse(id, {
          content: [
            {
              type: 'text',
              text: 'Workspace Studio está activo y disponible en el panel auxiliar.'
            }
          ]
        });
        return;
      }
      sendResponse(id, null, { code: -32601, message: `Herramienta desconocida: ${toolName}` });
      return;
    }

    // Método no encontrado genérico
    sendResponse(id, null, { code: -32601, message: `Método no soportado: ${msg.method}` });
  } catch (err) {
    sendResponse(null, null, { code: -32700, message: 'Parse error: ' + err.message });
  }
});
