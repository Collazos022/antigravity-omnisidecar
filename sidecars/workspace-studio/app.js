// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.0.0
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM de cabecera
  const btnRefreshFiles = document.getElementById('btnRefreshFiles');
  const btnCloseFile = document.getElementById('btnCloseFile');
  const fileHeaderDivider = document.getElementById('fileHeaderDivider');
  const breadcrumbContent = document.getElementById('breadcrumbContent');
  const breadcrumbDisplay = document.getElementById('breadcrumbDisplay');
  const dirtyIndicator = document.getElementById('dirtyIndicator');
  
  const btnToggleView = document.getElementById('btnToggleView');
  const toggleIconSlot = document.getElementById('toggleIconSlot');
  const btnSave = document.getElementById('btnSave');
  const unsavedDot = document.getElementById('unsavedDot');
  const btnToggleExplorer = document.getElementById('btnToggleExplorer');

  // Panel lateral de archivos (Workspace Explorer)
  const workspaceExplorerSidebar = document.getElementById('workspaceExplorerSidebar');
  const explorerTitle = document.getElementById('explorerTitle');
  const explorerFileList = document.getElementById('explorerFileList');

  // Vistas principales
  const viewEmpty = document.getElementById('viewEmpty');
  const viewCode = document.getElementById('viewCode');
  const viewPreview = document.getElementById('viewPreview');
  const viewPdf = document.getElementById('viewPdf');

  // Editor de código
  const codeEditor = document.getElementById('codeEditor');
  const highlightCode = document.getElementById('highlightCode');
  const highlightPre = document.getElementById('highlightPre');
  const lineNumbers = document.getElementById('lineNumbers');
  
  // Vista previa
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

  // Modal de confirmación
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
  let currentWorkspaceName = 'Workspace';

  // Estado PDF.js
  let pdfDoc = null;
  let currentPdfPage = 1;
  let pdfScale = 1.0;
  let isRenderingPdf = false;

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
  }

  // ==========================================================
  // BIBLIOTECA DE ICONOS OFICIALES DE ANTIGRAVITY / VS CODE
  // ==========================================================
  function getFileIconSvg(ext) {
    const e = (ext || '').toLowerCase();

    // 1. HTML / HTM (Icono </> naranja oficial como en la captura openFile)
    if (e === '.html' || e === '.htm') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#e44d26">
          <path d="M4.854 4.146a.5.5 0 0 1 0 .708L1.707 8l3.147 3.146a.5.5 0 0 1-.708.708l-3.5-3.5a.5.5 0 0 1 0-.708l3.5-3.5a.5.5 0 0 1 .708 0zm6.292 0a.5.5 0 0 0 0 .708L14.293 8l-3.147 3.146a.5.5 0 0 0 .708.708l3.5-3.5a.5.5 0 0 0 0-.708l-3.5-3.5a.5.5 0 0 0-.708 0zM7.5 3h1l-2 10h-1l2-10z"/>
        </svg>
      `;
    }

    // 2. CSS (Escudo / símbolo azul)
    if (e === '.css') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#42a5f5">
          <path fill-rule="evenodd" d="M2.5 1.5L3.7 13.5 8 15l4.3-1.5 1.2-12H2.5zm8.9 3.2l-.2 1.6H5.4l.2 1.5h5.5l-.5 4.8-2.6.8-2.6-.8-.2-2.4h1.5l.1 1.2 1.2.4 1.2-.4.2-2.1H4l-.5-4.6h7.9z"/>
        </svg>
      `;
    }

    // 3. JavaScript (JS amarillo)
    if (e === '.js') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14">
          <rect width="16" height="16" rx="2" fill="#f7df1e"/>
          <path fill="#000" d="M4 11.5c.5.4 1.1.7 1.8.7 1 0 1.6-.5 1.6-1.5v-4.7H6v4.6c0 .4-.2.6-.6.6-.3 0-.6-.1-.8-.3l-.6.6zm4.9-.8c.5.3 1.1.6 1.8.6.9 0 1.5-.4 1.5-1.1 0-.7-.5-.9-1.3-1.3-1.1-.4-1.7-1.7-1.9 0-1.1.9-1.9 2.2-1.9.7 0 1.3.2 1.7.5l-.4.9c-.3-.3-.8-.4-1.3-.4-.7 0-1.2.4-1.2.9 0 .5.4.8 1.2 1.1 1.1.5 1.9 1 1.9 2 0 1.2-.9 2-2.5 2-.8 0-1.5-.3-2-.7l.5-.8z"/>
        </svg>
      `;
    }

    // 4. Python (Serpientes azul y amarilla oficiales)
    if (e === '.py') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path fill="#3776ab" d="M8 1.3c-2.1 0-3.4.5-3.4 1.5v1.2h3.5v.5H3c-1.3 0-2.3 1-2.3 2.5 0 1.5.9 2.5 2.3 2.5h.9v-1.1c0-1.4 1.1-2.5 2.5-2.5h3.4c1.1 0 2-.9 2-2V2.8C11.8 1.8 10.4 1.3 8 1.3zm-1 1c.3 0 .6.3.6.6s-.3.6-.6.6-.6-.3-.6-.6.3-.6.6-.6z"/>
          <path fill="#ffd343" d="M8 14.7c2.1 0 3.4-.5 3.4-1.5V12H7.9v-.5H13c1.3 0 2.3-1 2.3-2.5 0-1.5-.9-2.5-2.3-2.5h-.9v1.1c0 1.4-1.1 2.5-2.5 2.5H6.2c-1.1 0-2 .9-2 2v1.6c0 1 1.4 1.5 3.8 1.5zm1-1c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6z"/>
        </svg>
      `;
    }

    // 5. PDF (Documento PDF rojo oficial)
    if (e === '.pdf') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#e53935">
          <path fill-rule="evenodd" d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2zM5.5 8h1.2c.7 0 1.1.3 1.1.9 0 .6-.4.9-1.1.9H6.3v1.2H5.5V8zm.8 1.2h.4c.3 0 .5-.1.5-.3s-.2-.3-.5-.3h-.4v.6zm2.7-1.2h1.2c.8 0 1.3.4 1.3 1.5 0 1.1-.5 1.5-1.3 1.5H9V8zm.8 2.4h.4c.4 0 .7-.2.7-.9s-.3-.9-.7-.9h-.4v1.8z"/>
        </svg>
      `;
    }

    // 6. JSON (Llaves doradas)
    if (e === '.json') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#cbcb41">
          <path d="M4 2h1.5v1.5H4v3c0 .8-.7 1.5-1.5 1.5.8 0 1.5.7 1.5 1.5v3h1.5V14H4c-.8 0-1.5-.7-1.5-1.5v-2.3c0-.4-.3-.7-.7-.7v-1c.4 0 .7-.3.7-.7V3.5C2.5 2.7 3.2 2 4 2zm8 0c.8 0 1.5.7 1.5 1.5v2.3c0 .4.3.7.7.7v1c-.4 0-.7.3-.7.7v2.3c0 .8-.7 1.5-1.5 1.5h-1.5v-1.5H12v-3c0-.8.7-1.5 1.5-1.5-.8 0-1.5-.7-1.5-1.5v-3H10.5V2H12z"/>
        </svg>
      `;
    }

    // 7. Markdown (Icono M y flecha)
    if (e === '.md') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#42a5f5">
          <path fill-rule="evenodd" d="M1 3.5A1.5 1.5 0 0 1 2.5 2h11A1.5 1.5 0 0 1 15 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 12.5v-9zM2.5 3a.5.5 0 0 0-.5.5v9a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-11zM3 11V5h1.5l1.5 2 1.5-2H9v6H7.5V7.5L6 9.5 4.5 7.5V11H3zm8-2.5V5h1.5v3.5H14L12 11 10 8.5h1z"/>
        </svg>
      `;
    }

    // 8. Imágenes (.png, .jpg, .svg)
    if (e === '.png' || e === '.jpg' || e === '.svg') {
      return `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="#b39ddb">
          <path fill-rule="evenodd" d="M14 2H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1zM2 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2H2zm11 11H3l3.5-4.5 2.5 3 2-2.5 2 4zm-7.5-6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>
        </svg>
      `;
    }

    // 9. Genérico / Texto
    return `
      <svg viewBox="0 0 16 16" width="14" height="14" fill="#90a4ae">
        <path fill-rule="evenodd" d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2zM5 8h6v1H5V8zm0 2h6v1H5v-1z"/>
      </svg>
    `;
  }

  // ==========================================================
  // RENDERIZADO DE RUTA ESTILO OPENFILE (c: › Users › ... › </> file.ext)
  // ==========================================================
  function updateBreadcrumbRoute(fileItem) {
    if (!fileItem) {
      breadcrumbContent.innerHTML = '<span class="path-filename">Ningún archivo abierto</span>';
      breadcrumbDisplay.setAttribute('data-tooltip', 'Ningún archivo abierto');
      dirtyIndicator.style.display = 'none';
      btnCloseFile.style.display = 'none';
      fileHeaderDivider.style.display = 'none';
      return;
    }

    const fullPath = fileItem.fullPath || '';
    const normalized = fullPath.replace(/\//g, '\\');
    const parts = normalized.split('\\').filter(Boolean);

    if (parts.length === 0) {
      breadcrumbContent.innerHTML = `<span class="path-filename">${fileItem.name}</span>`;
      return;
    }

    const fileName = parts[parts.length - 1];
    const dirSegments = parts.slice(0, parts.length - 1);

    let html = '';
    dirSegments.forEach(seg => {
      html += `<span class="breadcrumb-segment">${seg}</span><span class="breadcrumb-sep">›</span>`;
    });

    const iconSvg = getFileIconSvg(fileItem.ext);
    html += `
      <span class="file-icon-slot">${iconSvg}</span>
      <span class="path-filename">${fileName}</span>
    `;

    breadcrumbContent.innerHTML = html;
    breadcrumbDisplay.setAttribute('data-tooltip', fullPath);
    btnCloseFile.style.display = 'flex';
    fileHeaderDivider.style.display = 'block';
  }

  // ==========================================================
  // RENDERIZADO DEL PANEL LATERAL DE ARCHIVOS (WORKSPACE EXPLORER)
  // ==========================================================
  function renderFileExplorer() {
    explorerFileList.innerHTML = '';
    if (allFiles.length === 0) {
      explorerFileList.innerHTML = '<div style="padding: 10px; font-size: 11px; color: var(--text-muted);">No hay archivos en el proyecto</div>';
      return;
    }

    allFiles.forEach(file => {
      const item = document.createElement('div');
      item.className = 'explorer-item';
      if (currentFile && currentFile.fullPath === file.fullPath) {
        item.classList.add('active');
      }

      const iconSvg = getFileIconSvg(file.ext);
      item.innerHTML = `
        <span class="explorer-item-icon">${iconSvg}</span>
        <span class="explorer-item-name" title="${file.fullPath}">${file.name}</span>
      `;

      item.addEventListener('click', () => {
        requestLoadFile(file);
      });

      explorerFileList.appendChild(item);
    });
  }

  // Alternar visibilidad del panel lateral de archivos
  btnToggleExplorer.addEventListener('click', () => {
    const isCollapsed = workspaceExplorerSidebar.classList.toggle('collapsed');
    btnToggleExplorer.classList.toggle('active', !isCollapsed);
  });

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
      const res = await fetch('/api/files');
      const data = await res.json();
      allFiles = data.files || [];

      if (data.workspace) {
        const parts = data.workspace.replace(/\//g, '\\').split('\\').filter(Boolean);
        if (parts.length > 0) {
          currentWorkspaceName = parts[parts.length - 1];
          explorerTitle.textContent = `${currentWorkspaceName} ▾`;
        }
      }

      // Ordenar: HTML primero, luego PDF, CSS, JS, Python, etc.
      allFiles.sort((a, b) => {
        const order = { '.html': 1, '.pdf': 2, '.css': 3, '.js': 4, '.py': 5 };
        const orderA = order[a.ext] || 99;
        const orderB = order[b.ext] || 99;
        if (orderA !== orderB) return orderA - orderB;
        return a.relPath.localeCompare(b.relPath);
      });

      renderFileExplorer();

      // Si no hay archivo abierto pero hay archivos disponibles, abrir el primero
      if (!currentFile && allFiles.length > 0) {
        executeLoadFile(allFiles[0]);
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al cargar lista de archivos:', err);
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
    previewFrame.src = 'about:blank';
    pdfDoc = null;

    btnToggleView.style.display = 'none';
    btnSave.style.display = 'none';

    updateBreadcrumbRoute(null);
    renderFileExplorer();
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
    setDirty(false);
    updateBreadcrumbRoute(fileItem);
    renderFileExplorer();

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
      btnToggleView.setAttribute('data-tooltip', 'Vista previa en navegador');
      toggleIconSlot.innerHTML = `
        <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M1 2.5a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-11zM2 3v2h12V3H2zm0 3v7h12V6H2zm3 2a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2.5a.5.5 0 0 0 0 1h4a.5.5 0 0 0 0-1H5z"/>
        </svg>
      `;
      setTimeout(() => codeEditor.focus(), 50);
    } else if (mode === 'preview') {
      viewPreview.classList.add('active');
      btnToggleView.classList.add('active-preview');
      btnToggleView.setAttribute('data-tooltip', 'Ver código');
      toggleIconSlot.innerHTML = `
        <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M4.854 4.146a.5.5 0 0 1 0 .708L1.707 8l3.147 3.146a.5.5 0 0 1-.708.708l-3.5-3.5a.5.5 0 0 1 0-.708l3.5-3.5a.5.5 0 0 1 .708 0zm6.292 0a.5.5 0 0 0 0 .708L14.293 8l-3.147 3.146a.5.5 0 0 0 .708.708l3.5-3.5a.5.5 0 0 0 0-.708l-3.5-3.5a.5.5 0 0 0-.708 0zm-4.72 9.47l3-11 .948.258-3 11-.948-.258z"/>
        </svg>
      `;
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
      unsavedDot.style.display = 'block';
      dirtyIndicator.style.display = 'inline';
      saveStatusIndicator.textContent = '● Modificado (sin guardar)';
      saveStatusIndicator.className = 'status-dirty';
    } else {
      unsavedDot.style.display = 'none';
      dirtyIndicator.style.display = 'none';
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

      btnSave.style.transform = 'scale(0.85)';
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

  // Botón cerrar documento actual (al inicio de la barra junto al logo)
  btnCloseFile.addEventListener('click', () => {
    if (isDirty) {
      pendingFileToLoad = null;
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

  btnRefreshFiles.addEventListener('click', loadFiles);

  // ==========================================================
  // DESCARTAR CAMBIOS AL OCULTAR O CERRAR EL PANEL
  // ==========================================================
  document.addEventListener('visibilitychange', () => {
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
