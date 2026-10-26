// Script de verificación automatizada para Workspace Studio
const http = require('http');
const fs = require('fs');
const path = require('path');
const { startServer, server } = require('../server');

const TEST_PORT = 59123;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method: method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {}
    };

    if (body) {
      options.headers['Content-Type'] = 'application/json';
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data
        });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- INICIANDO VERIFICACIÓN AUTOMATIZADA DE WORKSPACE STUDIO ---');
  
  // 1. Iniciar servidor de prueba
  await new Promise(resolve => {
    server.listen(TEST_PORT, '127.0.0.1', resolve);
  });
  console.log(`✓ Servidor levantado en ${BASE_URL}`);

  try {
    // 2. Probar GET /api/workspace
    const wsRes = await request('GET', '/api/workspace');
    console.log(`[TEST 1] GET /api/workspace -> Status: ${wsRes.statusCode}`);
    if (wsRes.statusCode !== 200) throw new Error('Fallo en /api/workspace');
    const wsData = JSON.parse(wsRes.data);
    console.log(`✓ Workspace detectado: ${wsData.workspace}`);

    // 3. Probar GET /api/files
    const filesRes = await request('GET', '/api/files');
    console.log(`[TEST 2] GET /api/files -> Status: ${filesRes.statusCode}`);
    if (filesRes.statusCode !== 200) throw new Error('Fallo en /api/files');
    const filesData = JSON.parse(filesRes.data);
    console.log(`✓ Archivos encontrados: ${filesData.files.length}`);

    // 4. Crear un archivo temporal de prueba para edición y guardado
    const testFilePath = path.join(__dirname, 'test_sample.html');
    const initialContent = '<!DOCTYPE html><html><body><h1>Inicial</h1></body></html>';
    fs.writeFileSync(testFilePath, initialContent, 'utf8');

    // 5. Probar GET /api/file
    const fileRes = await request('GET', `/api/file?path=${encodeURIComponent(testFilePath)}`);
    console.log(`[TEST 3] GET /api/file -> Status: ${fileRes.statusCode}`);
    if (fileRes.statusCode !== 200) throw new Error('Fallo en /api/file');
    const fileData = JSON.parse(fileRes.data);
    if (fileData.content !== initialContent) throw new Error('Contenido no coincide');
    console.log('✓ Lectura correcta de archivo de código');

    // 6. Probar POST /api/save (guardado manual)
    const modifiedContent = '<!DOCTYPE html><html><body><h1>Modificado y Guardado Exitosamente</h1></body></html>';
    const saveRes = await request('POST', '/api/save', {
      path: testFilePath,
      content: modifiedContent
    });
    console.log(`[TEST 4] POST /api/save -> Status: ${saveRes.statusCode}`);
    if (saveRes.statusCode !== 200) throw new Error('Fallo en /api/save');
    
    // Verificar en disco real
    const contentOnDisk = fs.readFileSync(testFilePath, 'utf8');
    if (contentOnDisk !== modifiedContent) throw new Error('El archivo en disco no contiene las modificaciones');
    console.log('✓ Guardado atómico en disco verificado');

    // 7. Probar Live View
    const liveRes = await request('GET', `/live-view?path=${encodeURIComponent(testFilePath)}`);
    console.log(`[TEST 5] GET /live-view -> Status: ${liveRes.statusCode}`);
    if (liveRes.statusCode !== 200) throw new Error('Fallo en /live-view');
    if (!liveRes.data.includes('Modificado y Guardado Exitosamente')) throw new Error('Live view no contiene el contenido guardado');
    if (!liveRes.data.includes('/api/live-status')) throw new Error('Live view no contiene el script de auto-reload');
    console.log('✓ Live View con script de auto-recarga verificado');

    // 8. Probar POST /api/save-pdf (guardado binario de PDF)
    const testPdfPath = path.join(__dirname, 'test_sample.pdf');
    const sampleBase64 = Buffer.from('%PDF-1.4\n%EOF').toString('base64');
    const savePdfRes = await request('POST', '/api/save-pdf', {
      path: testPdfPath,
      base64: sampleBase64
    });
    console.log(`[TEST 6] POST /api/save-pdf -> Status: ${savePdfRes.statusCode}`);
    if (savePdfRes.statusCode !== 200) throw new Error('Fallo en /api/save-pdf');
    if (!fs.existsSync(testPdfPath)) throw new Error('Archivo PDF no fue creado en disco');
    console.log('✓ Guardado binario de PDF verificado');
    fs.unlinkSync(testPdfPath);

    // 9. Probar GET /api/workspace-info
    const wsInfoRes = await request('GET', '/api/workspace-info');
    console.log(`[TEST 7] GET /api/workspace-info -> Status: ${wsInfoRes.statusCode}`);
    if (wsInfoRes.statusCode !== 200) throw new Error('Fallo en /api/workspace-info');
    const wsInfoData = JSON.parse(wsInfoRes.data);
    if (!wsInfoData.current || !Array.isArray(wsInfoData.recent)) throw new Error('Estructura inválida en /api/workspace-info');
    console.log(`✓ GET /api/workspace-info verificado (${wsInfoData.recent.length} proyectos recientes detectados)`);

    // 10. Probar POST /api/set-workspace
    const targetDir = path.resolve(__dirname);
    const setWsRes = await request('POST', '/api/set-workspace', { path: targetDir });
    console.log(`[TEST 8] POST /api/set-workspace -> Status: ${setWsRes.statusCode}`);
    if (setWsRes.statusCode !== 200) throw new Error('Fallo en /api/set-workspace');
    const setWsData = JSON.parse(setWsRes.data);
    if (!setWsData.success || setWsData.workspace !== targetDir) throw new Error('Workspace no coincide tras cambio manual');
    console.log(`✓ POST /api/set-workspace verificado -> ${setWsData.workspace}`);

    // Limpiar archivo temporal de prueba
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }

    console.log('--------------------------------------------------------------');
    console.log('🎉 TODAS LAS PRUEBAS AUTOMATIZADAS PASARON SATISFACTORIAMENTE');
    console.log('--------------------------------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error en las pruebas:', err);
    process.exit(1);
  } finally {
    server.close();
  }
}

runTests();
