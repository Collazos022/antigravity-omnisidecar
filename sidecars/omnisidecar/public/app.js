// ==========================================================
// ANTIGRAVITY OMNISIDECAR - CONTROLADOR FRONTEND v1.6.0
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
  const btnReloadDocument = document.getElementById('btnReloadDocument');
  const unsavedDot = document.getElementById('unsavedDot');
  const btnToggleExplorer = document.getElementById('btnToggleExplorer');

  // Panel lateral de archivos (Workspace Explorer) y Divisor Redimensionable
  const workspaceExplorerSidebar = document.getElementById('workspaceExplorerSidebar');
  const sidebarResizer = document.getElementById('sidebarResizer');
  const explorerTitle = document.getElementById('explorerTitle');
  const btnChangeWorkspace = document.getElementById('btnChangeWorkspace');
  const explorerFileList = document.getElementById('explorerFileList');
  const explorerFilterInput = document.getElementById('explorerFilterInput');
  const btnClearExplorerFilter = document.getElementById('btnClearExplorerFilter');
  let explorerFilterQuery = '';

  // Modal de Selección y Cambio de Workspace
  const workspaceModal = document.getElementById('workspaceModal');
  const btnWorkspaceModalClose = document.getElementById('btnWorkspaceModalClose');
  const workspaceCurrentPath = document.getElementById('workspaceCurrentPath');
  const workspacePathInput = document.getElementById('workspacePathInput');
  const btnWorkspaceApply = document.getElementById('btnWorkspaceApply');
  const recentWorkspacesList = document.getElementById('recentWorkspacesList');

  // Modal Acerca de OmniSidecar
  const brandLogoBtn = document.getElementById('brandLogoBtn');
  const aboutModal = document.getElementById('aboutModal');
  const btnAboutModalClose = document.getElementById('btnAboutModalClose');
  const btnAboutOk = document.getElementById('btnAboutOk');

  // Tooltip flotante global multilínea
  const omniFloatingTooltip = document.getElementById('omniFloatingTooltip');

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function showOmniTooltip(html, targetEl, placement = 'auto') {
    if (!omniFloatingTooltip) return;
    omniFloatingTooltip.innerHTML = html;
    omniFloatingTooltip.style.display = 'block';

    const rect = targetEl.getBoundingClientRect();
    const tipRect = omniFloatingTooltip.getBoundingClientRect();

    let top = rect.bottom + 6;
    let left = rect.left;

    if (placement === 'right') {
      top = rect.top - 2;
      left = rect.right + 12;
      if (left + tipRect.width > window.innerWidth - 10) {
        left = Math.max(10, rect.left + 24);
        top = rect.bottom + 4;
      }
    } else if (placement === 'below') {
      top = rect.bottom + 6;
      left = rect.left;
      if (left + tipRect.width > window.innerWidth - 10) {
        left = window.innerWidth - tipRect.width - 10;
      }
    }

    if (top + tipRect.height > window.innerHeight - 10) {
      top = Math.max(10, window.innerHeight - tipRect.height - 10);
    }
    if (top < 10) top = 10;
    if (left < 10) left = 10;

    omniFloatingTooltip.style.top = `${top}px`;
    omniFloatingTooltip.style.left = `${left}px`;
    requestAnimationFrame(() => {
      omniFloatingTooltip.classList.add('visible');
    });
  }

  function hideOmniTooltip() {
    if (!omniFloatingTooltip) return;
    omniFloatingTooltip.classList.remove('visible');
    omniFloatingTooltip.style.display = 'none';
  }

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

  // Elementos del Visor de Modelos 3D (Three.js WebGL)
  const viewModel3d = document.getElementById('viewModel3d');
  const modelDimBadge = document.getElementById('modelDimBadge');
  const modelTrianglesBadge = document.getElementById('modelTrianglesBadge');
  const modelFormatBadge = document.getElementById('modelFormatBadge');
  const btnModelAutoRotate = document.getElementById('btnModelAutoRotate');
  const btnModelResetCamera = document.getElementById('btnModelResetCamera');
  const btnModelToggleGrid = document.getElementById('btnModelToggleGrid');
  const btnModelToggleWireframe = document.getElementById('btnModelToggleWireframe');
  const btnModelToggleBBox = document.getElementById('btnModelToggleBBox');
  const btnModelSection = document.getElementById('btnModelSection');
  const btnModelMeasure = document.getElementById('btnModelMeasure');
  const btnModelScreenshot = document.getElementById('btnModelScreenshot');
  const modelMeasureBadge = document.getElementById('modelMeasureBadge');
  const modelSectionBar = document.getElementById('modelSectionBar');
  const modelSectionAxis = document.getElementById('modelSectionAxis');
  const modelSectionSlider = document.getElementById('modelSectionSlider');
  const modelSectionValue = document.getElementById('modelSectionValue');
  const btnModelSectionFlip = document.getElementById('btnModelSectionFlip');
  const modelColorWrapper = document.getElementById('modelColorWrapper');
  const modelColorPicker = document.getElementById('modelColorPicker');
  const btnModelPlayAnim = document.getElementById('btnModelPlayAnim');
  const modelCanvasViewport = document.getElementById('modelCanvasViewport');
  const modelCanvasContainer = document.getElementById('modelCanvasContainer');
  const modelLoadingOverlay = document.getElementById('modelLoadingOverlay');
  const modelLoadingText = document.getElementById('modelLoadingText');
  const MODEL_EXTENSIONS = new Set(['.stl', '.obj', '.gltf', '.glb']);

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
      console.error('[Antigravity OmniSidecar] Error al inicializar CodeMirror 6:', err);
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
      case '.stl':
      case '.obj':
      case '.gltf':
      case '.glb':
        return '<i class="codicon codicon-symbol-misc" style="color: #38bdf8;"></i>'; // Modelo 3D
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

      rowEl.appendChild(folderIcon);
      rowEl.appendChild(label);

      rowEl.addEventListener('mouseenter', () => {
        const html = `
          <div class="omni-tooltip-title">${escapeHtml(node.name)}</div>
          <div class="omni-tooltip-path">${escapeHtml(node.fullPath)}</div>
        `;
        showOmniTooltip(html, rowEl, 'right');
      });
      rowEl.addEventListener('mouseleave', hideOmniTooltip);

      const childrenContainer = document.createElement('div');
      childrenContainer.className = 'tree-children' + (isExpanded ? '' : ' collapsed');

      if (Array.isArray(node.children) && node.children.length > 0) {
        node.children.forEach(child => {
          renderTreeNode(child, childrenContainer, level + 1);
        });
      }

      rowEl.addEventListener('click', (e) => {
        e.stopPropagation();
        hideOmniTooltip();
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

      rowEl.appendChild(fileIcon);
      rowEl.appendChild(label);

      rowEl.addEventListener('mouseenter', () => {
        const html = `
          <div class="omni-tooltip-title">${escapeHtml(node.name)}</div>
          <div class="omni-tooltip-path">${escapeHtml(node.fullPath)}</div>
        `;
        showOmniTooltip(html, rowEl, 'right');
      });
      rowEl.addEventListener('mouseleave', hideOmniTooltip);

      rowEl.addEventListener('click', (e) => {
        e.stopPropagation();
        hideOmniTooltip();
        requestLoadFile(node);
      });

      nodeEl.appendChild(rowEl);
    }

    container.appendChild(nodeEl);
  }

  function filterWorkspaceTree(nodes, query) {
    if (!query) return nodes;
    const q = query.toLowerCase();
    const out = [];
    for (const node of nodes) {
      if (node.type === 'folder') {
        const filteredChildren = filterWorkspaceTree(node.children || [], q);
        if (filteredChildren.length > 0 || (node.name && node.name.toLowerCase().includes(q))) {
          out.push({ ...node, children: filteredChildren, _forceExpanded: true });
        }
      } else {
        const nameMatch = node.name && node.name.toLowerCase().includes(q);
        const pathMatch = node.relPath && node.relPath.toLowerCase().includes(q);
        if (nameMatch || pathMatch) {
          out.push(node);
        }
      }
    }
    return out;
  }

  function renderFileExplorer() {
    explorerFileList.innerHTML = '';

    if (!workspaceTree || workspaceTree.length === 0) {
      explorerFileList.innerHTML = '<div style="padding: 10px 14px; font-size: 11px; color: var(--text-muted);">Sin archivos en el proyecto</div>';
      return;
    }

    const q = explorerFilterQuery.trim();
    const nodesToRender = q ? filterWorkspaceTree(workspaceTree, q) : workspaceTree;

    if (nodesToRender.length === 0) {
      explorerFileList.innerHTML = '<div style="padding: 10px 14px; font-size: 11px; color: var(--text-muted);">Sin coincidencias para el filtro</div>';
      return;
    }

    if (q) {
      const expandAll = (list) => {
        for (const n of list) {
          if (n.type === 'folder') {
            expandedFolders.add(n.relPath);
            if (n.children) expandAll(n.children);
          }
        }
      };
      expandAll(nodesToRender);
    }

    // Renderizar directamente los documentos y subcarpetas de primer nivel del repo
    nodesToRender.forEach(node => {
      renderTreeNode(node, explorerFileList, 0);
    });
  }

  if (explorerFilterInput) {
    explorerFilterInput.addEventListener('input', () => {
      explorerFilterQuery = explorerFilterInput.value || '';
      if (btnClearExplorerFilter) {
        btnClearExplorerFilter.style.display = explorerFilterQuery ? 'inline-flex' : 'none';
      }
      renderFileExplorer();
    });
    explorerFilterInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        explorerFilterInput.value = '';
        explorerFilterQuery = '';
        if (btnClearExplorerFilter) btnClearExplorerFilter.style.display = 'none';
        renderFileExplorer();
        explorerFilterInput.blur();
      }
    });
  }

  if (btnClearExplorerFilter) {
    btnClearExplorerFilter.addEventListener('click', () => {
      if (explorerFilterInput) {
        explorerFilterInput.value = '';
        explorerFilterInput.focus();
      }
      explorerFilterQuery = '';
      btnClearExplorerFilter.style.display = 'none';
      renderFileExplorer();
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
    if (currentViewMode === 'model3d' && currentFile) {
      editorStatsLabel.textContent = `Modelo 3D (${currentFile.name} | ${formatFileSize(currentFile.size || 0)})`;
      return;
    }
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

  // Parámetros iniciales desde la URL del iframe (Antigravity pasa ?conversationId=... y opcionalmente ?file=...)
  const urlParams = new URLSearchParams(window.location.search);
  const activeConversationId = urlParams.get('conversationId') || '';
  const initialFileParam = urlParams.get('file') || '';
  let sessionCustomWorkspace = null;

  // ==========================================================
  // CARGA Y EXPLORACIÓN DE ARCHIVOS
  // ==========================================================
  async function loadFiles() {
    try {
      const qs = new URLSearchParams();
      if (sessionCustomWorkspace) {
        qs.set('dir', sessionCustomWorkspace);
      } else {
        qs.set('default', '1');
        if (activeConversationId) {
          qs.set('conversationId', activeConversationId);
        }
      }
      const res = await fetch(`/api/files?${qs.toString()}`);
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
      console.error('[Antigravity OmniSidecar] Error al cargar lista de archivos:', err);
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

    // Limpiar visor de modelos 3D
    if (viewModel3d) {
      if (modelDimBadge) modelDimBadge.textContent = '0 × 0 × 0 mm';
      if (modelTrianglesBadge) modelTrianglesBadge.textContent = '0 triángulos';
      if (modelFormatBadge) modelFormatBadge.textContent = '3D';
      if (typeof cleanup3DScene === 'function') cleanup3DScene();
    }

    btnToggleView.style.display = 'none';
    btnSave.style.display = 'none';
    if (btnReloadDocument) btnReloadDocument.style.display = 'none';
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
    const isModel3D = MODEL_EXTENSIONS.has(ext);
    const isMarkdown = (ext === '.md' || ext === '.markdown');
    const isHtml = (ext === '.html' || ext === '.htm');

    // Mostrar acciones horizontales
    btnCopyContent.style.display = 'flex';
    btnCopyPath.style.display = 'flex';
    btnShowInExplorer.style.display = 'flex';
    actionSubDivider.style.display = 'block';
    if (btnReloadDocument) btnReloadDocument.style.display = 'flex';

    // Botón de formateo de tablas visible solo en Markdown
    btnFormatTable.style.display = isMarkdown ? 'flex' : 'none';

    // 1. Caso: Modelo 3D (STL, OBJ, GLTF, GLB)
    if (isModel3D) {
      btnSave.style.display = 'none';
      btnToggleView.style.display = 'none';
      btnSearch.style.display = 'none';
      closeSearch();
      setMode('model3d');
      await load3DModel(fileItem);
      return;
    }

    // 2. Caso: Imagen (PNG, JPG, JPEG, GIF, SVG, WEBP, ICO, BMP, AVIF)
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

    // 3. Caso: Documento PDF
    if (ext === '.pdf') {
      btnSave.style.display = 'flex';
      btnToggleView.style.display = 'none';
      btnSearch.style.display = 'none';
      closeSearch();
      setMode('pdf');
      loadPdfDocument(fileItem.fullPath);
      return;
    }

    // 4. Caso: Archivo de texto/código (HTML, CSS, JS, PY, JSON, MD, etc.)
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
      console.error('[Antigravity OmniSidecar] Error al leer archivo:', err);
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
      console.error('[Antigravity OmniSidecar] pdfjsLib no está cargado');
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
      console.error('[Antigravity OmniSidecar] Error al renderizar PDF:', err);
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
      console.error('[Antigravity OmniSidecar] Error en render de página:', err);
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

        if (currentPdfTool !== 'select') {
          setPdfTool('select');
        }

        selectedAnnotation = ann;

        // Actualizar estado de selección en el DOM existente sin destruirlo
        pdfAnnotationLayer.querySelectorAll('.pdf-annotation-item').forEach(el => {
          if (el !== itemEl) {
            el.classList.remove('selected');
            el.querySelectorAll('.handle').forEach(h => h.remove());
          }
        });

        itemEl.classList.add('selected');
        ['nw', 'ne', 'se', 'sw'].forEach(hName => {
          if (!itemEl.querySelector(`.handle-${hName}`)) {
            const h = document.createElement('div');
            h.className = `handle handle-${hName}`;
            h.dataset.handle = hName;
            itemEl.appendChild(h);
          }
        });

        btnPdfDeleteAnnotation.style.display = 'flex';
        if (ann.fontSize) pdfFontSizeSelect.value = String(ann.fontSize);
        if (ann.color) pdfColorPicker.value = ann.color;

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
    if (viewModel3d) viewModel3d.classList.remove('active');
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
    } else if (mode === 'model3d') {
      if (viewModel3d) viewModel3d.classList.add('active');
      if (threeRenderer && threeCamera && modelCanvasViewport) {
        setTimeout(() => {
          const w = modelCanvasViewport.clientWidth || 300;
          const h = modelCanvasViewport.clientHeight || 300;
          threeCamera.aspect = w / h;
          threeCamera.updateProjectionMatrix();
          threeRenderer.setSize(w, h);
        }, 50);
      }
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
      console.error('[Antigravity OmniSidecar] Error al guardar PDF:', err);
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
      console.error('[Antigravity OmniSidecar] Error al guardar archivo:', err);
      saveStatusIndicator.textContent = '✗ Error al guardar';
      saveStatusIndicator.className = 'status-dirty';
      alert('No se pudo guardar el archivo: ' + err.message);
      return false;
    }
  }

  btnSave.addEventListener('click', saveCurrentFile);

  // Recargar archivo desde el disco (descartando cambios no guardados)
  async function reloadCurrentDocument() {
    if (!currentFile) return;
    const targetFile = currentFile;
    setDirty(false);
    await executeLoadFile(targetFile);
    showToast(`✓ Archivo ${targetFile.name} recargado desde disco`);
  }

  if (btnReloadDocument) {
    btnReloadDocument.addEventListener('click', reloadCurrentDocument);
  }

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
      const infoUrl = activeConversationId
        ? `/api/workspace-info?conversationId=${encodeURIComponent(activeConversationId)}`
        : '/api/workspace-info';
      const res = await fetch(infoUrl);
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
      console.error('[Antigravity OmniSidecar] Error al cargar información de workspace:', err);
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
        body: JSON.stringify({ path: trimmed, conversationId: activeConversationId || undefined })
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'No se pudo cambiar de workspace');
      }

      sessionCustomWorkspace = result.workspace;
      closeWorkspaceModal();
      closeDocument();
      defaultFoldersInitialized = false;
      await loadFiles();
      showToast(`✓ Espacio de trabajo cambiado a ${result.rootName}`);
    } catch (err) {
      console.error('[Antigravity OmniSidecar] Error al cambiar workspace:', err);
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

  // Control del modal Acerca de OmniSidecar
  function openAboutModal() {
    if (aboutModal) {
      aboutModal.style.display = 'flex';
    }
  }

  function closeAboutModal() {
    if (aboutModal) {
      aboutModal.style.display = 'none';
    }
  }

  // -------------------------------------------------------------
  // TOOLTIP "ACERCA DE..." ESTILO ANTIGRAVITY TOKENS HUD
  // -------------------------------------------------------------
  let panelTooltipEl = document.getElementById("omni-panel-tooltip");
  if (!panelTooltipEl) {
    panelTooltipEl = document.createElement("div");
    panelTooltipEl.id = "omni-panel-tooltip";
    panelTooltipEl.style.cssText = [
      "position: fixed",
      "z-index: 9999999",
      "background: rgba(28, 28, 30, 0.98)",
      "backdrop-filter: blur(20px)",
      "-webkit-backdrop-filter: blur(20px)",
      "border: 1px solid rgba(255, 255, 255, 0.08)",
      "border-radius: 12px",
      "padding: 10px 12px",
      "box-shadow: 0 10px 32px rgba(0, 0, 0, 0.65)",
      "color: #e2e8f0",
      "font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      "font-size: 11.5px",
      "line-height: 1.35",
      "opacity: 0",
      "transform: translateY(4px)",
      "transition: opacity 0.16s ease, transform 0.16s ease",
      "pointer-events: none",
      "box-sizing: border-box",
      "user-select: none",
      "width: 290px",
      "display: none"
    ].join("; ");
    document.body.appendChild(panelTooltipEl);
  }

  panelTooltipEl.innerHTML = `
    <!-- 1. Nombre del Plugin (En negrita) y Versión contigua más pequeña -->
    <div style="display: flex; align-items: baseline; gap: 6px; margin-bottom: 5px; flex-wrap: wrap;">
      <span style="font-size: 12px; font-weight: 700; color: #ffffff; letter-spacing: -0.2px;">
        OmniSidecar
      </span>
      <span style="font-size: 9.5px; font-weight: 600; background: rgba(56, 189, 248, 0.14); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); padding: 0.5px 5px; border-radius: 9999px; letter-spacing: 0.2px;">
        v1.6.0
      </span>
    </div>

    <!-- 2. Fecha de Actualización y verificación real de nueva versión -->
    <div id="omni-update-row" style="display: flex; align-items: center; gap: 6px; color: #34d399; font-size: 10.5px; font-weight: 500; margin-bottom: 6px;">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
        <circle cx="12" cy="12" r="10"/>
        <path d="m9 12 2 2 4-4"/>
      </svg>
      <span id="omni-update-status">v1.6.0 • Al día ✓</span>
    </div>

    <!-- 3. Breve descripción -->
    <div style="color: #94a3b8; font-size: 11px; line-height: 1.35; margin-bottom: 8px;">
      Panel auxiliar local para Antigravity 2.0 con visor 3D, editor de PDF, visor de imágenes y CodeMirror 6.
    </div>

    <!-- 4. Repo de GitHub -->
    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 7px;">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink: 0; color: #cbd5e1;">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
      </svg>
      <span id="omni-gh-link" style="color: #38bdf8; font-size: 10.5px; font-weight: 500; cursor: pointer; text-decoration: underline;">
        Collazos022/antigravity-omnisidecar ↗
      </span>
    </div>

    <!-- 5. Separador tenue (-------) -->
    <div style="border-top: 1px solid rgba(255, 255, 255, 0.08); margin: 6px 0 6px 0;"></div>

    <!-- 6. Detalles de la funcionalidad relevantes -->
    <div style="display: flex; flex-direction: column; gap: 3px; font-size: 10px; color: #94a3b8; line-height: 1.35;">
      <div>• Visor 3D WebGL con cotas, sección, medición mm y PNG</div>
      <div>• Edición, anotación y firma de documentos PDF</div>
      <div>• Visor de imágenes con paneo y zoom hacia el cursor</div>
      <div>• CodeMirror 6 con Live Preview HTML sincronizado</div>
      <div>• Filtro rápido de archivos (Ctrl+P) y apertura vía MCP</div>
    </div>
  `;

  const ghLink = document.getElementById("omni-gh-link");
  if (ghLink) {
    ghLink.onclick = (e) => {
      e.stopPropagation();
      window.open("https://github.com/Collazos022/antigravity-omnisidecar", "_blank");
    };
  }

  // Verificar versión real en GitHub Releases (cacheado 12h en backend, tolerante a offline)
  fetch('/api/check-update')
    .then(r => r.ok ? r.json() : null)
    .then(info => {
      if (!info) return;
      const statusEl = document.getElementById('omni-update-status');
      const rowEl = document.getElementById('omni-update-row');
      if (!statusEl || !rowEl) return;
      if (info.hasUpdate) {
        rowEl.style.color = '#fbbf24';
        rowEl.style.cursor = 'pointer';
        statusEl.textContent = `Nueva versión v${info.latest} disponible ↗`;
        rowEl.onclick = (e) => {
          e.stopPropagation();
          window.open(info.releaseUrl || 'https://github.com/Collazos022/antigravity-omnisidecar/releases', '_blank');
        };
      } else if (!info.offline) {
        statusEl.textContent = `Actualizado • v${info.current} al día ✓`;
      } else {
        statusEl.textContent = `v${info.current} • Modo local offline`;
      }
    })
    .catch(() => {});

  let panelTooltipHideTimer = null;

  function showPanelAboutTooltip(target) {
    if (panelTooltipHideTimer) clearTimeout(panelTooltipHideTimer);
    const el = target || brandLogoBtn;
    if (!el || !panelTooltipEl) return;

    panelTooltipEl.style.display = 'block';
    const rect = el.getBoundingClientRect();
    let top = rect.bottom + 6;
    let left = rect.left;

    const tipWidth = 290;
    if (left + tipWidth > window.innerWidth - 10) {
      left = Math.max(10, window.innerWidth - tipWidth - 10);
    }

    panelTooltipEl.style.left = left + "px";
    panelTooltipEl.style.top = top + "px";

    requestAnimationFrame(() => {
      panelTooltipEl.style.opacity = "1";
      panelTooltipEl.style.transform = "translateY(0)";
      panelTooltipEl.style.pointerEvents = "auto";
    });
  }

  function hidePanelAboutTooltip() {
    if (panelTooltipHideTimer) clearTimeout(panelTooltipHideTimer);
    panelTooltipHideTimer = setTimeout(() => {
      if (!panelTooltipEl) return;
      panelTooltipEl.style.opacity = "0";
      panelTooltipEl.style.transform = "translateY(4px)";
      panelTooltipEl.style.pointerEvents = "none";
      setTimeout(() => {
        if (panelTooltipEl && panelTooltipEl.style.opacity === "0") {
          panelTooltipEl.style.display = 'none';
        }
      }, 180);
    }, 220);
  }

  if (brandLogoBtn) {
    brandLogoBtn.addEventListener('click', () => {
      hidePanelAboutTooltip();
      openAboutModal();
    });
    brandLogoBtn.addEventListener('mouseenter', (e) => {
      showPanelAboutTooltip(e.currentTarget);
    });
    brandLogoBtn.addEventListener('mouseleave', () => {
      hidePanelAboutTooltip();
    });
  }

  panelTooltipEl.addEventListener('mouseenter', () => {
    if (panelTooltipHideTimer) clearTimeout(panelTooltipHideTimer);
  });
  panelTooltipEl.addEventListener('mouseleave', () => {
    hidePanelAboutTooltip();
  });

  if (explorerFileList) {
    explorerFileList.addEventListener('scroll', hideOmniTooltip);
  }

  if (btnAboutModalClose) {
    btnAboutModalClose.addEventListener('click', closeAboutModal);
  }

  if (btnAboutOk) {
    btnAboutOk.addEventListener('click', closeAboutModal);
  }

  if (aboutModal) {
    aboutModal.addEventListener('click', (e) => {
      if (e.target === aboutModal) closeAboutModal();
    });
  }

  // Atajos globales de teclado
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0')) {
      // Atajo universal Ctrl + 0 para ajustar / centrar cualquier visor
      e.preventDefault();
      fitCurrentView();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      openSearch();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
      // Atajo Ctrl + P para enfocar el filtro rápido de archivos del explorador
      e.preventDefault();
      if (workspaceExplorerSidebar && workspaceExplorerSidebar.classList.contains('collapsed')) {
        workspaceExplorerSidebar.classList.remove('collapsed');
        if (sidebarResizer) sidebarResizer.classList.remove('hidden');
      }
      if (explorerFilterInput) {
        explorerFilterInput.focus();
        explorerFilterInput.select();
      }
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 't' || e.key === 'T')) {
      // Atajo Ctrl+Shift+T para formatear tabla Markdown
      if (currentFile && (currentFile.ext === '.md' || currentFile.ext === '.markdown') && cmView && window.MarkdownTableEditor) {
        e.preventDefault();
        const ok = window.MarkdownTableEditor.formatCurrentTableInEditor(cmView);
        if (ok) showToast('✓ Tabla Markdown formateada');
      }
    } else if (e.key === 'Escape') {
      if (aboutModal && aboutModal.style.display !== 'none') {
        closeAboutModal();
      } else if (workspaceModal && workspaceModal.style.display !== 'none') {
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

  // ==========================================================
  // SUITE DE RENDERIZADO Y VISOR 3D WEBGL (THREE.JS)
  // Formatos soportados: STL, OBJ, GLTF, GLB
  // ==========================================================
  let threeScene = null;
  let threeCamera = null;
  let threeRenderer = null;
  let threeControls = null;
  let threeAnimFrameId = null;
  let currentModelGroup = null;
  let threeGridHelper = null;
  let threeBBoxHelper = null;
  let threeClock = null;
  let threeMixer = null;
  let threeAnimAction = null;
  let isPlayingAnimation = false;
  let isWireframeActive = false;
  let isBBoxActive = false;
  let isGridActive = true;
  let isAutoRotateActive = false;
  let currentModelColor = '#3b82f6';
  let modelResizeObserver = null;
  let defaultCameraState = { position: null, target: null };

  function initThreeScene() {
    if (threeRenderer) return;
    if (!window.THREE) {
      console.error('[Antigravity OmniSidecar] Three.js no está disponible en window.THREE');
      return;
    }

    const container = modelCanvasContainer;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // 1. Escena
    threeScene = new THREE.Scene();

    // 2. Cámara de perspectiva
    threeCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
    threeCamera.position.set(150, 150, 200);

    // 3. Renderer WebGL
    try {
      threeRenderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
      threeRenderer.localClippingEnabled = true;
      threeRenderer.setSize(width, height);
      threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (THREE.sRGBEncoding) {
        threeRenderer.outputEncoding = THREE.sRGBEncoding;
      }
      container.innerHTML = '';
      container.appendChild(threeRenderer.domElement);
    } catch (e) {
      console.error('[Antigravity OmniSidecar] Error inicializando WebGLRenderer:', e);
      return;
    }

    // 4. OrbitControls
    if (THREE.OrbitControls) {
      threeControls = new THREE.OrbitControls(threeCamera, threeRenderer.domElement);
      threeControls.enableDamping = true;
      threeControls.dampingFactor = 0.05;
      threeControls.screenSpacePanning = true;
      threeControls.minDistance = 1;
      threeControls.maxDistance = 8000;
    }

    // 5. Luces de escena (Iluminación de estudio óptima para piezas CAD / 3D)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    threeScene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight1.position.set(200, 400, 300);
    threeScene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.45);
    dirLight2.position.set(-200, -200, -200);
    threeScene.add(dirLight2);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x333333, 0.4);
    threeScene.add(hemiLight);

    // 6. Rejilla base (cama de impresión)
    threeGridHelper = new THREE.GridHelper(200, 20, 0x007acc, 0x3e3e3e);
    threeGridHelper.position.y = 0;
    threeGridHelper.visible = isGridActive;
    threeScene.add(threeGridHelper);

    // 7. Reloj para animaciones
    threeClock = new THREE.Clock();

    // 8. Bucle de animación continuo
    function animateThree() {
      threeAnimFrameId = requestAnimationFrame(animateThree);
      const delta = threeClock ? threeClock.getDelta() : 0.016;

      if (threeControls) {
        threeControls.update();
      }

      if (threeMixer && isPlayingAnimation) {
        threeMixer.update(delta);
      }

      if (threeRenderer && threeScene && threeCamera) {
        threeRenderer.render(threeScene, threeCamera);
      }
    }
    animateThree();

    // 9. ResizeObserver para ajuste dinámico al mover el splitter
    if (window.ResizeObserver && modelCanvasViewport) {
      modelResizeObserver = new ResizeObserver(() => {
        if (!threeRenderer || !threeCamera || !modelCanvasViewport) return;
        const w = modelCanvasViewport.clientWidth;
        const h = modelCanvasViewport.clientHeight;
        if (w > 0 && h > 0) {
          threeCamera.aspect = w / h;
          threeCamera.updateProjectionMatrix();
          threeRenderer.setSize(w, h);
        }
      });
      modelResizeObserver.observe(modelCanvasViewport);
    }
  }

  // Centrar cámara 3D en la pieza activa (reutilizable por botón y atajo Ctrl+0)
  function reset3DCamera() {
    if (!threeCamera || !threeControls) return;
    if (defaultCameraState.position && defaultCameraState.target) {
      threeCamera.position.copy(defaultCameraState.position);
      threeControls.target.copy(defaultCameraState.target);
      threeControls.update();
      showToast('✓ Cámara 3D centrada al modelo (Ctrl+0)');
    }
  }

  // Ajustar o centrar la vista según el tipo de documento activo (Ctrl + 0)
  function fitCurrentView() {
    if (currentViewMode === 'model3d') {
      reset3DCamera();
    } else if (currentViewMode === 'image') {
      if (typeof fitImage === 'function') {
        fitImage();
        showToast('✓ Imagen ajustada a la ventana (Ctrl+0)');
      }
    } else if (currentViewMode === 'pdf') {
      if (pdfFitWidth) {
        pdfFitWidth.click();
        showToast('✓ PDF ajustado al ancho (Ctrl+0)');
      }
    }
  }

  // Carga de modelos 3D según formato (con fetch directo y parseo robusto)
  async function load3DModel(fileItem) {
    initThreeScene();
    if (!threeScene) {
      showToast('⚠️ No se pudo inicializar el visor 3D WebGL');
      return;
    }

    clearCurrentModel();

    modelLoadingOverlay.style.display = 'flex';
    modelLoadingText.textContent = `Cargando ${fileItem.name}...`;

    const ext = (fileItem.ext || '').toLowerCase();
    const formatName = ext.replace('.', '').toUpperCase();
    modelFormatBadge.textContent = formatName;

    const rawUrl = `/api/file?path=${encodeURIComponent(fileItem.fullPath)}&raw=1`;

    try {
      let object3D = null;
      let hasAnimations = false;
      let hasTextures = false;

      // Usar fetch nativo con no-cache para máxima fiabilidad y evitar bloqueos de caché
      const res = await fetch(rawUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      if (ext === '.stl') {
        if (!THREE.STLLoader) throw new Error('Cargador STLLoader no disponible');
        const buffer = await res.arrayBuffer();
        const loader = new THREE.STLLoader();
        const geometry = loader.parse(buffer);
        geometry.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(currentModelColor),
          roughness: 0.35,
          metalness: 0.15,
          side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        object3D = new THREE.Group();
        object3D.add(mesh);

      } else if (ext === '.obj') {
        if (!THREE.OBJLoader) throw new Error('Cargador OBJLoader no disponible');
        const text = await res.text();
        const loader = new THREE.OBJLoader();
        const obj = loader.parse(text);
        obj.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) {
              child.geometry.computeVertexNormals();
            }
            child.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color(currentModelColor),
              roughness: 0.35,
              metalness: 0.15,
              side: THREE.DoubleSide
            });
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        object3D = obj;

      } else if (ext === '.glb') {
        if (!THREE.GLTFLoader) throw new Error('Cargador GLTFLoader no disponible');
        const buffer = await res.arrayBuffer();
        const loader = new THREE.GLTFLoader();
        const gltf = await new Promise((resolve, reject) => {
          loader.parse(buffer, '', resolve, reject);
        });
        object3D = gltf.scene;

        if (gltf.animations && gltf.animations.length > 0) {
          hasAnimations = true;
          threeMixer = new THREE.AnimationMixer(object3D);
          threeAnimAction = threeMixer.clipAction(gltf.animations[0]);
        }

        object3D.traverse((child) => {
          if (child.isMesh && child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const m of mats) {
              m.side = THREE.DoubleSide;
              if (m.map || m.normalMap || m.roughnessMap) {
                hasTextures = true;
              }
            }
          }
        });

      } else if (ext === '.gltf') {
        if (!THREE.GLTFLoader) throw new Error('Cargador GLTFLoader no disponible');
        const text = await res.text();
        const loader = new THREE.GLTFLoader();
        const gltf = await new Promise((resolve, reject) => {
          loader.parse(text, '', resolve, reject);
        });
        object3D = gltf.scene;

        if (gltf.animations && gltf.animations.length > 0) {
          hasAnimations = true;
          threeMixer = new THREE.AnimationMixer(object3D);
          threeAnimAction = threeMixer.clipAction(gltf.animations[0]);
        }

        object3D.traverse((child) => {
          if (child.isMesh && child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const m of mats) {
              m.side = THREE.DoubleSide;
              if (m.map || m.normalMap || m.roughnessMap) {
                hasTextures = true;
              }
            }
          }
        });
      }

      if (!object3D) throw new Error('Formato 3D no reconocido');

      currentModelGroup = object3D;
      threeScene.add(currentModelGroup);

      // Centrar, calcular cotas y asentar en el plano de la rejilla (Y = 0)
      setupModelTransformAndStats(currentModelGroup, ext);

      // Configurar botones de barra de herramientas (habilitados / deshabilitados en gris)
      configure3DToolbar(ext, hasAnimations, hasTextures);

      modelLoadingOverlay.style.display = 'none';
      updateStats();

    } catch (err) {
      console.error('[Antigravity OmniSidecar] Error al cargar modelo 3D:', err);
      modelLoadingOverlay.style.display = 'none';
      showToast(`⚠️ Error al cargar modelo 3D: ${err.message || 'Archivo no legible'}`);
    }
  }

  // Centrado, cotas y encuadre de cámara
  function setupModelTransformAndStats(modelGroup, ext) {
    const box = new THREE.Box3().setFromObject(modelGroup);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Centrar en X y Z; asentar la base en Y = 0 (sobre la rejilla)
    modelGroup.position.x = -center.x;
    modelGroup.position.z = -center.z;
    modelGroup.position.y = -box.min.y;
    modelGroup.updateMatrixWorld(true);

    // Ajustar cuadrícula adaptativa al tamaño del modelo
    const maxDim = Math.max(size.x, size.y, size.z, 20);
    const gridDim = Math.max(Math.ceil(maxDim * 1.6 / 50) * 50, 100);
    if (threeGridHelper) {
      threeScene.remove(threeGridHelper);
      if (threeGridHelper.geometry) threeGridHelper.geometry.dispose();
      threeGridHelper = new THREE.GridHelper(gridDim, Math.round(gridDim / 10), 0x007acc, 0x3e3e3e);
      threeGridHelper.position.y = 0;
      threeGridHelper.visible = isGridActive;
      threeScene.add(threeGridHelper);
    }

    // Bounding Box Helper (liberación segura de geometrías y materiales)
    if (threeBBoxHelper) {
      threeScene.remove(threeBBoxHelper);
      if (threeBBoxHelper.geometry) threeBBoxHelper.geometry.dispose();
      if (threeBBoxHelper.material) threeBBoxHelper.material.dispose();
      threeBBoxHelper = null;
    }
    threeBBoxHelper = new THREE.BoxHelper(modelGroup, 0x00ffcc);
    threeBBoxHelper.visible = isBBoxActive;
    threeScene.add(threeBBoxHelper);

    // Conteo de triángulos poligonales
    let triangleCount = 0;
    modelGroup.traverse((child) => {
      if (child.isMesh && child.geometry) {
        const geo = child.geometry;
        if (geo.index) {
          triangleCount += geo.index.count / 3;
        } else if (geo.attributes && geo.attributes.position) {
          triangleCount += geo.attributes.position.count / 3;
        }
      }
    });

    // Actualizar badges
    modelDimBadge.textContent = `${size.x.toFixed(1)} × ${size.z.toFixed(1)} × ${size.y.toFixed(1)} mm`;
    modelDimBadge.setAttribute('data-tooltip', `Dimensiones: X=${size.x.toFixed(2)} mm, Y=${size.z.toFixed(2)} mm, Z=${size.y.toFixed(2)} mm`);
    modelTrianglesBadge.textContent = `${Math.round(triangleCount).toLocaleString()} triángulos`;

    // Posición isométrica óptima de la cámara
    const camDist = Math.max(maxDim * 1.8, 30);
    const targetY = size.y / 2;
    threeCamera.position.set(camDist * 0.9, camDist * 0.75 + targetY, camDist * 1.1);
    threeCamera.near = Math.max(camDist / 500, 0.1);
    threeCamera.far = Math.max(camDist * 100, 5000);
    threeCamera.updateProjectionMatrix();

    if (threeControls) {
      threeControls.target.set(0, targetY, 0);
      threeControls.update();
    }

    defaultCameraState.position = threeCamera.position.clone();
    defaultCameraState.target = new THREE.Vector3(0, targetY, 0);
  }

  // Configuración de la barra según capacidades del archivo
  function configure3DToolbar(ext, hasAnimations, hasTextures) {
    // 1. Animaciones: solo si contiene clips de animación
    if (hasAnimations) {
      btnModelPlayAnim.disabled = false;
      btnModelPlayAnim.classList.remove('disabled');
      btnModelPlayAnim.setAttribute('data-tooltip', isPlayingAnimation ? 'Pausar animación' : 'Reproducir animación');
    } else {
      btnModelPlayAnim.disabled = true;
      btnModelPlayAnim.classList.add('disabled');
      const reason = (ext === '.stl') 
        ? 'Animaciones no disponibles en archivos STL' 
        : ((ext === '.obj') 
          ? 'Animaciones no disponibles en archivos OBJ' 
          : 'Este modelo GLTF no contiene clips de animación');
      btnModelPlayAnim.setAttribute('data-tooltip', reason);
      if (isPlayingAnimation) toggleModelAnimation();
    }

    // 2. Selector de color: STL y OBJ siempre pueden cambiarse. GLTF con texturas se deshabilita
    if (hasTextures) {
      modelColorWrapper.classList.add('disabled');
      modelColorPicker.disabled = true;
      modelColorWrapper.setAttribute('data-tooltip', 'Color no editable: el modelo utiliza texturas PBR integradas');
    } else {
      modelColorWrapper.classList.remove('disabled');
      modelColorPicker.disabled = false;
      modelColorWrapper.setAttribute('data-tooltip', 'Color de material de la pieza');
    }

    // 3. Funciones universales habilitadas
    btnModelAutoRotate.disabled = false;
    btnModelAutoRotate.classList.remove('disabled');

    btnModelResetCamera.disabled = false;
    btnModelResetCamera.classList.remove('disabled');

    btnModelToggleGrid.disabled = false;
    btnModelToggleGrid.classList.remove('disabled');

    btnModelToggleWireframe.disabled = false;
    btnModelToggleWireframe.classList.remove('disabled');

    btnModelToggleBBox.disabled = false;
    btnModelToggleBBox.classList.remove('disabled');
  }

  // Alternar reproducción de animación
  function toggleModelAnimation() {
    if (!threeMixer || !threeAnimAction) return;
    isPlayingAnimation = !isPlayingAnimation;
    if (isPlayingAnimation) {
      threeAnimAction.paused = false;
      threeAnimAction.play();
      btnModelPlayAnim.classList.add('active');
      btnModelPlayAnim.innerHTML = '<i class="codicon codicon-debug-pause"></i>';
      btnModelPlayAnim.setAttribute('data-tooltip', 'Pausar animación');
    } else {
      threeAnimAction.paused = true;
      btnModelPlayAnim.classList.remove('active');
      btnModelPlayAnim.innerHTML = '<i class="codicon codicon-play"></i>';
      btnModelPlayAnim.setAttribute('data-tooltip', 'Reproducir animación');
    }
  }

  // Limpiar modelo actual
  function clearCurrentModel() {
    if (currentModelGroup && threeScene) {
      threeScene.remove(currentModelGroup);
      currentModelGroup.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(m => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });
      currentModelGroup = null;
    }
    if (threeBBoxHelper) {
      if (threeScene) threeScene.remove(threeBBoxHelper);
      if (threeBBoxHelper.geometry) threeBBoxHelper.geometry.dispose();
      if (threeBBoxHelper.material) threeBBoxHelper.material.dispose();
      threeBBoxHelper = null;
    }
    if (threeMixer) {
      threeMixer.stopAllAction();
      threeMixer = null;
      threeAnimAction = null;
    }
    isPlayingAnimation = false;
    isWireframeActive = false;
    reset3DSectionAndMeasure();
    if (btnModelToggleWireframe) btnModelToggleWireframe.classList.remove('active');
    if (btnModelPlayAnim) {
      btnModelPlayAnim.innerHTML = '<i class="codicon codicon-play"></i>';
      btnModelPlayAnim.classList.remove('active');
    }
  }

  // ==========================================================
  // VISOR 3D FASE 2: PLANO DE CORTE, MEDICION MM Y CAPTURA PNG
  // ==========================================================
  let isSectionActive = false;
  let sectionAxis = 'y';
  let sectionFlipped = false;
  let threeSectionPlane = null;
  let isMeasureActive = false;
  let measurePoints = [];
  let measureGroup = null;

  function apply3DSectionPlane() {
    if (!currentModelGroup || !window.THREE) return;
    if (!isSectionActive) {
      currentModelGroup.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(m => { m.clippingPlanes = []; m.needsUpdate = true; });
        }
      });
      return;
    }

    const box = new THREE.Box3().setFromObject(currentModelGroup);
    const pct = modelSectionSlider ? (parseInt(modelSectionSlider.value, 10) / 100) : 0.5;
    if (modelSectionValue) modelSectionValue.textContent = `${Math.round(pct * 100)}%`;

    const sign = sectionFlipped ? 1 : -1;
    let normal = new THREE.Vector3(0, sign, 0);
    let coord = box.min.y + (box.max.y - box.min.y) * pct;
    if (sectionAxis === 'x') {
      normal = new THREE.Vector3(sign, 0, 0);
      coord = box.min.x + (box.max.x - box.min.x) * pct;
    } else if (sectionAxis === 'z') {
      normal = new THREE.Vector3(0, 0, sign);
      coord = box.min.z + (box.max.z - box.min.z) * pct;
    }

    const constant = sectionFlipped ? -coord : coord;
    threeSectionPlane = new THREE.Plane(normal, constant);

    currentModelGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(m => {
          m.clippingPlanes = [threeSectionPlane];
          m.clipShadows = true;
          m.needsUpdate = true;
        });
      }
    });
  }

  function clear3DMeasureOverlay() {
    measurePoints = [];
    if (measureGroup && threeScene) {
      threeScene.remove(measureGroup);
      measureGroup.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      measureGroup = null;
    }
    if (modelMeasureBadge) {
      modelMeasureBadge.textContent = isMeasureActive ? 'Clic en 2 puntos...' : 'Distancia: -- mm';
      modelMeasureBadge.style.display = isMeasureActive ? 'inline-block' : 'none';
    }
  }

  function reset3DSectionAndMeasure() {
    isSectionActive = false;
    isMeasureActive = false;
    if (btnModelSection) btnModelSection.classList.remove('active');
    if (btnModelMeasure) btnModelMeasure.classList.remove('active');
    if (modelSectionBar) modelSectionBar.style.display = 'none';
    clear3DMeasureOverlay();
  }

  function handle3DMeasureClick(event) {
    if (!isMeasureActive || !currentModelGroup || !threeRenderer || !threeCamera || !window.THREE) return;
    const rect = threeRenderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, threeCamera);
    const hits = raycaster.intersectObject(currentModelGroup, true);
    if (!hits || hits.length === 0) return;

    const pt = hits[0].point.clone();
    if (measurePoints.length >= 2) {
      clear3DMeasureOverlay();
    }

    if (!measureGroup) {
      measureGroup = new THREE.Group();
      threeScene.add(measureGroup);
    }

    const box = new THREE.Box3().setFromObject(currentModelGroup);
    const diag = box.getSize(new THREE.Vector3()).length() || 50;
    const markerRadius = Math.max(0.4, diag * 0.012);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(markerRadius, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0x00f2fe, depthTest: false })
    );
    sphere.renderOrder = 999;
    sphere.position.copy(pt);
    measureGroup.add(sphere);
    measurePoints.push(pt);

    if (measurePoints.length === 1) {
      if (modelMeasureBadge) modelMeasureBadge.textContent = 'Punto 1 fijado • Clic en punto 2';
    } else if (measurePoints.length === 2) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints(measurePoints);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x00f2fe, depthTest: false });
      const line = new THREE.Line(lineGeo, lineMat);
      line.renderOrder = 999;
      measureGroup.add(line);

      const dist = measurePoints[0].distanceTo(measurePoints[1]);
      if (modelMeasureBadge) {
        modelMeasureBadge.textContent = `Distancia: ${dist.toFixed(2)} mm`;
      }
      showToast(`Medición: ${dist.toFixed(2)} mm`);
    }
  }

  if (modelCanvasContainer) {
    let pointerDownPos = null;
    modelCanvasContainer.addEventListener('pointerdown', (e) => {
      if (isMeasureActive) pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    modelCanvasContainer.addEventListener('pointerup', (e) => {
      if (!isMeasureActive || !pointerDownPos) return;
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dx < 5 && dy < 5) {
        handle3DMeasureClick(e);
      }
    });
  }

  if (btnModelSection) {
    btnModelSection.addEventListener('click', () => {
      if (!currentModelGroup) return;
      isSectionActive = !isSectionActive;
      btnModelSection.classList.toggle('active', isSectionActive);
      if (modelSectionBar) modelSectionBar.style.display = isSectionActive ? 'flex' : 'none';
      apply3DSectionPlane();
    });
  }

  if (modelSectionAxis) {
    modelSectionAxis.addEventListener('change', () => {
      sectionAxis = modelSectionAxis.value || 'y';
      apply3DSectionPlane();
    });
  }

  if (modelSectionSlider) {
    modelSectionSlider.addEventListener('input', () => {
      apply3DSectionPlane();
    });
  }

  if (btnModelSectionFlip) {
    btnModelSectionFlip.addEventListener('click', () => {
      sectionFlipped = !sectionFlipped;
      apply3DSectionPlane();
    });
  }

  if (btnModelMeasure) {
    btnModelMeasure.addEventListener('click', () => {
      if (!currentModelGroup) return;
      isMeasureActive = !isMeasureActive;
      btnModelMeasure.classList.toggle('active', isMeasureActive);
      clear3DMeasureOverlay();
      if (isMeasureActive) {
        showToast('Modo medición activo: haz clic en 2 puntos del modelo');
      }
    });
  }

  if (btnModelScreenshot) {
    btnModelScreenshot.addEventListener('click', () => {
      if (!threeRenderer || !threeScene || !threeCamera || !currentModelGroup) return;
      threeRenderer.render(threeScene, threeCamera);
      const dataUrl = threeRenderer.domElement.toDataURL('image/png');
      const baseName = currentFile ? currentFile.name.replace(/\.[^.]+$/, '') : 'modelo_3d';
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${baseName}_captura.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Captura PNG guardada: ${baseName}_captura.png`);
    });
  }

  // Limpieza total del visor 3D
  function cleanup3DScene() {
    clearCurrentModel();
    if (threeAnimFrameId) {
      cancelAnimationFrame(threeAnimFrameId);
      threeAnimFrameId = null;
    }
    if (modelResizeObserver) {
      modelResizeObserver.disconnect();
      modelResizeObserver = null;
    }
    if (threeGridHelper && threeScene) {
      threeScene.remove(threeGridHelper);
      if (threeGridHelper.geometry) threeGridHelper.geometry.dispose();
      threeGridHelper = null;
    }
    if (threeRenderer) {
      threeRenderer.dispose();
      if (threeRenderer.domElement && threeRenderer.domElement.parentNode) {
        threeRenderer.domElement.parentNode.removeChild(threeRenderer.domElement);
      }
      threeRenderer = null;
    }
    threeScene = null;
    threeCamera = null;
    threeControls = null;
  }

  // Event Listeners de la barra de herramientas 3D
  if (btnModelAutoRotate) {
    btnModelAutoRotate.addEventListener('click', () => {
      if (btnModelAutoRotate.disabled) return;
      isAutoRotateActive = !isAutoRotateActive;
      if (threeControls) {
        threeControls.autoRotate = isAutoRotateActive;
        threeControls.autoRotateSpeed = 2.0;
      }
      btnModelAutoRotate.classList.toggle('active', isAutoRotateActive);
    });
  }

  if (btnModelResetCamera) {
    btnModelResetCamera.addEventListener('click', () => {
      if (btnModelResetCamera.disabled) return;
      reset3DCamera();
    });
  }

  if (btnModelToggleGrid) {
    btnModelToggleGrid.addEventListener('click', () => {
      if (btnModelToggleGrid.disabled) return;
      isGridActive = !isGridActive;
      if (threeGridHelper) threeGridHelper.visible = isGridActive;
      btnModelToggleGrid.classList.toggle('active', isGridActive);
    });
  }

  if (btnModelToggleWireframe) {
    btnModelToggleWireframe.addEventListener('click', () => {
      if (btnModelToggleWireframe.disabled || !currentModelGroup) return;
      isWireframeActive = !isWireframeActive;
      btnModelToggleWireframe.classList.toggle('active', isWireframeActive);
      currentModelGroup.traverse((child) => {
        if (child.isMesh && child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => { m.wireframe = isWireframeActive; });
          } else {
            child.material.wireframe = isWireframeActive;
          }
        }
      });
    });
  }

  if (btnModelToggleBBox) {
    btnModelToggleBBox.addEventListener('click', () => {
      if (btnModelToggleBBox.disabled) return;
      isBBoxActive = !isBBoxActive;
      if (threeBBoxHelper) threeBBoxHelper.visible = isBBoxActive;
      btnModelToggleBBox.classList.toggle('active', isBBoxActive);
    });
  }

  if (modelColorPicker) {
    modelColorPicker.addEventListener('input', (e) => {
      currentModelColor = e.target.value;
      if (!currentModelGroup) return;
      const newColor = new THREE.Color(currentModelColor);
      currentModelGroup.traverse((child) => {
        if (child.isMesh && child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => { if (m.color) m.color.copy(newColor); });
          } else {
            if (child.material.color) child.material.color.copy(newColor);
          }
        }
      });
    });
  }

  if (btnModelPlayAnim) {
    btnModelPlayAnim.addEventListener('click', () => {
      if (btnModelPlayAnim.disabled) return;
      toggleModelAnimation();
    });
  }

  // Helper reutilizable para abrir cualquier archivo por ruta (URL ?file= o evento remoto MCP)
  function openFileByPath(rawPath, fromRemote = false) {
    if (!rawPath) return;
    const cleanPath = String(rawPath).replace(/^file:\/\/\/?/i, '');
    const normalized = cleanPath.replace(/\//g, '\\').toLowerCase();
    const match = allFiles.find(f =>
      (f.fullPath && f.fullPath.toLowerCase() === normalized) ||
      (f.relPath && f.relPath.toLowerCase() === cleanPath.toLowerCase())
    );
    if (match) {
      requestLoadFile(match);
      if (fromRemote) showToast(`📂 Abierto desde el chat: ${match.name}`);
      return;
    }
    const name = cleanPath.split(/[\\/]/).pop() || cleanPath;
    const dotIdx = name.lastIndexOf('.');
    const ext = dotIdx >= 0 ? name.slice(dotIdx).toLowerCase() : '';
    requestLoadFile({
      type: 'file',
      name: name,
      relPath: name,
      fullPath: cleanPath,
      ext: ext
    });
    if (fromRemote) showToast(`📂 Abierto desde el chat: ${name}`);
  }

  // Receptor de apertura remota (MCP open_omnisidecar -> /api/open-file-event)
  let lastHandledOpenEventTs = 0;
  try {
    lastHandledOpenEventTs = parseInt(sessionStorage.getItem('omni_last_open_ts') || '0', 10) || 0;
  } catch (_) {}
  let isCheckingOpenEvent = false;

  async function checkRemoteOpenFileEvent() {
    if (isCheckingOpenEvent || document.visibilityState === 'hidden') return;
    isCheckingOpenEvent = true;
    try {
      const res = await fetch('/api/open-file-event', { cache: 'no-store' });
      if (res.ok) {
        const evt = await res.json();
        if (evt && evt.path && !evt.consumed && typeof evt.timestamp === 'number' && evt.timestamp > lastHandledOpenEventTs) {
          lastHandledOpenEventTs = evt.timestamp;
          try { sessionStorage.setItem('omni_last_open_ts', String(evt.timestamp)); } catch (_) {}
          openFileByPath(evt.path, true);
          fetch('/api/open-file-ack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ timestamp: evt.timestamp })
          }).catch(() => {});
        }
      }
    } catch (_) {} finally {
      isCheckingOpenEvent = false;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkRemoteOpenFileEvent();
    }
  });

  // Inicialización limpia
  initCodeMirror();
  loadFiles().then(() => {
    if (initialFileParam) {
      openFileByPath(initialFileParam, false);
    }
    checkRemoteOpenFileEvent();
    setInterval(checkRemoteOpenFileEvent, 900);
  });
});
