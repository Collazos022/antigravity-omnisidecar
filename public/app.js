// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.0.0
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM
  const fileSelect = document.getElementById('fileSelect');
  const btnRefreshFiles = document.getElementById('btnRefreshFiles');
  const btnCloseFile = document.getElementById('btnCloseFile');
  const btnToggleView = document.getElementById('btnToggleView');
  const toggleIcon = document.getElementById('toggleIcon');
  const toggleText = document.getElementById('toggleText');
  const btnSave = document.getElementById('btnSave');
  const unsavedDot = document.getElementById('unsavedDot');

  const viewEmpty = document.getElementById('viewEmpty');
  const viewCode = document.getElementById('viewCode');
  const viewPreview = document.getElementById('viewPreview');
  const viewPdf = document.getElementById('viewPdf');

  const codeEditor = document.getElementById('codeEditor');
  const highlightCode = document.getElementById('highlightCode');
  const highlightPre = document.getElementById('highlightPre');
  const lineNumbers = document.getElementById('lineNumbers');
  
  const previewFrame = document.getElementById('previewFrame');
  const previewUrlLabel = document.getElementById('previewUrlLabel');
  const btnReloadPreview = document.getElementById('btnReloadPreview');

  // Elementos PDF.js
  const pdfCanvas = document.getElementById('pdfCanvas');
  const pdfPrev = document.getElementById('pdfPrev');
  const pdfNext = document.getElementById('pdfNext');
  const pdfPageNum = document.getElementById('pdfPageNum');
  const pdfPageCount = document.getElementById('pdfPageCount');
  const pdfZoomIn = document.getElementById('pdfZoomIn');
  const pdfZoomOut = document.getElementById('pdfZoomOut');
  const pdfFitWidth = document.getElementById('pdfFitWidth');
  const pdfZoomLevel = document.getElementById('pdfZoomLevel');
  const pdfCanvasContainer = document.getElementById('pdfCanvasContainer');

  // Elementos Modal
  const confirmModal = document.getElementById('confirmModal');
  const modalBtnCancel = document.getElementById('modalBtnCancel');
  const modalBtnDiscard = document.getElementById('modalBtnDiscard');
  const modalBtnSave = document.getElementById('modalBtnSave');

  // Barra de estado
  const saveStatusIndicator = document.getElementById('saveStatusIndicator');
  const editorStatsLabel = document.getElementById('editorStatsLabel');
  const themeIndicator = document.getElementById('themeIndicator');

  // Estado local
  let currentFile = null;
  let originalContent = '';
  let isDirty = false;
  let allFiles = [];
  let currentViewMode = 'empty'; // 'empty' | 'code' | 'preview' | 'pdf'
  let pendingFileToLoad = null;

  // Estado PDF.js
  let pdfDoc = null;
  let currentPdfPage = 1;
  let pdfScale = 1.0;
  let isRenderingPdf = false;

  // Configurar worker de PDF.js si está disponible
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
  }

  // Mapa de extensiones para Prism
  const PRISM_LANG_MAP = {
    '.html': 'language-markup',
    '.htm': 'language-markup',
    '.svg': 'language-markup',
    '.css': 'language-css',
    '.js': 'language-javascript',
    '.json': 'language-json',
    '.py': 'language-python',
    '.md': 'language-markdown',
    '.txt': 'language-none'
  };

  // ==========================================================
  // SINCRONIZACIÓN DE TEMA
  // ==========================================================
  function updateThemeDisplay() {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    themeIndicator.textContent = isDark ? 'Tema: Oscuro (Antigravity)' : 'Tema: Claro (Antigravity)';
  }

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeDisplay);
  }
  updateThemeDisplay();

  // ==========================================================
  // GESTIÓN DE NÚMEROS DE LÍNEA Y RESALTADO DE SINTAXIS
  // ==========================================================
  function updateLineNumbers() {
    const lines = (codeEditor.value || '').split('\n').length;
    let numbersHtml = '';
    for (let i = 1; i <= lines; i++) {
      numbersHtml += i + '\n';
    }
    lineNumbers.textContent = numbersHtml;
  }

  function updateHighlight() {
    const code = codeEditor.value || '';
    const ext = currentFile ? (currentFile.ext || '').toLowerCase() : '';
    const langClass = PRISM_LANG_MAP[ext] || 'language-none';
    
    highlightCode.className = langClass;

    if (window.Prism && langClass !== 'language-none') {
      const langKey = langClass.replace('language-', '');
      const grammar = Prism.languages[langKey];
      if (grammar) {
        highlightCode.innerHTML = Prism.highlight(code, grammar, langKey) + '\n';
      } else {
        highlightCode.textContent = code + '\n';
      }
    } else {
      highlightCode.textContent = code + '\n';
    }

    updateLineNumbers();
    updateStats();
  }

  function updateStats() {
    if (currentViewMode === 'pdf') {
      editorStatsLabel.textContent = `Documento PDF (Pág. ${currentPdfPage}/${pdfDoc ? pdfDoc.numPages : 1})`;
      return;
    }
    if (currentViewMode === 'empty') {
      editorStatsLabel.textContent = 'Sin documento activo';
      return;
    }
    const text = codeEditor.value || '';
    const lines = text.split('\n').length;
    const chars = text.length;
    editorStatsLabel.textContent = `Líneas: ${lines} | Caracteres: ${chars}`;
  }

  codeEditor.addEventListener('scroll', () => {
    highlightPre.scrollTop = codeEditor.scrollTop;
    highlightPre.scrollLeft = codeEditor.scrollLeft;
    lineNumbers.scrollTop = codeEditor.scrollTop;
  });

  // ==========================================================
  // CARGA Y EXPLORACIÓN DE ARCHIVOS
  // ==========================================================
  async function loadFiles() {
    try {
      fileSelect.innerHTML = '<option value="" disabled selected>Cargando archivos del proyecto...</option>';
      const res = await fetch('/api/files');
      const data = await res.json();
      allFiles = data.files || [];

      fileSelect.innerHTML = '';
      if (allFiles.length === 0) {
        fileSelect.innerHTML = '<option value="" disabled selected>No se encontraron archivos admitidos</option>';
        closeDocument();
        return;
      }

      // Opción inicial en blanco
      const emptyOpt = document.createElement('option');
      emptyOpt.value = '';
      emptyOpt.textContent = '-- Seleccionar archivo del proyecto --';
      fileSelect.appendChild(emptyOpt);

      // Ordenar: HTML y PDF primero, luego CSS, JS, Python, etc.
      allFiles.sort((a, b) => {
        const order = { '.html': 1, '.pdf': 2, '.css': 3, '.js': 4, '.py': 5 };
        const orderA = order[a.ext] || 99;
        const orderB = order[b.ext] || 99;
        if (orderA !== orderB) return orderA - orderB;
        return a.relPath.localeCompare(b.relPath);
      });

      allFiles.forEach(file => {
        const opt = document.createElement('option');
        opt.value = file.fullPath;
        const icon = file.ext === '.pdf' ? '📄' : (file.ext === '.html' ? '🌐' : '💻');
        opt.textContent = `${icon} ${file.relPath}`;
        fileSelect.appendChild(opt);
      });

      if (currentFile) {
        fileSelect.value = currentFile.fullPath;
      } else {
        fileSelect.value = '';
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al cargar lista de archivos:', err);
      fileSelect.innerHTML = '<option value="" disabled selected>Error al cargar archivos</option>';
    }
  }

  // Cerrar documento actual y limpiar interfaz
  function closeDocument() {
    currentFile = null;
    originalContent = '';
    setDirty(false);
    codeEditor.value = '';
    highlightCode.textContent = '';
    lineNumbers.textContent = '1';
    fileSelect.value = '';
    previewFrame.src = 'about:blank';
    pdfDoc = null;

    btnCloseFile.style.display = 'none';
    btnToggleView.style.display = 'none';
    btnSave.style.display = 'none';

    setMode('empty');
    updateStats();
  }

  // Solicitar cargar un archivo verificando cambios pendientes
  function requestLoadFile(fileItem) {
    if (isDirty) {
      pendingFileToLoad = fileItem;
      confirmModal.style.display = 'flex';
      return;
    }
    executeLoadFile(fileItem);
  }

  // Cargar efectivamente el archivo
  async function executeLoadFile(fileItem) {
    if (!fileItem) {
      closeDocument();
      return;
    }

    currentFile = fileItem;
    fileSelect.value = fileItem.fullPath;
    btnCloseFile.style.display = 'flex';
    setDirty(false);

    const ext = (fileItem.ext || '').toLowerCase();

    // 1. Caso: Documento PDF
    if (ext === '.pdf') {
      btnSave.style.display = 'none';
      btnToggleView.style.display = 'none';
      setMode('pdf');
      loadPdfDocument(fileItem.fullPath);
      return;
    }

    // 2. Caso: Archivo de texto/código (HTML, CSS, JS, PY, JSON, etc.)
    btnSave.style.display = 'flex';
    btnToggleView.style.display = ext === '.html' ? 'flex' : 'none';

    try {
      const res = await fetch(`/api/file?path=${encodeURIComponent(fileItem.fullPath)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      originalContent = data.content;
      codeEditor.value = data.content;
      updateHighlight();

      if (currentViewMode === 'preview' && ext === '.html') {
        renderLivePreview();
      } else {
        setMode('code');
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al leer archivo:', err);
      alert('Error al leer el archivo: ' + err.message);
    }
  }

  // ==========================================================
  // RENDERIZADOR PDF NATIVO CON PDF.JS
  // ==========================================================
  async function loadPdfDocument(fullPath) {
    if (!window.pdfjsLib) {
      console.error('[Workspace Studio] pdfjsLib no está cargado');
      return;
    }

    try {
      editorStatsLabel.textContent = 'Cargando documento PDF...';
      const pdfUrl = `/api/file?path=${encodeURIComponent(fullPath)}&raw=1`;
      
      const loadingTask = pdfjsLib.getDocument({
        url: pdfUrl,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
        cMapPacked: true
      });

      pdfDoc = await loadingTask.promise;
      pdfPageCount.textContent = pdfDoc.numPages;
      currentPdfPage = 1;
      pdfScale = 1.0;
      updatePdfZoomDisplay();

      renderPdfPage(currentPdfPage);
    } catch (err) {
      console.error('[Workspace Studio] Error al renderizar PDF:', err);
      editorStatsLabel.textContent = 'Error al abrir PDF';
    }
  }

  async function renderPdfPage(pageNumber) {
    if (!pdfDoc || isRenderingPdf) return;
    isRenderingPdf = true;

    try {
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: pdfScale });

      const context = pdfCanvas.getContext('2d');
      pdfCanvas.height = viewport.height;
      pdfCanvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;

      currentPdfPage = pageNumber;
      pdfPageNum.textContent = pageNumber;
      pdfPrev.disabled = (pageNumber <= 1);
      pdfNext.disabled = (pageNumber >= pdfDoc.numPages);

      updateStats();
    } catch (err) {
      console.error('[Workspace Studio] Error en render de página:', err);
    } finally {
      isRenderingPdf = false;
    }
  }

  function updatePdfZoomDisplay() {
    pdfZoomLevel.textContent = `${Math.round(pdfScale * 100)}%`;
  }

  pdfPrev.addEventListener('click', () => {
    if (currentPdfPage > 1) {
      renderPdfPage(currentPdfPage - 1);
    }
  });

  pdfNext.addEventListener('click', () => {
    if (pdfDoc && currentPdfPage < pdfDoc.numPages) {
      renderPdfPage(currentPdfPage + 1);
    }
  });

  pdfZoomIn.addEventListener('click', () => {
    if (pdfScale < 3.0) {
      pdfScale += 0.2;
      updatePdfZoomDisplay();
      renderPdfPage(currentPdfPage);
    }
  });

  pdfZoomOut.addEventListener('click', () => {
    if (pdfScale > 0.4) {
      pdfScale -= 0.2;
      updatePdfZoomDisplay();
      renderPdfPage(currentPdfPage);
    }
  });

  pdfFitWidth.addEventListener('click', () => {
    if (!pdfDoc) return;
    pdfDoc.getPage(currentPdfPage).then(page => {
      const containerWidth = pdfCanvasContainer.clientWidth - 48;
      const unscaledViewport = page.getViewport({ scale: 1.0 });
      pdfScale = Math.max(0.4, Math.min(2.5, containerWidth / unscaledViewport.width));
      updatePdfZoomDisplay();
      renderPdfPage(currentPdfPage);
    });
  });

  // ==========================================================
  // CAMBIO DINÁMICO DE MODO (CÓDIGO <-> VISTA WEB / PDF / EMPTY)
  // ==========================================================
  function setMode(mode) {
    currentViewMode = mode;

    viewEmpty.classList.remove('active');
    viewCode.classList.remove('active');
    viewPreview.classList.remove('active');
    viewPdf.classList.remove('active');
    btnToggleView.classList.remove('active-preview');

    if (mode === 'empty') {
      viewEmpty.classList.add('active');
    } else if (mode === 'code') {
      viewCode.classList.add('active');
      toggleIcon.textContent = '🌐';
      toggleText.textContent = 'Vista web';
      btnToggleView.title = 'Cambiar a vista en navegador';
      setTimeout(() => codeEditor.focus(), 50);
    } else if (mode === 'preview') {
      viewPreview.classList.add('active');
      btnToggleView.classList.add('active-preview');
      toggleIcon.textContent = '💻';
      toggleText.textContent = 'Ver código';
      btnToggleView.title = 'Regresar al editor de código';
      renderLivePreview();
    } else if (mode === 'pdf') {
      viewPdf.classList.add('active');
    }

    updateStats();
  }

  function toggleView() {
    if (currentViewMode === 'code') {
      setMode('preview');
    } else if (currentViewMode === 'preview') {
      setMode('code');
    }
  }

  btnToggleView.addEventListener('click', toggleView);

  function renderLivePreview() {
    if (!currentFile || currentFile.ext !== '.html') return;
    previewUrlLabel.textContent = `🌐 Vista en vivo: ${currentFile.relPath}`;
    previewFrame.src = `/live-view?path=${encodeURIComponent(currentFile.fullPath)}`;
  }

  btnReloadPreview.addEventListener('click', () => {
    if (previewFrame.src) {
      previewFrame.src = previewFrame.src;
    }
  });

  // ==========================================================
  // GUARDAR ARCHIVO
  // ==========================================================
  function setDirty(dirty) {
    isDirty = dirty;
    if (dirty) {
      btnSave.classList.add('is-dirty');
      unsavedDot.style.display = 'block';
      saveStatusIndicator.textContent = '● Modificado (sin guardar)';
      saveStatusIndicator.className = 'status-dirty';
    } else {
      btnSave.classList.remove('is-dirty');
      unsavedDot.style.display = 'none';
      saveStatusIndicator.textContent = '✓ Sincronizado';
      saveStatusIndicator.className = 'status-clean';
    }
  }

  async function saveCurrentFile() {
    if (!currentFile || currentFile.ext === '.pdf') return;

    const contentToSave = codeEditor.value;
    saveStatusIndicator.textContent = 'Guardando...';

    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: currentFile.fullPath,
          content: contentToSave
        })
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Fallo desconocido al guardar');
      }

      originalContent = contentToSave;
      setDirty(false);
      saveStatusIndicator.textContent = '✓ Guardado con éxito';
      saveStatusIndicator.className = 'status-clean';

      btnSave.style.transform = 'scale(0.9)';
      setTimeout(() => { btnSave.style.transform = ''; }, 150);
      return true;
    } catch (err) {
      console.error('[Workspace Studio] Error al guardar archivo:', err);
      saveStatusIndicator.textContent = '✗ Error al guardar';
      saveStatusIndicator.className = 'status-dirty';
      alert('No se pudo guardar el archivo: ' + err.message);
      return false;
    }
  }

  btnSave.addEventListener('click', saveCurrentFile);

  // ==========================================================
  // MODAL DE CONFIRMACIÓN DE CAMBIOS PENDIENTES
  // ==========================================================
  modalBtnCancel.addEventListener('click', () => {
    confirmModal.style.display = 'none';
    pendingFileToLoad = null;
    if (currentFile) {
      fileSelect.value = currentFile.fullPath;
    }
  });

  modalBtnDiscard.addEventListener('click', () => {
    confirmModal.style.display = 'none';
    setDirty(false);
    const target = pendingFileToLoad;
    pendingFileToLoad = null;
    executeLoadFile(target);
  });

  modalBtnSave.addEventListener('click', async () => {
    const saved = await saveCurrentFile();
    if (saved) {
      confirmModal.style.display = 'none';
      const target = pendingFileToLoad;
      pendingFileToLoad = null;
      executeLoadFile(target);
    }
  });

  // Botón cerrar documento actual
  btnCloseFile.addEventListener('click', () => {
    if (isDirty) {
      pendingFileToLoad = null; // null significa cerrar
      confirmModal.style.display = 'flex';
      return;
    }
    closeDocument();
  });

  // ==========================================================
  // DETECCIÓN DE CAMBIOS Y ATAJOS ESTILO VS CODE
  // ==========================================================
  codeEditor.addEventListener('input', () => {
    updateHighlight();
    const hasChanged = codeEditor.value !== originalContent;
    setDirty(hasChanged);
  });

  codeEditor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      const value = codeEditor.value;
      const indentSize = (currentFile && currentFile.ext === '.py') ? 4 : 2;
      const indentStr = ' '.repeat(indentSize);

      if (!e.shiftKey) {
        if (start === end) {
          codeEditor.value = value.substring(0, start) + indentStr + value.substring(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = start + indentSize;
        } else {
          const startLineIndex = value.lastIndexOf('\n', start - 1) + 1;
          const endLineIndex = value.indexOf('\n', end);
          const endPos = endLineIndex === -1 ? value.length : endLineIndex;
          const selectedText = value.substring(startLineIndex, endPos);
          const indentedText = selectedText.split('\n').map(line => indentStr + line).join('\n');
          codeEditor.value = value.substring(0, startLineIndex) + indentedText + value.substring(endPos);
          codeEditor.selectionStart = start + indentSize;
          codeEditor.selectionEnd = end + (indentedText.length - selectedText.length);
        }
      } else {
        const startLineIndex = value.lastIndexOf('\n', start - 1) + 1;
        const endLineIndex = value.indexOf('\n', end);
        const endPos = endLineIndex === -1 ? value.length : endLineIndex;
        const selectedText = value.substring(startLineIndex, endPos);
        const unindentedText = selectedText.split('\n').map(line => {
          if (line.startsWith(indentStr)) return line.substring(indentSize);
          if (line.startsWith(' ')) return line.replace(/^ +/, '');
          return line;
        }).join('\n');
        codeEditor.value = value.substring(0, startLineIndex) + unindentedText + value.substring(endPos);
        codeEditor.selectionStart = Math.max(startLineIndex, start - indentSize);
        codeEditor.selectionEnd = Math.max(startLineIndex, end - (selectedText.length - unindentedText.length));
      }

      updateHighlight();
      setDirty(codeEditor.value !== originalContent);
      return;
    }

    if (e.key === 'Enter') {
      const start = codeEditor.selectionStart;
      const value = codeEditor.value;
      const lastLineStart = value.lastIndexOf('\n', start - 1) + 1;
      const lastLine = value.substring(lastLineStart, start);
      const matchIndent = lastLine.match(/^[ \t]+/);
      if (matchIndent) {
        e.preventDefault();
        const indent = matchIndent[0];
        codeEditor.value = value.substring(0, start) + '\n' + indent + value.substring(start);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 1 + indent.length;
        updateHighlight();
        setDirty(codeEditor.value !== originalContent);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
    }
  });

  fileSelect.addEventListener('change', () => {
    const selectedPath = fileSelect.value;
    if (!selectedPath) {
      if (isDirty) {
        pendingFileToLoad = null;
        confirmModal.style.display = 'flex';
      } else {
        closeDocument();
      }
      return;
    }
    const item = allFiles.find(f => f.fullPath === selectedPath);
    if (item) {
      requestLoadFile(item);
    }
  });

  btnRefreshFiles.addEventListener('click', loadFiles);

  // ==========================================================
  // DESCARTAR CAMBIOS AL OCULTAR O CERRAR EL PANEL
  // ==========================================================
  document.addEventListener('visibilitychange', () => {
    // Si la pestaña de Antigravity se oculta o se cierra, descartar modificaciones no guardadas
    if (document.hidden && isDirty && currentFile) {
      codeEditor.value = originalContent;
      setDirty(false);
      updateHighlight();
    }
  });

  window.addEventListener('beforeunload', () => {
    if (isDirty && currentFile) {
      codeEditor.value = originalContent;
      setDirty(false);
    }
  });

  // Inicialización limpia
  loadFiles();
});
