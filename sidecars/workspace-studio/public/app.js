// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.3.6
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM de cabecera
  const btnRefreshFiles = document.getElementById('btnRefreshFiles');
  const btnCloseFile = document.getElementById('btnCloseFile');
  const fileHeaderDivider = document.getElementById('fileHeaderDivider');
  const breadcrumbContent = document.getElementById('breadcrumbContent');
  const breadcrumbDisplay = document.getElementById('breadcrumbDisplay');
  const dirtyIndicator = document.getElementById('dirtyIndicator');
  
  // Acciones rápidas (estilo openFile de Antigravity)
  const btnSearch = document.getElementById('btnSearch');
  const btnCopyContent = document.getElementById('btnCopyContent');
  const btnCopyPath = document.getElementById('btnCopyPath');
  const btnShowInExplorer = document.getElementById('btnShowInExplorer');
  const btnFormatTable = document.getElementById('btnFormatTable');
  const actionSubDivider = document.getElementById('actionSubDivider');

  // Elementos de búsqueda flotante
  const editorSearchBox = document.getElementById('editorSearchBox');
  const searchInput = document.getElementById('searchInput');
  const searchMatchesCount = document.getElementById('searchMatchesCount');
  const btnSearchPrev = document.getElementById('btnSearchPrev');
  const btnSearchNext = document.getElementById('btnSearchNext');
  const btnCloseSearch = document.getElementById('btnCloseSearch');

  // Notificación Toast
  const studioToast = document.getElementById('studioToast');
  
  const btnToggleView = document.getElementById('btnToggleView');
  const toggleIconSlot = document.getElementById('toggleIconSlot');
  const btnSave = document.getElementById('btnSave');
  const unsavedDot = document.getElementById('unsavedDot');
  const btnToggleExplorer = document.getElementById('btnToggleExplorer');

  // Panel lateral de archivos (Workspace Explorer) y Divisor Redimensionable
  const workspaceExplorerSidebar = document.getElementById('workspaceExplorerSidebar');
  const sidebarResizer = document.getElementById('sidebarResizer');
  const explorerTitle = document.getElementById('explorerTitle');
  const btnChangeWorkspace = document.getElementById('btnChangeWorkspace');
  const explorerFileList = document.getElementById('explorerFileList');

  // Modal de Selección y Cambio de Workspace
  const workspaceModal = document.getElementById('workspaceModal');
  const btnWorkspaceModalClose = document.getElementById('btnWorkspaceModalClose');
  const workspaceCurrentPath = document.getElementById('workspaceCurrentPath');
  const workspacePathInput = document.getElementById('workspacePathInput');
  const btnWorkspaceApply = document.getElementById('btnWorkspaceApply');
  const recentWorkspacesList = document.getElementById('recentWorkspacesList');

  // Vistas principales
  const viewEmpty = document.getElementById('viewEmpty');
  const viewCode = document.getElementById('viewCode');
  const viewPreview = document.getElementById('viewPreview');
  const viewMarkdownPreview = document.getElementById('viewMarkdownPreview');
  const markdownPreviewBody = document.getElementById('markdownPreviewBody');
  const btnReloadMdPreview = document.getElementById('btnReloadMdPreview');
  const viewPdf = document.getElementById('viewPdf');
  const viewImage = document.getElementById('viewImage');

  // Elementos del Visor de Imágenes
  const imageDimBadge = document.getElementById('imageDimBadge');
  const imageSizeBadge = document.getElementById('imageSizeBadge');
  const viewerImage = document.getElementById('viewerImage');
  const imageZoomLevel = document.getElementById('imageZoomLevel');
  const btnImageZoomOut = document.getElementById('btnImageZoomOut');
  const btnImageZoomIn = document.getElementById('btnImageZoomIn');
  const btnImageZoomReset = document.getElementById('btnImageZoomReset');
  const btnImageZoomFit = document.getElementById('btnImageZoomFit');
  const imageCanvasViewport = document.getElementById('imageCanvasViewport');
  const imageCheckerBackdrop = document.getElementById('imageCheckerBackdrop');
  const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.bmp', '.avif']);

  // Contenedor del Editor CodeMirror 6
  const cmEditorMount = document.getElementById('cmEditorMount');
  let cmView = null;
  
  // Vista previa HTML
  const previewFrame = document.getElementById('previewFrame');
  const previewUrlLabel = document.getElementById('previewUrlLabel');
  const btnReloadPreview = document.getElementById('btnReloadPreview');

  // Elementos PDF.js y Suite de Edición con PDF-Lib
  const pdfCanvas = document.getElementById('pdfCanvas');
  const pdfCanvasWrapper = document.getElementById('pdfCanvasWrapper');
  const pdfAnnotationLayer = document.getElementById('pdfAnnotationLayer');
  const pdfPrev = document.getElementById('pdfPrev');
  const pdfNext = document.getElementById('pdfNext');
  const pdfPageNum = document.getElementById('pdfPageNum');
  const pdfPageCount = document.getElementById('pdfPageCount');
  const pdfZoomIn = document.getElementById('pdfZoomIn');
  const pdfZoomOut = document.getElementById('pdfZoomOut');
  const pdfFitWidth = document.getElementById('pdfFitWidth');
  const pdfZoomLevel = document.getElementById('pdfZoomLevel');
  const pdfCanvasContainer = document.getElementById('pdfCanvasContainer');

  // Herramientas de Edición PDF
  const btnPdfToolSelect = document.getElementById('btnPdfToolSelect');
  const btnPdfToolText = document.getElementById('btnPdfToolText');
  const btnPdfToolWhiteout = document.getElementById('btnPdfToolWhiteout');
  const btnPdfToolRect = document.getElementById('btnPdfToolRect');
  const btnPdfToolHighlight = document.getElementById('btnPdfToolHighlight');
  const btnPdfToolSign = document.getElementById('btnPdfToolSign');
  const pdfSignInput = document.getElementById('pdfSignInput');
  const pdfFontSizeSelect = document.getElementById('pdfFontSizeSelect');
  const pdfColorPicker = document.getElementById('pdfColorPicker');
  const btnPdfDeleteAnnotation = document.getElementById('btnPdfDeleteAnnotation');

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
  let workspaceTree = [];
  let currentWorkspacePath = '';
  const expandedFolders = new Set();
  let defaultFoldersInitialized = false;
  let currentViewMode = 'empty'; // 'empty' | 'code' | 'preview' | 'markdown' | 'pdf'
  let pendingFileToLoad = null;
  let currentWorkspaceName = 'Workspace';

  // Estado de edición de documentos PDF
  let pdfRawBytes = null;
  let currentPagePdfWidth = 612;
  let currentPagePdfHeight = 792;
  let currentPdfTool = 'select'; // 'select' | 'text' | 'whiteout' | 'rect' | 'highlight' | 'sign'
  let annotationsByPage = {}; // { [pageNum]: Array<Annotation> }
  let deletedBoxesByPage = {}; // { [pageNum]: Array<Box> }
  let currentRenderTask = null;
  let selectedAnnotation = null;
  let isDrawingPdfBox = false;
  let drawBoxStart = { x: 0, y: 0 };
  let tempDrawBoxEl = null;
  let isDraggingAnnotation = false;
  let dragStartInfo = null;
  let isResizingAnnotation = false;
  let resizeStartInfo = null;

  // Inicializar CodeMirror 6
  function initCodeMirror() {
    if (!window.CodeMirror6 || cmView) return;
    try {
      cmView = window.CodeMirror6.createEditor({
        parent: cmEditorMount,
        doc: '',
        ext: '.txt',
        onChange: (newDoc) => {
          setDirty(newDoc !== originalContent);
          updateStats();
        },
        onSave: () => {
          saveCurrentFile();
        }
      });
    } catch (err) {
      console.error('[Workspace Studio] Error al inicializar CodeMirror 6:', err);
    }
  }

  // Estado PDF.js
  let pdfDoc = null;
  let currentPdfPage = 1;
  let pdfScale = 1.0;
  let isRenderingPdf = false;

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
  }

  // ==========================================================
  // BIBLIOTECA DE ICONOS OFICIALES DE SETI UI & ANTIGRAVITY
  // Basado en vs-seti-icon-theme y la fuente seti.woff
  // ==========================================================
  function getSetiIconHtml(filename, ext) {
    const fn = (filename || '').toLowerCase();
    const e = (ext || (filename ? '.' + filename.split('.').pop() : '')).toLowerCase();

    // 1. Coincidencias específicas por nombre de archivo
    if (fn === 'readme.md' || fn === 'readme.txt' || fn === 'readme') {
      return '<span class="seti-icon" style="color: #519aba;">\uE04D</span>'; // _info
    }
    if (fn === 'changelog.md' || fn === 'changelog.txt' || fn === 'changelog') {
      return '<span class="seti-icon" style="color: #519aba;">\uE012</span>'; // _clock
    }
    if (fn.startsWith('license') || fn.startsWith('licence')) {
      return '<span class="seti-icon" style="color: #cbcb41;">\uE05A</span>'; // _license
    }
    if (fn === 'package.json' || fn === 'tsconfig.json') {
      return '<span class="seti-icon" style="color: #cbcb41;">\uE055</span>'; // _json
    }
    if (fn === '.gitignore' || fn === '.git') {
      return '<span class="seti-icon" style="color: #e37933;">\uE034</span>'; // _git
    }

    // 2. Coincidencias por extensión (vs-seti-icon-theme oficial)
    switch (e) {
      case '.html':
      case '.htm':
        return '<span class="seti-icon" style="color: #e37933;">\uE048</span>'; // _html_3 (<> naranja oficial Antigravity)
      case '.css':
      case '.scss':
      case '.less':
        return '<span class="seti-icon" style="color: #519aba;">\uE01D</span>'; // _css (azul)
      case '.js':
      case '.mjs':
      case '.cjs':
        return '<span class="seti-icon" style="color: #cbcb41;">\uE051</span>'; // _javascript (amarillo)
      case '.ts':
        return '<span class="seti-icon" style="color: #519aba;">\uE099</span>'; // _typescript
      case '.py':
        return '<span class="seti-icon" style="color: #519aba;">\uE07B</span>'; // _python (azul serpiente)
      case '.pdf':
        return '<span class="seti-icon" style="color: #cc3e44;">\uE06D</span>'; // _pdf (rojo)
      case '.json':
        return '<span class="seti-icon" style="color: #cbcb41;">\uE055</span>'; // _json
      case '.md':
      case '.markdown':
        return '<span class="seti-icon" style="color: #519aba;">\uE060</span>'; // _markdown
      case '.svg':
        return '<span class="seti-icon" style="color: #a074c4;">\uE091</span>'; // _svg
      case '.png':
      case '.jpg':
      case '.jpeg':
      case '.gif':
      case '.webp':
      case '.ico':
      case '.bmp':
        return '<span class="seti-icon" style="color: #a074c4;">\uE04C</span>'; // _image (morado)
      case '.zip':
      case '.tar':
      case '.gz':
      case '.7z':
      case '.rar':
        return '<span class="seti-icon" style="color: #6d8086;">\uE0A9</span>'; // _zip_1
      case '.xml':
        return '<span class="seti-icon" style="color: #e37933;">\uE0A5</span>'; // _xml
      case '.yaml':
      case '.yml':
        return '<span class="seti-icon" style="color: #a074c4;">\uE0A7</span>'; // _yml
      case '.sh':
      case '.bash':
      case '.zsh':
        return '<span class="seti-icon" style="color: #8dc149;">\uE089</span>'; // _shell
      case '.sql':
        return '<span class="seti-icon" style="color: #f55385;">\uE022</span>'; // _db
      case '.txt':
      case '.log':
      case '.conf':
      case '.ini':
        return '<span class="seti-icon" style="color: #6d8086;">\uE019</span>'; // _config
      default:
        return '<i class="codicon codicon-file" style="color: #d4d7d6;"></i>';
    }
  }

  // ==========================================================
  // RENDERIZADO DEL NOMBRE DEL ARCHIVO EN CABECERA (SOLO NOMBRE E ICONO)
  // ==========================================================
  function updateBreadcrumbRoute(fileItem) {
    if (!fileItem) {
      breadcrumbContent.innerHTML = '<span class="path-filename">Ningún archivo abierto</span>';
      breadcrumbDisplay.setAttribute('data-tooltip', 'Ningún archivo abierto');
      dirtyIndicator.style.display = 'none';
      btnCloseFile.style.display = 'none';
      btnSave.style.display = 'none';
      fileHeaderDivider.style.display = 'none';
      return;
    }

    const fullPath = fileItem.fullPath || '';
    const iconHtml = getSetiIconHtml(fileItem.name, fileItem.ext);
    
    // Solo el icono de Seti y el nombre del archivo activo
    breadcrumbContent.innerHTML = `
      <span class="file-icon-slot">${iconHtml}</span>
      <span class="path-filename">${fileItem.name}</span>
    `;

    breadcrumbDisplay.setAttribute('data-tooltip', fullPath);
    btnCloseFile.style.display = 'flex';
    fileHeaderDivider.style.display = 'block';
  }

  // ==========================================================
  // ÁRBOL JERÁRQUICO DE CARPETAS Y ARCHIVOS (TOGGLE SIDEBAR)
  // ==========================================================
  function renderTreeNode(node, container, level = 0) {
    const isFolder = node.type === 'folder';
    const nodeEl = document.createElement('div');
    nodeEl.className = 'tree-node';

    const rowEl = document.createElement('div');
    rowEl.className = 'tree-row' + (isFolder ? ' tree-folder' : ' tree-file');
    rowEl.style.paddingLeft = `${6 + level * 12}px`;

    if (!isFolder && currentFile && currentFile.fullPath === node.fullPath) {
      rowEl.classList.add('active');
    }

    if (isFolder) {
      const isExpanded = expandedFolders.has(node.fullPath);
      const folderIcon = document.createElement('span');
      folderIcon.className = 'tree-icon tree-icon-folder';
      folderIcon.innerHTML = `<i class="codicon ${isExpanded ? 'codicon-folder-opened' : 'codicon-folder'}"></i>`;

      const label = document.createElement('span');
      label.className = 'tree-label';
      label.textContent = node.name;
      label.title = node.fullPath;

      rowEl.appendChild(folderIcon);
      rowEl.appendChild(label);

      const childrenContainer = document.createElement('div');
      childrenContainer.className = 'tree-children' + (isExpanded ? '' : ' collapsed');

      if (Array.isArray(node.children) && node.children.length > 0) {
        node.children.forEach(child => {
          renderTreeNode(child, childrenContainer, level + 1);
        });
      }

      rowEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (expandedFolders.has(node.fullPath)) {
          expandedFolders.delete(node.fullPath);
        } else {
          expandedFolders.add(node.fullPath);
        }
        renderFileExplorer();
      });

      nodeEl.appendChild(rowEl);
      nodeEl.appendChild(childrenContainer);
    } else {
      const fileIcon = document.createElement('span');
      fileIcon.className = 'tree-icon';
      fileIcon.innerHTML = getSetiIconHtml(node.name, node.ext);

      const label = document.createElement('span');
      label.className = 'tree-label';
      label.textContent = node.name;
      label.title = node.fullPath;

      rowEl.appendChild(fileIcon);
      rowEl.appendChild(label);

      rowEl.addEventListener('click', (e) => {
        e.stopPropagation();
        requestLoadFile(node);
      });

      nodeEl.appendChild(rowEl);
    }

    container.appendChild(nodeEl);
  }

  function renderFileExplorer() {
    explorerFileList.innerHTML = '';

    if (!workspaceTree || workspaceTree.length === 0) {
      explorerFileList.innerHTML = '<div style="padding: 10px 14px; font-size: 11px; color: var(--text-muted);">Sin archivos en el proyecto</div>';
      return;
    }

    // Renderizar directamente los documentos y subcarpetas de primer nivel del repo
    workspaceTree.forEach(node => {
      renderTreeNode(node, explorerFileList, 0);
    });
  }

  // ==========================================================
  // REDIMENSIONAMIENTO DEL EXPLORADOR CON EL MOUSE (RESIZER)
  // ==========================================================
  let isResizingSidebar = false;
  let startX = 0;
  let startWidth = 230;

  // Restaurar ancho recordado de la columna si existe en localStorage
  try {
    const savedWidth = localStorage.getItem('ws_sidebar_width');
    if (savedWidth) {
      const parsed = parseInt(savedWidth, 10);
      if (parsed >= 120 && parsed <= 700) {
        workspaceExplorerSidebar.style.width = `${parsed}px`;
      }
    }
  } catch (_) {}

  if (sidebarResizer) {
    sidebarResizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      isResizingSidebar = true;
      startX = e.clientX;
      startWidth = workspaceExplorerSidebar.getBoundingClientRect().width;
      sidebarResizer.classList.add('resizing');
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isResizingSidebar) return;
      // Arrastrar hacia la izquierda ensancha la columna derecha
      const delta = startX - e.clientX;
      let newWidth = startWidth + delta;
      const minW = 120;
      const maxW = Math.min(650, window.innerWidth - 180);
      if (newWidth < minW) newWidth = minW;
      if (newWidth > maxW) newWidth = maxW;

      workspaceExplorerSidebar.style.width = `${newWidth}px`;
    });

    window.addEventListener('mouseup', () => {
      if (!isResizingSidebar) return;
      isResizingSidebar = false;
      sidebarResizer.classList.remove('resizing');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      try {
        const finalWidth = parseInt(workspaceExplorerSidebar.style.width, 10);
        if (finalWidth) {
          localStorage.setItem('ws_sidebar_width', finalWidth);
        }
      } catch (_) {}
    });
  }

  // Alternar visibilidad del panel lateral de archivos
  btnToggleExplorer.addEventListener('click', () => {
    const isCollapsed = workspaceExplorerSidebar.classList.toggle('collapsed');
    btnToggleExplorer.classList.toggle('active', !isCollapsed);
    if (sidebarResizer) {
      sidebarResizer.classList.toggle('collapsed', isCollapsed);
    }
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
  // ==========================================================
  // GESTIÓN DE ESTADÍSTICAS Y TEMA
  // ==========================================================
  function updateThemeDisplay() {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    themeIndicator.textContent = isDark ? 'Tema: Oscuro (Antigravity)' : 'Tema: Claro (Antigravity)';
  }

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeDisplay);
  }
  updateThemeDisplay();

  function formatFileSize(bytes) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + ' ' + units[i];
  }

  function updateStats() {
    if (currentViewMode === 'image' && currentFile) {
      const dim = (viewerImage.naturalWidth && viewerImage.naturalHeight)
        ? `${viewerImage.naturalWidth} × ${viewerImage.naturalHeight} px | `
        : '';
      editorStatsLabel.textContent = `Imagen (${dim}${formatFileSize(currentFile.size || 0)})`;
      return;
    }
    if (currentViewMode === 'pdf') {
      editorStatsLabel.textContent = `Documento PDF (Pág. ${currentPdfPage}/${pdfDoc ? pdfDoc.numPages : 1})`;
      return;
    }
    if (currentViewMode === 'empty') {
      editorStatsLabel.textContent = 'Sin documento activo';
      return;
    }
    const text = cmView ? window.CodeMirror6.getEditorDoc(cmView) : (originalContent || '');
    const lines = text ? text.split('\n').length : 0;
    const chars = text ? text.length : 0;
    editorStatsLabel.textContent = `Líneas: ${lines} | Caracteres: ${chars}`;
  }

  // ==========================================================
  // CARGA Y EXPLORACIÓN DE ARCHIVOS
  // ==========================================================
  async function loadFiles() {
    try {
      const res = await fetch('/api/files');
      const data = await res.json();
      allFiles = data.files || [];
      workspaceTree = data.tree || [];

      if (data.workspace) {
        currentWorkspacePath = data.workspace;
        currentWorkspaceName = data.rootName || 'Workspace';
        explorerTitle.textContent = currentWorkspaceName;
        explorerTitle.title = `Workspace: ${currentWorkspacePath} (Clic para cambiar)`;
      }

      // Las subcarpetas inician cerradas por defecto
      if (!defaultFoldersInitialized) {
        expandedFolders.clear();
        defaultFoldersInitialized = true;
      }

      renderFileExplorer();
      // No abrir ningún archivo automáticamente al cargar repo; esperar selección del usuario
    } catch (err) {
      console.error('[Workspace Studio] Error al cargar lista de archivos:', err);
    }
  }

  // Cerrar documento actual y limpiar interfaz
  function closeDocument() {
    currentFile = null;
    originalContent = '';
    setDirty(false);
    
    if (cmView && window.CodeMirror6) {
      window.CodeMirror6.setEditorDoc(cmView, '');
    }

    previewFrame.src = 'about:blank';
    markdownPreviewBody.innerHTML = '';
    viewerImage.src = '';
    imageDimBadge.textContent = '0 × 0 px';
    imageSizeBadge.textContent = '0 KB';
    pdfDoc = null;
    pdfRawBytes = null;
    annotationsByPage = {};
    deletedBoxesByPage = {};
    selectedAnnotation = null;
    if (currentRenderTask) {
      try { currentRenderTask.cancel(); } catch (_) {}
      currentRenderTask = null;
    }
    if (pdfAnnotationLayer) pdfAnnotationLayer.innerHTML = '';

    btnToggleView.style.display = 'none';
    btnSave.style.display = 'none';
    btnSearch.style.display = 'none';
    btnCopyContent.style.display = 'none';
    btnCopyPath.style.display = 'none';
    btnShowInExplorer.style.display = 'none';
    btnFormatTable.style.display = 'none';
    actionSubDivider.style.display = 'none';
    closeSearch();

    updateBreadcrumbRoute(null);
    renderFileExplorer();
    setMode('empty');
    updateStats();
  }

  // Notificación Toast flotante
  let toastTimeout = null;
  function showToast(message, duration = 2200) {
    if (!studioToast) return;
    if (toastTimeout) clearTimeout(toastTimeout);
    studioToast.textContent = message;
    studioToast.style.display = 'block';
    toastTimeout = setTimeout(() => {
      studioToast.style.display = 'none';
      toastTimeout = null;
    }, duration);
  }

  // Funciones de acción rápida de cabecera
  btnCopyContent.addEventListener('click', async () => {
    if (!currentFile) return;
    try {
      const text = currentFile.ext === '.pdf' 
        ? currentFile.fullPath 
        : (cmView ? window.CodeMirror6.getEditorDoc(cmView) : originalContent);
      await navigator.clipboard.writeText(text);
      showToast('✓ Contenido copiado al portapapeles');
    } catch (_) {
      showToast('No se pudo acceder al portapapeles');
    }
  });

  btnCopyPath.addEventListener('click', async () => {
    if (!currentFile) return;
    try {
      await navigator.clipboard.writeText(currentFile.fullPath);
      showToast('✓ Ruta copiada al portapapeles');
    } catch (_) {
      showToast('No se pudo acceder al portapapeles');
    }
  });

  btnShowInExplorer.addEventListener('click', async () => {
    if (!currentFile) return;
    try {
      const res = await fetch(`/api/reveal?path=${encodeURIComponent(currentFile.fullPath)}`);
      if (res.ok) {
        showToast('✓ Abierto en el Explorador de archivos');
      } else {
        showToast('Ubicación: ' + currentFile.fullPath);
      }
    } catch (_) {
      showToast('Ubicación: ' + currentFile.fullPath);
    }
  });

  // Botón de Formatear / Insertar Tabla Markdown
  btnFormatTable.addEventListener('click', () => {
    if (!cmView || !window.MarkdownTableEditor) return;
    const success = window.MarkdownTableEditor.formatCurrentTableInEditor(cmView);
    if (success) {
      showToast('✓ Tabla Markdown formateada');
    } else {
      window.MarkdownTableEditor.insertSampleTable(cmView);
      showToast('✓ Plantilla de tabla Markdown insertada');
    }
  });

  // Funciones de búsqueda flotante
  let searchMatches = [];
  let currentMatchIndex = -1;

  function openSearch() {
    if (!currentFile || currentFile.ext === '.pdf') return;
    editorSearchBox.style.display = 'flex';
    searchInput.focus();
    searchInput.select();
    executeSearch();
  }

  function closeSearch() {
    editorSearchBox.style.display = 'none';
    searchInput.value = '';
    searchMatchesCount.textContent = '0/0';
    searchMatches = [];
    currentMatchIndex = -1;
    if (cmView) cmView.focus();
  }

  btnSearch.addEventListener('click', () => {
    if (editorSearchBox.style.display === 'none') {
      openSearch();
    } else {
      closeSearch();
    }
  });

  btnCloseSearch.addEventListener('click', closeSearch);

  function executeSearch() {
    const query = searchInput.value;
    if (!query) {
      searchMatchesCount.textContent = '0/0';
      searchMatches = [];
      currentMatchIndex = -1;
      return;
    }

    const content = cmView ? window.CodeMirror6.getEditorDoc(cmView) : (originalContent || '');
    const lowerContent = content.toLowerCase();
    const lowerQuery = query.toLowerCase();
    searchMatches = [];

    let pos = 0;
    while ((pos = lowerContent.indexOf(lowerQuery, pos)) !== -1) {
      searchMatches.push(pos);
      pos += query.length;
    }

    if (searchMatches.length > 0) {
      currentMatchIndex = 0;
      searchMatchesCount.textContent = `1/${searchMatches.length}`;
      highlightMatch(currentMatchIndex);
    } else {
      currentMatchIndex = -1;
      searchMatchesCount.textContent = '0/0';
    }
  }

  function highlightMatch(idx) {
    if (idx < 0 || idx >= searchMatches.length || !cmView) return;
    const pos = searchMatches[idx];
    const len = searchInput.value.length;
    cmView.focus();
    cmView.dispatch({
      selection: { anchor: pos, head: pos + len },
      scrollIntoView: true
    });
  }

  function nextMatch() {
    if (searchMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex + 1) % searchMatches.length;
    searchMatchesCount.textContent = `${currentMatchIndex + 1}/${searchMatches.length}`;
    highlightMatch(currentMatchIndex);
  }

  function prevMatch() {
    if (searchMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    searchMatchesCount.textContent = `${currentMatchIndex + 1}/${searchMatches.length}`;
    highlightMatch(currentMatchIndex);
  }

  searchInput.addEventListener('input', executeSearch);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) prevMatch();
      else nextMatch();
    } else if (e.key === 'Escape') {
      closeSearch();
    }
  });

  btnSearchNext.addEventListener('click', nextMatch);
  btnSearchPrev.addEventListener('click', prevMatch);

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
    const isImage = IMAGE_EXTENSIONS.has(ext);
    const isMarkdown = (ext === '.md' || ext === '.markdown');
    const isHtml = (ext === '.html' || ext === '.htm');

    // Mostrar acciones horizontales
    btnCopyContent.style.display = 'flex';
    btnCopyPath.style.display = 'flex';
    btnShowInExplorer.style.display = 'flex';
    actionSubDivider.style.display = 'block';

    // Botón de formateo de tablas visible solo en Markdown
    btnFormatTable.style.display = isMarkdown ? 'flex' : 'none';

    // 1. Caso: Imagen (PNG, JPG, JPEG, GIF, SVG, WEBP, ICO, BMP, AVIF)
    if (isImage) {
      btnSave.style.display = ext === '.svg' ? 'flex' : 'none';
      btnToggleView.style.display = ext === '.svg' ? 'flex' : 'none';
      btnSearch.style.display = 'none';
      closeSearch();
      setMode('image');
      loadImageDocument(fileItem);
      if (ext === '.svg') {
        fetch(`/api/file?path=${encodeURIComponent(fileItem.fullPath)}`)
          .then(r => r.json())
          .then(data => {
            originalContent = data.content || '';
            if (!cmView) initCodeMirror();
            if (cmView && window.CodeMirror6) {
              window.CodeMirror6.setEditorLanguage(cmView, '.svg');
              window.CodeMirror6.setEditorDoc(cmView, originalContent);
            }
          }).catch(() => {});
      }
      return;
    }

    // 2. Caso: Documento PDF
    if (ext === '.pdf') {
      btnSave.style.display = 'flex';
      btnToggleView.style.display = 'none';
      btnSearch.style.display = 'none';
      closeSearch();
      setMode('pdf');
      loadPdfDocument(fileItem.fullPath);
      return;
    }

    // 3. Caso: Archivo de texto/código (HTML, CSS, JS, PY, JSON, MD, etc.)
    btnSave.style.display = 'flex';
    btnToggleView.style.display = (isHtml || isMarkdown) ? 'flex' : 'none';
    btnSearch.style.display = 'flex';

    try {
      const res = await fetch(`/api/file?path=${encodeURIComponent(fileItem.fullPath)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      originalContent = data.content;

      // Inicializar CodeMirror 6 si no existe
      if (!cmView) initCodeMirror();
      if (cmView && window.CodeMirror6) {
        window.CodeMirror6.setEditorLanguage(cmView, fileItem.ext);
        window.CodeMirror6.setEditorDoc(cmView, data.content);
      }

      if (currentViewMode === 'preview' && isHtml) {
        renderLivePreview();
      } else if (currentViewMode === 'markdown' && isMarkdown) {
        renderMarkdownPreview();
      } else {
        setMode('code');
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al leer archivo:', err);
      alert('Error al leer el archivo: ' + err.message);
    }
  }

  // ==========================================================
  // RENDERIZADOR PDF NATIVO CON PDF.JS Y SUITE DE EDICIÓN
  // ==========================================================
  function setPdfTool(tool) {
    currentPdfTool = tool;
    const toolBtns = [
      { btn: btnPdfToolSelect, name: 'select' },
      { btn: btnPdfToolText, name: 'text' },
      { btn: btnPdfToolWhiteout, name: 'whiteout' },
      { btn: btnPdfToolRect, name: 'rect' },
      { btn: btnPdfToolHighlight, name: 'highlight' },
      { btn: btnPdfToolSign, name: 'sign' }
    ];
    toolBtns.forEach(item => {
      if (item.btn) item.btn.classList.toggle('active', item.name === tool);
    });

    if (pdfAnnotationLayer) {
      pdfAnnotationLayer.className = `pdf-annotation-layer tool-${tool}`;
    }

    if (tool === 'sign') {
      pdfSignInput.click();
    } else if (tool !== 'select') {
      selectedAnnotation = null;
      renderPdfAnnotations();
    }
  }

  btnPdfToolSelect.addEventListener('click', () => setPdfTool('select'));
  btnPdfToolText.addEventListener('click', () => setPdfTool('text'));
  btnPdfToolWhiteout.addEventListener('click', () => setPdfTool('whiteout'));
  btnPdfToolRect.addEventListener('click', () => setPdfTool('rect'));
  btnPdfToolHighlight.addEventListener('click', () => setPdfTool('highlight'));
  btnPdfToolSign.addEventListener('click', () => setPdfTool('sign'));

  async function loadPdfDocument(fullPath) {
    if (!window.pdfjsLib) {
      console.error('[Workspace Studio] pdfjsLib no está cargado');
      return;
    }

    try {
      editorStatsLabel.textContent = 'Cargando documento PDF...';
      const pdfUrl = `/api/file?path=${encodeURIComponent(fullPath)}&raw=1`;
      
      const res = await fetch(pdfUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      pdfRawBytes = await res.arrayBuffer();

      annotationsByPage = {};
      deletedBoxesByPage = {};
      selectedAnnotation = null;
      setPdfTool('select');

      // Recuperar metadatos de anotaciones editables previas si existen en el PDF
      if (window.PDFLib) {
        try {
          const metaDoc = await PDFLib.PDFDocument.load(pdfRawBytes);
          const subj = metaDoc.getSubject();
          if (subj && subj.startsWith('WORKSPACE_STUDIO_META:')) {
            const rawJson = subj.slice('WORKSPACE_STUDIO_META:'.length);
            annotationsByPage = JSON.parse(rawJson) || {};
          }
        } catch (_) {}
      }

      if (currentRenderTask) {
        try { currentRenderTask.cancel(); } catch (_) {}
        currentRenderTask = null;
      }

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(pdfRawBytes.slice(0)),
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
    if (!pdfDoc) return;
    if (currentRenderTask) {
      try { currentRenderTask.cancel(); } catch (_) {}
      currentRenderTask = null;
    }

    try {
      isRenderingPdf = true;
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: pdfScale });

      const unscaledViewport = page.getViewport({ scale: 1.0 });
      currentPagePdfWidth = unscaledViewport.width;
      currentPagePdfHeight = unscaledViewport.height;

      const context = pdfCanvas.getContext('2d');
      pdfCanvas.height = viewport.height;
      pdfCanvas.width = viewport.width;
      pdfCanvas.style.width = `${viewport.width}px`;
      pdfCanvas.style.height = `${viewport.height}px`;

      pdfCanvasWrapper.style.width = `${viewport.width}px`;
      pdfCanvasWrapper.style.height = `${viewport.height}px`;
      pdfAnnotationLayer.style.width = `${viewport.width}px`;
      pdfAnnotationLayer.style.height = `${viewport.height}px`;

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      currentRenderTask = page.render(renderContext);
      await currentRenderTask.promise;

      currentPdfPage = pageNumber;
      pdfPageNum.textContent = pageNumber;
      pdfPrev.disabled = (pageNumber <= 1);
      pdfNext.disabled = (pageNumber >= pdfDoc.numPages);

      renderPdfAnnotations();
      updateStats();
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') {
        return;
      }
      console.error('[Workspace Studio] Error en render de página:', err);
    } finally {
      currentRenderTask = null;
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
  // GESTIÓN DE CAPA DE ANOTACIONES INTERACTIVA (PDF-LIB)
  // ==========================================================
  function renderPdfAnnotations() {
    if (!pdfAnnotationLayer || !pdfCanvas || currentPagePdfWidth <= 0 || currentPagePdfHeight <= 0) return;
    pdfAnnotationLayer.innerHTML = '';

    const list = annotationsByPage[currentPdfPage] || [];
    const scaleX = pdfCanvas.width / currentPagePdfWidth;
    const scaleY = pdfCanvas.height / currentPagePdfHeight;

    btnPdfDeleteAnnotation.style.display = selectedAnnotation ? 'flex' : 'none';

    list.forEach(ann => {
      const itemEl = document.createElement('div');
      itemEl.className = `pdf-annotation-item type-${ann.type}`;
      if (selectedAnnotation === ann) {
        itemEl.classList.add('selected');
      }

      const domX = ann.x * scaleX;
      const domY = ann.y * scaleY;
      const domW = ann.width * scaleX;
      const domH = ann.height * scaleY;

      itemEl.style.left = `${domX}px`;
      itemEl.style.top = `${domY}px`;
      itemEl.style.width = `${domW}px`;
      itemEl.style.height = `${domH}px`;

      if (ann.type === 'text') {
        const textEl = document.createElement('div');
        textEl.className = 'text-content';
        textEl.style.fontSize = `${(ann.fontSize || 12) * scaleY}px`;
        textEl.style.color = ann.color || '#000000';
        textEl.textContent = ann.text || '';
        itemEl.appendChild(textEl);

        itemEl.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          textEl.contentEditable = 'true';
          itemEl.classList.add('editing');
          textEl.focus();
          const range = document.createRange();
          range.selectNodeContents(textEl);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        });

        textEl.addEventListener('blur', () => {
          textEl.contentEditable = 'false';
          itemEl.classList.remove('editing');
          const newText = textEl.textContent || '';
          if (ann.text !== newText) {
            ann.text = newText;
            const approxW = Math.max(30, (newText.length + 1) * ((ann.fontSize || 12) * 0.65));
            ann.width = Math.max(ann.width, approxW);
            setDirty(true);
            renderPdfAnnotations();
          }
        });

        textEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            textEl.blur();
          }
        });
      } else if (ann.type === 'rect') {
        itemEl.style.border = `${Math.max(1, (ann.borderWidth || 2) * scaleY)}px solid ${ann.color || '#e03131'}`;
      } else if (ann.type === 'highlight') {
        itemEl.style.backgroundColor = ann.color || '#ffd43b';
      } else if (ann.type === 'image' && ann.dataUrl) {
        const img = document.createElement('img');
        img.src = ann.dataUrl;
        itemEl.appendChild(img);
      }

      if (selectedAnnotation === ann) {
        ['nw', 'ne', 'se', 'sw'].forEach(hName => {
          const h = document.createElement('div');
          h.className = `handle handle-${hName}`;
          h.dataset.handle = hName;
          itemEl.appendChild(h);
        });
      }

      itemEl.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('handle')) {
          handleResizeStart(e, ann, e.target.dataset.handle, itemEl);
          return;
        }
        if (itemEl.classList.contains('editing')) return;

        e.stopPropagation();
        selectedAnnotation = ann;
        if (ann.fontSize) pdfFontSizeSelect.value = String(ann.fontSize);
        if (ann.color) pdfColorPicker.value = ann.color;
        renderPdfAnnotations();
        handleDragStart(e, ann, itemEl);
      });

      pdfAnnotationLayer.appendChild(itemEl);
    });
  }

  pdfAnnotationLayer.addEventListener('mousedown', (e) => {
    if (e.target !== pdfAnnotationLayer) return;

    if (currentPdfTool === 'select') {
      selectedAnnotation = null;
      renderPdfAnnotations();
      return;
    }

    const scaleX = pdfCanvas.width / currentPagePdfWidth;
    const scaleY = pdfCanvas.height / currentPagePdfHeight;
    const rect = pdfAnnotationLayer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (currentPdfTool === 'text') {
      const fontSize = parseInt(pdfFontSizeSelect.value, 10) || 12;
      const color = pdfColorPicker.value || '#000000';
      const ptX = clickX / scaleX;
      const ptY = clickY / scaleY;
      const newAnn = {
        id: 'ann_' + Date.now(),
        page: currentPdfPage,
        type: 'text',
        x: ptX,
        y: ptY,
        width: 140,
        height: Math.max(22, fontSize * 1.6),
        text: 'Escribe aquí...',
        fontSize: fontSize,
        color: color
      };
      if (!annotationsByPage[currentPdfPage]) annotationsByPage[currentPdfPage] = [];
      annotationsByPage[currentPdfPage].push(newAnn);
      selectedAnnotation = newAnn;
      setDirty(true);
      setPdfTool('select');
      renderPdfAnnotations();

      setTimeout(() => {
        const items = pdfAnnotationLayer.querySelectorAll('.pdf-annotation-item.type-text');
        const lastItem = items[items.length - 1];
        if (lastItem) {
          const textEl = lastItem.querySelector('.text-content');
          if (textEl) {
            textEl.contentEditable = 'true';
            lastItem.classList.add('editing');
            textEl.focus();
            const range = document.createRange();
            range.selectNodeContents(textEl);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      }, 50);
      return;
    }

    if (currentPdfTool === 'whiteout' || currentPdfTool === 'rect' || currentPdfTool === 'highlight') {
      handleDrawBoxStart(e, clickX, clickY, scaleX, scaleY);
    }
  });

  function handleDrawBoxStart(e, startX, startY, scaleX, scaleY) {
    e.preventDefault();
    isDrawingPdfBox = true;
    drawBoxStart = { x: startX, y: startY };

    tempDrawBoxEl = document.createElement('div');
    tempDrawBoxEl.className = 'pdf-draw-box';
    tempDrawBoxEl.style.left = `${startX}px`;
    tempDrawBoxEl.style.top = `${startY}px`;
    tempDrawBoxEl.style.width = '0px';
    tempDrawBoxEl.style.height = '0px';
    pdfAnnotationLayer.appendChild(tempDrawBoxEl);

    function onMouseMove(moveEvt) {
      if (!isDrawingPdfBox || !tempDrawBoxEl) return;
      const rect = pdfAnnotationLayer.getBoundingClientRect();
      const currX = Math.max(0, Math.min(rect.width, moveEvt.clientX - rect.left));
      const currY = Math.max(0, Math.min(rect.height, moveEvt.clientY - rect.top));

      const boxX = Math.min(drawBoxStart.x, currX);
      const boxY = Math.min(drawBoxStart.y, currY);
      const boxW = Math.abs(currX - drawBoxStart.x);
      const boxH = Math.abs(currY - drawBoxStart.y);

      tempDrawBoxEl.style.left = `${boxX}px`;
      tempDrawBoxEl.style.top = `${boxY}px`;
      tempDrawBoxEl.style.width = `${boxW}px`;
      tempDrawBoxEl.style.height = `${boxH}px`;
    }

    function onMouseUp(upEvt) {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      if (!isDrawingPdfBox || !tempDrawBoxEl) return;
      isDrawingPdfBox = false;

      const rect = pdfAnnotationLayer.getBoundingClientRect();
      const currX = Math.max(0, Math.min(rect.width, upEvt.clientX - rect.left));
      const currY = Math.max(0, Math.min(rect.height, upEvt.clientY - rect.top));

      const boxX = Math.min(drawBoxStart.x, currX);
      const boxY = Math.min(drawBoxStart.y, currY);
      const boxW = Math.abs(currX - drawBoxStart.x);
      const boxH = Math.abs(currY - drawBoxStart.y);

      tempDrawBoxEl.remove();
      tempDrawBoxEl = null;

      if (boxW > 6 && boxH > 6) {
        const ptX = boxX / scaleX;
        const ptY = boxY / scaleY;
        const ptW = boxW / scaleX;
        const ptH = boxH / scaleY;
        const color = pdfColorPicker.value;

        const newAnn = {
          id: 'ann_' + Date.now(),
          page: currentPdfPage,
          type: currentPdfTool,
          x: ptX,
          y: ptY,
          width: ptW,
          height: ptH,
          color: color
        };

        if (!annotationsByPage[currentPdfPage]) annotationsByPage[currentPdfPage] = [];
        annotationsByPage[currentPdfPage].push(newAnn);
        selectedAnnotation = newAnn;
        setDirty(true);
      }

      setPdfTool('select');
      renderPdfAnnotations();
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  function handleDragStart(e, ann, itemEl) {
    e.preventDefault();
    isDraggingAnnotation = true;
    const scaleX = pdfCanvas.width / currentPagePdfWidth;
    const scaleY = pdfCanvas.height / currentPagePdfHeight;

    dragStartInfo = {
      startX: e.clientX,
      startY: e.clientY,
      origPtX: ann.x,
      origPtY: ann.y
    };

    let lastPtX = ann.x;
    let lastPtY = ann.y;

    function onMouseMove(moveEvt) {
      if (!isDraggingAnnotation) return;
      const deltaX = (moveEvt.clientX - dragStartInfo.startX) / scaleX;
      const deltaY = (moveEvt.clientY - dragStartInfo.startY) / scaleY;

      lastPtX = Math.max(0, Math.min(currentPagePdfWidth - ann.width, dragStartInfo.origPtX + deltaX));
      lastPtY = Math.max(0, Math.min(currentPagePdfHeight - ann.height, dragStartInfo.origPtY + deltaY));

      itemEl.style.left = `${lastPtX * scaleX}px`;
      itemEl.style.top = `${lastPtY * scaleY}px`;
    }

    function onMouseUp() {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (!isDraggingAnnotation) return;
      isDraggingAnnotation = false;

      if (ann.x !== lastPtX || ann.y !== lastPtY) {
        ann.x = lastPtX;
        ann.y = lastPtY;
        setDirty(true);
      }
      renderPdfAnnotations();
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  function handleResizeStart(e, ann, handle, itemEl) {
    e.preventDefault();
    e.stopPropagation();
    isResizingAnnotation = true;
    const scaleX = pdfCanvas.width / currentPagePdfWidth;
    const scaleY = pdfCanvas.height / currentPagePdfHeight;

    resizeStartInfo = {
      startX: e.clientX,
      startY: e.clientY,
      origPtX: ann.x,
      origPtY: ann.y,
      origPtW: ann.width,
      origPtH: ann.height
    };

    let curX = ann.x;
    let curY = ann.y;
    let curW = ann.width;
    let curH = ann.height;

    function onMouseMove(moveEvt) {
      if (!isResizingAnnotation) return;
      const deltaX = (moveEvt.clientX - resizeStartInfo.startX) / scaleX;
      const deltaY = (moveEvt.clientY - resizeStartInfo.startY) / scaleY;

      if (handle === 'se') {
        curW = Math.max(15, resizeStartInfo.origPtW + deltaX);
        curH = Math.max(10, resizeStartInfo.origPtH + deltaY);
      } else if (handle === 'sw') {
        const newW = Math.max(15, resizeStartInfo.origPtW - deltaX);
        curX = resizeStartInfo.origPtX + (resizeStartInfo.origPtW - newW);
        curW = newW;
        curH = Math.max(10, resizeStartInfo.origPtH + deltaY);
      } else if (handle === 'ne') {
        curW = Math.max(15, resizeStartInfo.origPtW + deltaX);
        const newH = Math.max(10, resizeStartInfo.origPtH - deltaY);
        curY = resizeStartInfo.origPtY + (resizeStartInfo.origPtH - newH);
        curH = newH;
      } else if (handle === 'nw') {
        const newW = Math.max(15, resizeStartInfo.origPtW - deltaX);
        curX = resizeStartInfo.origPtX + (resizeStartInfo.origPtW - newW);
        curW = newW;
        const newH = Math.max(10, resizeStartInfo.origPtH - deltaY);
        curY = resizeStartInfo.origPtY + (resizeStartInfo.origPtH - newH);
        curH = newH;
      }

      itemEl.style.left = `${curX * scaleX}px`;
      itemEl.style.top = `${curY * scaleY}px`;
      itemEl.style.width = `${curW * scaleX}px`;
      itemEl.style.height = `${curH * scaleY}px`;
    }

    function onMouseUp() {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (!isResizingAnnotation) return;
      isResizingAnnotation = false;

      ann.x = curX;
      ann.y = curY;
      ann.width = curW;
      ann.height = curH;
      setDirty(true);
      renderPdfAnnotations();
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  function deleteSelectedPdfAnnotation() {
    if (!selectedAnnotation) return;
    const list = annotationsByPage[currentPdfPage] || [];
    const idx = list.indexOf(selectedAnnotation);
    if (idx !== -1) {
      if (selectedAnnotation._savedBox) {
        if (!deletedBoxesByPage[currentPdfPage]) deletedBoxesByPage[currentPdfPage] = [];
        deletedBoxesByPage[currentPdfPage].push(selectedAnnotation._savedBox);
      }
      list.splice(idx, 1);
      selectedAnnotation = null;
      setDirty(true);
      renderPdfAnnotations();
      showToast('✓ Elemento eliminado');
    }
  }

  btnPdfDeleteAnnotation.addEventListener('click', deleteSelectedPdfAnnotation);

  pdfSignInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const img = new Image();
      img.onload = () => {
        const aspect = img.naturalWidth / img.naturalHeight;
        const width = Math.min(160, currentPagePdfWidth * 0.4);
        const height = width / aspect;
        const x = (currentPagePdfWidth - width) / 2;
        const y = (currentPagePdfHeight - height) / 2;

        const newAnn = {
          id: 'ann_' + Date.now(),
          page: currentPdfPage,
          type: 'image',
          x: x,
          y: y,
          width: width,
          height: height,
          dataUrl: loadEvt.target.result,
          imgType: file.type.includes('png') ? 'png' : 'jpeg'
        };

        if (!annotationsByPage[currentPdfPage]) annotationsByPage[currentPdfPage] = [];
        annotationsByPage[currentPdfPage].push(newAnn);
        selectedAnnotation = newAnn;
        setDirty(true);
        setPdfTool('select');
        renderPdfAnnotations();
      };
      img.src = loadEvt.target.result;
    };
    reader.readAsDataURL(file);
    pdfSignInput.value = '';
  });

  pdfFontSizeSelect.addEventListener('change', () => {
    if (selectedAnnotation && selectedAnnotation.type === 'text') {
      selectedAnnotation.fontSize = parseInt(pdfFontSizeSelect.value, 10) || 12;
      setDirty(true);
      renderPdfAnnotations();
    }
  });

  pdfColorPicker.addEventListener('input', () => {
    if (selectedAnnotation) {
      selectedAnnotation.color = pdfColorPicker.value;
      setDirty(true);
      renderPdfAnnotations();
    }
  });

  // ==========================================================
  // CAMBIO DINÁMICO DE MODO (CÓDIGO <-> VISTA WEB / MARKDOWN / PDF / IMAGEN / EMPTY)
  // ==========================================================
  function setMode(mode) {
    currentViewMode = mode;

    viewEmpty.classList.remove('active');
    viewCode.classList.remove('active');
    viewPreview.classList.remove('active');
    viewMarkdownPreview.classList.remove('active');
    viewPdf.classList.remove('active');
    if (viewImage) viewImage.classList.remove('active');
    btnToggleView.classList.remove('active-preview');

    const ext = currentFile ? (currentFile.ext || '').toLowerCase() : '';
    const isMarkdown = (ext === '.md' || ext === '.markdown');
    const isSvg = (ext === '.svg');

    if (mode === 'empty') {
      viewEmpty.classList.add('active');
    } else if (mode === 'code') {
      viewCode.classList.add('active');
      const tooltip = isSvg ? 'Ver imagen renderizada' : (isMarkdown ? 'Vista previa Markdown' : 'Vista previa en navegador');
      btnToggleView.setAttribute('data-tooltip', tooltip);
      toggleIconSlot.innerHTML = isSvg ? '<i class="codicon codicon-file-media"></i>' : (isMarkdown ? '<i class="codicon codicon-eye"></i>' : '<i class="codicon codicon-browser"></i>');
      setTimeout(() => { if (cmView) cmView.focus(); }, 50);
    } else if (mode === 'preview') {
      // Vista en vivo navegador HTML
      viewPreview.classList.add('active');
      btnToggleView.classList.add('active-preview');
      btnToggleView.setAttribute('data-tooltip', 'Ver código fuente');
      toggleIconSlot.innerHTML = '<i class="codicon codicon-edit"></i>';
      renderLivePreview();
    } else if (mode === 'markdown') {
      // Vista previa renderizada Markdown
      viewMarkdownPreview.classList.add('active');
      btnToggleView.classList.add('active-preview');
      btnToggleView.setAttribute('data-tooltip', 'Editar Markdown');
      toggleIconSlot.innerHTML = '<i class="codicon codicon-edit"></i>';
      renderMarkdownPreview();
    } else if (mode === 'image') {
      if (viewImage) viewImage.classList.add('active');
      if (isSvg) {
        btnToggleView.setAttribute('data-tooltip', 'Ver código fuente SVG');
        toggleIconSlot.innerHTML = '<i class="codicon codicon-code"></i>';
      }
    } else if (mode === 'pdf') {
      viewPdf.classList.add('active');
    }

    updateStats();
  }

  function toggleView() {
    if (!currentFile) return;
    const ext = (currentFile.ext || '').toLowerCase();
    const isMarkdown = (ext === '.md' || ext === '.markdown');
    const isSvg = (ext === '.svg');

    if (isSvg) {
      if (currentViewMode === 'image') setMode('code');
      else setMode('image');
      return;
    }

    if (currentViewMode === 'code') {
      setMode(isMarkdown ? 'markdown' : 'preview');
    } else {
      setMode('code');
    }
  }

  btnToggleView.addEventListener('click', toggleView);

  // ==========================================================
  // SUITE DE CONTROL DEL VISOR DE IMÁGENES (ZOOM Y PANEO / ARRASTRE)
  // ==========================================================
  let imageZoomScale = 1.0;
  let isImageFitMode = true;
  let panX = 0;
  let panY = 0;
  let isPanningImage = false;
  let panStartX = 0;
  let panStartY = 0;

  function updateImageZoomDisplay() {
    if (imageZoomLevel) {
      imageZoomLevel.textContent = `${Math.round(imageZoomScale * 100)}%`;
    }
    if (btnImageZoomFit) btnImageZoomFit.classList.toggle('active', isImageFitMode);
    if (btnImageZoomReset) btnImageZoomReset.classList.toggle('active', !isImageFitMode && Math.abs(imageZoomScale - 1.0) < 0.01);

    if (imageCanvasViewport) {
      imageCanvasViewport.classList.toggle('pannable', !isImageFitMode);
    }
  }

  function applyImageTransform(instant = false) {
    if (!viewerImage || !imageCheckerBackdrop) return;

    if (instant) {
      imageCheckerBackdrop.classList.add('no-transition');
    } else {
      imageCheckerBackdrop.classList.remove('no-transition');
    }

    // Nitidez: Si el zoom es >= 2x, activar pixelated para sprites nítidos sin borrosidad
    viewerImage.style.imageRendering = (imageZoomScale >= 2.0) ? 'pixelated' : 'auto';

    // Aplicar transformación pura de GPU al backdrop
    imageCheckerBackdrop.style.transform = `translate(${Math.round(panX)}px, ${Math.round(panY)}px) scale(${imageZoomScale})`;
    updateImageZoomDisplay();
  }

  function getFitScale() {
    if (!viewerImage || !viewerImage.naturalWidth || !imageCanvasViewport) return 1.0;
    const padding = 32;
    const availW = Math.max(50, imageCanvasViewport.clientWidth - padding);
    const availH = Math.max(50, imageCanvasViewport.clientHeight - padding);
    const scaleW = availW / viewerImage.naturalWidth;
    const scaleH = availH / viewerImage.naturalHeight;
    const fitScale = Math.min(scaleW, scaleH);
    // Si la imagen cabe completa en la ventana a escala 100%, mostrar al 100%
    return Math.min(1.0, fitScale);
  }

  function zoomImage(factor, cursorRelX = null, cursorRelY = null) {
    if (!viewerImage || !viewerImage.naturalWidth) return;

    const oldScale = imageZoomScale;
    let newScale = Math.max(0.05, Math.min(30.0, oldScale * factor));

    if (isImageFitMode) {
      panX = 0;
      panY = 0;
    }

    // Zoom centrado hacia la posición relativa del ratón
    if (cursorRelX !== null && cursorRelY !== null && oldScale > 0) {
      const scaleRatio = newScale / oldScale;
      panX = cursorRelX - scaleRatio * (cursorRelX - panX);
      panY = cursorRelY - scaleRatio * (cursorRelY - panY);
    }

    isImageFitMode = false;
    imageZoomScale = newScale;
    applyImageTransform();
  }

  function fitImage() {
    isImageFitMode = true;
    imageZoomScale = getFitScale();
    panX = 0;
    panY = 0;
    applyImageTransform();
  }

  function resetImageZoom() {
    isImageFitMode = false;
    imageZoomScale = 1.0;
    panX = 0;
    panY = 0;
    applyImageTransform();
  }

  function loadImageDocument(fileItem) {
    if (!viewerImage || !imageCheckerBackdrop) return;
    const rawUrl = `/api/file?path=${encodeURIComponent(fileItem.fullPath)}&raw=1`;
    viewerImage.src = '';
    imageDimBadge.textContent = 'Cargando...';
    imageSizeBadge.textContent = formatFileSize(fileItem.size);

    viewerImage.onload = () => {
      const w = viewerImage.naturalWidth;
      const h = viewerImage.naturalHeight;
      imageDimBadge.textContent = `${w} × ${h} px`;
      imageSizeBadge.textContent = formatFileSize(fileItem.size);

      // Fijar dimensiones base intrínsecas en el backdrop sin recortar
      imageCheckerBackdrop.style.width = `${w}px`;
      imageCheckerBackdrop.style.height = `${h}px`;
      viewerImage.style.width = '100%';
      viewerImage.style.height = '100%';
      viewerImage.style.maxWidth = 'none';
      viewerImage.style.maxHeight = 'none';

      fitImage();
      updateStats();
    };

    viewerImage.onerror = () => {
      imageDimBadge.textContent = 'Error al cargar';
      showToast('⚠️ No se pudo decodificar la imagen');
    };

    viewerImage.src = rawUrl;
  }

  if (btnImageZoomIn) btnImageZoomIn.addEventListener('click', () => zoomImage(1.25));
  if (btnImageZoomOut) btnImageZoomOut.addEventListener('click', () => zoomImage(0.8));
  if (btnImageZoomReset) btnImageZoomReset.addEventListener('click', resetImageZoom);
  if (btnImageZoomFit) btnImageZoomFit.addEventListener('click', fitImage);

  // Arrastre con el Mouse (Pan / Drag to Explore)
  if (imageCanvasViewport) {
    imageCanvasViewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // Solo clic izquierdo
      isPanningImage = true;
      panStartX = e.clientX - panX;
      panStartY = e.clientY - panY;
      imageCanvasViewport.classList.add('panning');
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isPanningImage) return;
      panX = e.clientX - panStartX;
      panY = e.clientY - panStartY;
      applyImageTransform(true);
    });

    window.addEventListener('mouseup', () => {
      if (!isPanningImage) return;
      isPanningImage = false;
      if (imageCanvasViewport) {
        imageCanvasViewport.classList.remove('panning');
      }
      applyImageTransform(false);
    });

    // Zoom hacia el cursor con la rueda del ratón
    imageCanvasViewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = imageCanvasViewport.getBoundingClientRect();
      const cursorRelX = e.clientX - (rect.left + rect.width / 2);
      const cursorRelY = e.clientY - (rect.top + rect.height / 2);
      const factor = e.deltaY < 0 ? 1.15 : 0.85;
      zoomImage(factor, cursorRelX, cursorRelY);
    }, { passive: false });

    // Doble clic para alternar Ajustar <-> 100%
    imageCanvasViewport.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (isImageFitMode) {
        resetImageZoom();
      } else {
        fitImage();
      }
    });
  }

  function renderLivePreview() {
    if (!currentFile || (currentFile.ext !== '.html' && currentFile.ext !== '.htm')) return;
    previewUrlLabel.textContent = `🌐 Vista en vivo: ${currentFile.relPath}`;
    previewFrame.src = `/live-view?path=${encodeURIComponent(currentFile.fullPath)}`;
  }

  btnReloadPreview.addEventListener('click', () => {
    if (previewFrame.src) {
      previewFrame.src = previewFrame.src;
    }
  });

  function renderMarkdownPreview() {
    if (!currentFile || !window.marked) return;
    const text = cmView ? window.CodeMirror6.getEditorDoc(cmView) : (originalContent || '');
    markdownPreviewBody.innerHTML = marked.parse(text);
  }

  btnReloadMdPreview.addEventListener('click', () => {
    renderMarkdownPreview();
  });

  // ==========================================================
  // GUARDAR DOCUMENTO PDF CON PDF-LIB
  // ==========================================================
  async function saveCurrentPdfFile() {
    if (!currentFile || currentFile.ext !== '.pdf' || !pdfRawBytes || !window.PDFLib) return false;

    saveStatusIndicator.textContent = 'Compilando y guardando PDF...';

    try {
      const pdfLibDoc = await PDFLib.PDFDocument.load(pdfRawBytes);
      const pages = pdfLibDoc.getPages();
      const helvetica = await pdfLibDoc.embedFont(PDFLib.StandardFonts.Helvetica);

      function hexToRgb01(hex) {
        hex = (hex || '#000000').replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
        const num = parseInt(hex, 16);
        return {
          r: ((num >> 16) & 255) / 255,
          g: ((num >> 8) & 255) / 255,
          b: (num & 255) / 255
        };
      }

      // 1. Borrar con whiteout cualquier caja eliminada desde el último guardado
      for (const [pageNumStr, boxes] of Object.entries(deletedBoxesByPage)) {
        const pageIdx = parseInt(pageNumStr, 10) - 1;
        if (pageIdx < 0 || pageIdx >= pages.length) continue;
        const page = pages[pageIdx];
        for (const box of boxes) {
          page.drawRectangle({
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            color: PDFLib.rgb(1, 1, 1)
          });
        }
      }
      deletedBoxesByPage = {};

      // 2. Aplicar todas las anotaciones activas
      for (const [pageNumStr, list] of Object.entries(annotationsByPage)) {
        const pageIdx = parseInt(pageNumStr, 10) - 1;
        if (pageIdx < 0 || pageIdx >= pages.length) continue;
        const page = pages[pageIdx];
        const pageH = page.getHeight();

        for (const ann of list) {
          const pdfX = ann.x;
          const pdfY = pageH - ann.y - ann.height;
          const pdfW = ann.width;
          const pdfH = ann.height;

          // Si el elemento se movió de una posición guardada anterior, tapar posición vieja
          if (ann._savedBox && (ann._savedBox.x !== pdfX || ann._savedBox.y !== pdfY || ann._savedBox.width !== pdfW || ann._savedBox.height !== pdfH)) {
            page.drawRectangle({
              x: ann._savedBox.x,
              y: ann._savedBox.y,
              width: ann._savedBox.width,
              height: ann._savedBox.height,
              color: PDFLib.rgb(1, 1, 1)
            });
          }

          if (ann.type === 'whiteout') {
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              color: PDFLib.rgb(1, 1, 1)
            });
          } else if (ann.type === 'rect') {
            const c = hexToRgb01(ann.color || '#e03131');
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              borderColor: PDFLib.rgb(c.r, c.g, c.b),
              borderWidth: ann.borderWidth || 2
            });
          } else if (ann.type === 'highlight') {
            const c = hexToRgb01(ann.color || '#ffd43b');
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              color: PDFLib.rgb(c.r, c.g, c.b),
              opacity: 0.35
            });
          } else if (ann.type === 'text') {
            const fontSize = ann.fontSize || 12;
            const c = hexToRgb01(ann.color || '#000000');

            // Whiteout base debajo del texto para que no se superponga texto previo si se editó
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              color: PDFLib.rgb(1, 1, 1)
            });

            // Fórmula exacta de línea base en Helvetica (0.75 * fontSize de distancia al tope del cuadro)
            const textY = pageH - ann.y - (0.75 * fontSize);
            page.drawText(ann.text || '', {
              x: pdfX,
              y: textY,
              size: fontSize,
              font: helvetica,
              color: PDFLib.rgb(c.r, c.g, c.b)
            });
          } else if (ann.type === 'image' && ann.dataUrl) {
            const base64Data = ann.dataUrl.split(',')[1];
            const imgBytes = Uint8Array.from(atob(base64Data), ch => ch.charCodeAt(0));
            const isJpg = ann.imgType === 'jpeg' || ann.imgType === 'jpg';
            const embedded = isJpg ? await pdfLibDoc.embedJpg(imgBytes) : await pdfLibDoc.embedPng(imgBytes);
            page.drawImage(embedded, {
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH
            });
          }

          // Guardar registro de la caja consolidada
          ann._savedBox = { x: pdfX, y: pdfY, width: pdfW, height: pdfH };
        }
      }

      // Incrustar metadatos en el Subject del PDF para persistencia editable completa
      pdfLibDoc.setSubject('WORKSPACE_STUDIO_META:' + JSON.stringify(annotationsByPage));

      const savedBytes = await pdfLibDoc.save();

      let binaryStr = '';
      const chunkSize = 8192;
      for (let i = 0; i < savedBytes.length; i += chunkSize) {
        binaryStr += String.fromCharCode.apply(null, savedBytes.subarray(i, i + chunkSize));
      }
      const base64Str = btoa(binaryStr);

      const res = await fetch('/api/save-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: currentFile.fullPath,
          base64: base64Str
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error al guardar PDF');
      }

      pdfRawBytes = savedBytes.buffer.slice(savedBytes.byteOffset, savedBytes.byteOffset + savedBytes.byteLength);

      setDirty(false);
      saveStatusIndicator.textContent = '✓ Guardado con éxito';
      saveStatusIndicator.className = 'status-clean';
      showToast('✓ PDF guardado con éxito');

      // Recargar en pdfjsLib manteniendo elementos interactivos en pantalla
      if (currentRenderTask) {
        try { currentRenderTask.cancel(); } catch (_) {}
        currentRenderTask = null;
      }

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(pdfRawBytes.slice(0)),
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
        cMapPacked: true
      });
      pdfDoc = await loadingTask.promise;
      renderPdfPage(currentPdfPage);

      return true;
    } catch (err) {
      console.error('[Workspace Studio] Error al guardar PDF:', err);
      saveStatusIndicator.textContent = '✗ Error al guardar';
      saveStatusIndicator.className = 'status-dirty';
      alert('No se pudo guardar el PDF: ' + err.message);
      return false;
    }
  }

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
    if (!currentFile) return false;
    if (currentFile.ext === '.pdf') {
      return saveCurrentPdfFile();
    }

    const contentToSave = cmView ? window.CodeMirror6.getEditorDoc(cmView) : originalContent;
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

      // Si está en vista previa de Markdown, actualizar renderizado
      if (currentViewMode === 'markdown') {
        renderMarkdownPreview();
      }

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
  // GESTIÓN DEL MODAL Y CAMBIO DE WORKSPACE / REPOSITORIO
  // ==========================================================
  async function openWorkspaceModal() {
    if (!workspaceModal) return;
    workspaceCurrentPath.textContent = currentWorkspacePath || 'No detectado';
    workspacePathInput.value = currentWorkspacePath || '';
    workspaceModal.style.display = 'flex';
    setTimeout(() => { workspacePathInput.focus(); workspacePathInput.select(); }, 50);

    // Cargar proyectos recientes desde /api/workspace-info
    try {
      recentWorkspacesList.innerHTML = '<div style="padding: 10px; font-size: 11px; color: var(--text-muted);">Cargando proyectos recientes...</div>';
      const res = await fetch('/api/workspace-info');
      const data = await res.json();
      const recents = data.recent || [];

      if (recents.length === 0) {
        recentWorkspacesList.innerHTML = '<div style="padding: 10px; font-size: 11px; color: var(--text-muted);">No se encontraron otros proyectos recientes</div>';
        return;
      }

      recentWorkspacesList.innerHTML = '';
      recents.forEach(item => {
        const isCurrent = item.path.toLowerCase() === (currentWorkspacePath || '').toLowerCase();
        const itemEl = document.createElement('div');
        itemEl.className = 'workspace-recent-item' + (isCurrent ? ' active' : '');
        itemEl.innerHTML = `
          <i class="codicon codicon-folder recent-icon"></i>
          <div class="recent-info">
            <span class="recent-name">${item.name}</span>
            <span class="recent-path" title="${item.path}">${item.path}</span>
          </div>
        `;

        itemEl.addEventListener('click', () => {
          switchWorkspace(item.path);
        });

        recentWorkspacesList.appendChild(itemEl);
      });
    } catch (err) {
      console.error('[Workspace Studio] Error al cargar información de workspace:', err);
      recentWorkspacesList.innerHTML = '<div style="padding: 10px; font-size: 11px; color: var(--text-muted);">Error al cargar proyectos recientes</div>';
    }
  }

  function closeWorkspaceModal() {
    if (workspaceModal) {
      workspaceModal.style.display = 'none';
    }
  }

  async function switchWorkspace(newPath) {
    if (!newPath || !newPath.trim()) {
      showToast('⚠️ Introduce una ruta de carpeta válida');
      return;
    }

    const trimmed = newPath.trim();
    if (trimmed.toLowerCase() === (currentWorkspacePath || '').toLowerCase()) {
      closeWorkspaceModal();
      return;
    }

    try {
      const res = await fetch('/api/set-workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: trimmed })
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'No se pudo cambiar de workspace');
      }

      closeWorkspaceModal();
      closeDocument();
      defaultFoldersInitialized = false;
      await loadFiles();
      showToast(`✓ Espacio de trabajo cambiado a ${result.rootName}`);
    } catch (err) {
      console.error('[Workspace Studio] Error al cambiar workspace:', err);
      alert('Error al cambiar el espacio de trabajo: ' + err.message);
    }
  }

  if (btnChangeWorkspace) {
    btnChangeWorkspace.addEventListener('click', openWorkspaceModal);
  }

  if (btnWorkspaceModalClose) {
    btnWorkspaceModalClose.addEventListener('click', closeWorkspaceModal);
  }

  if (btnWorkspaceApply) {
    btnWorkspaceApply.addEventListener('click', () => {
      switchWorkspace(workspacePathInput.value);
    });
  }

  if (workspacePathInput) {
    workspacePathInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        switchWorkspace(workspacePathInput.value);
      }
    });
  }

  // Atajos globales de teclado
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      openSearch();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 't' || e.key === 'T')) {
      // Atajo Ctrl+Shift+T para formatear tabla Markdown
      if (currentFile && (currentFile.ext === '.md' || currentFile.ext === '.markdown') && cmView && window.MarkdownTableEditor) {
        e.preventDefault();
        const ok = window.MarkdownTableEditor.formatCurrentTableInEditor(cmView);
        if (ok) showToast('✓ Tabla Markdown formateada');
      }
    } else if (e.key === 'Escape') {
      if (workspaceModal && workspaceModal.style.display !== 'none') {
        closeWorkspaceModal();
      } else if (editorSearchBox && editorSearchBox.style.display !== 'none') {
        closeSearch();
      }
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (currentViewMode === 'pdf' && selectedAnnotation) {
        const isEditingText = document.querySelector('.pdf-annotation-item.editing');
        if (!isEditingText) {
          e.preventDefault();
          deleteSelectedPdfAnnotation();
        }
      }
    }
  });

  btnRefreshFiles.addEventListener('click', loadFiles);

  // Descartar cambios al ocultar o cerrar el panel
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isDirty && currentFile && cmView) {
      window.CodeMirror6.setEditorDoc(cmView, originalContent);
      setDirty(false);
    }
  });

  window.addEventListener('beforeunload', () => {
    if (isDirty && currentFile && cmView) {
      window.CodeMirror6.setEditorDoc(cmView, originalContent);
      setDirty(false);
    }
  });

  // Inicialización limpia
  initCodeMirror();
  loadFiles();
});
