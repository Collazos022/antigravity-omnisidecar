// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.2.1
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
  const btnDownload = document.getElementById('btnDownload');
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

  // Panel lateral de archivos (Workspace Explorer)
  const workspaceExplorerSidebar = document.getElementById('workspaceExplorerSidebar');
  const explorerTitle = document.getElementById('explorerTitle');
  const explorerFileList = document.getElementById('explorerFileList');

  // Vistas principales
  const viewEmpty = document.getElementById('viewEmpty');
  const viewCode = document.getElementById('viewCode');
  const viewPreview = document.getElementById('viewPreview');
  const viewMarkdownPreview = document.getElementById('viewMarkdownPreview');
  const markdownPreviewBody = document.getElementById('markdownPreviewBody');
  const btnReloadMdPreview = document.getElementById('btnReloadMdPreview');
  const viewPdf = document.getElementById('viewPdf');

  // Contenedor del Editor CodeMirror 6
  const cmEditorMount = document.getElementById('cmEditorMount');
  let cmView = null;
  
  // Vista previa HTML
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
  let workspaceTree = [];
  let currentWorkspacePath = '';
  const expandedFolders = new Set();
  let defaultFoldersInitialized = false;
  let currentViewMode = 'empty'; // 'empty' | 'code' | 'preview' | 'markdown' | 'pdf'
  let pendingFileToLoad = null;
  let currentWorkspaceName = 'mysterious-fermi';

  // Inicializar CodeMirror 6
  function initCodeMirror() {
    if (!window.CodeMirror6 || cmView) return;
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
        return '<span class="seti-icon" style="color: #d4d7d6;">\uE023</span>'; // _default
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
    rowEl.style.paddingLeft = `${6 + level * 14}px`;

    if (!isFolder && currentFile && currentFile.fullPath === node.fullPath) {
      rowEl.classList.add('active');
    }

    if (isFolder) {
      const isExpanded = expandedFolders.has(node.fullPath);
      const twistie = document.createElement('span');
      twistie.className = 'tree-twistie' + (isExpanded ? '' : ' collapsed');
      twistie.innerHTML = '<i class="codicon codicon-chevron-down"></i>';

      const folderIcon = document.createElement('span');
      folderIcon.className = 'tree-icon tree-icon-folder';
      folderIcon.innerHTML = `<i class="codicon ${isExpanded ? 'codicon-folder-opened' : 'codicon-folder'}"></i>`;

      const label = document.createElement('span');
      label.className = 'tree-label';
      label.textContent = node.name;
      label.title = node.fullPath;

      rowEl.appendChild(twistie);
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
      const twistieSpacer = document.createElement('span');
      twistieSpacer.className = 'tree-twistie empty';

      const fileIcon = document.createElement('span');
      fileIcon.className = 'tree-icon';
      fileIcon.innerHTML = getSetiIconHtml(node.name, node.ext);

      const label = document.createElement('span');
      label.className = 'tree-label';
      label.textContent = node.name;
      label.title = node.fullPath;

      rowEl.appendChild(twistieSpacer);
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

    const rootFullPath = currentWorkspacePath || 'root';
    const isRootExpanded = expandedFolders.has(rootFullPath);

    const rootNode = document.createElement('div');
    rootNode.className = 'tree-node';

    const rootRow = document.createElement('div');
    rootRow.className = 'tree-row tree-folder';
    rootRow.style.paddingLeft = '6px';

    const rootTwistie = document.createElement('span');
    rootTwistie.className = 'tree-twistie' + (isRootExpanded ? '' : ' collapsed');
    rootTwistie.innerHTML = '<i class="codicon codicon-chevron-down"></i>';

    const rootFolderIcon = document.createElement('span');
    rootFolderIcon.className = 'tree-icon tree-icon-folder';
    rootFolderIcon.innerHTML = `<i class="codicon ${isRootExpanded ? 'codicon-folder-opened' : 'codicon-folder'}"></i>`;

    const rootLabel = document.createElement('span');
    rootLabel.className = 'tree-label';
    rootLabel.textContent = currentWorkspaceName;
    rootLabel.title = currentWorkspacePath;

    rootRow.appendChild(rootTwistie);
    rootRow.appendChild(rootFolderIcon);
    rootRow.appendChild(rootLabel);

    const rootChildren = document.createElement('div');
    rootChildren.className = 'tree-children' + (isRootExpanded ? '' : ' collapsed');

    if (workspaceTree.length === 0) {
      rootChildren.innerHTML = '<div style="padding: 6px 18px; font-size: 11px; color: var(--text-muted);">Sin archivos</div>';
    } else {
      workspaceTree.forEach(node => {
        renderTreeNode(node, rootChildren, 1);
      });
    }

    rootRow.addEventListener('click', () => {
      if (expandedFolders.has(rootFullPath)) {
        expandedFolders.delete(rootFullPath);
      } else {
        expandedFolders.add(rootFullPath);
      }
      renderFileExplorer();
    });

    rootNode.appendChild(rootRow);
    rootNode.appendChild(rootChildren);
    explorerFileList.appendChild(rootNode);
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

  function updateStats() {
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
        currentWorkspaceName = data.rootName || 'mysterious-fermi';
        explorerTitle.textContent = 'Workspace ▾';
      }

      // Por defecto, expandir la raíz y las carpetas de primer y segundo nivel
      if (!defaultFoldersInitialized) {
        expandedFolders.add(currentWorkspacePath);
        workspaceTree.forEach(item => {
          if (item.type === 'folder') {
            expandedFolders.add(item.fullPath);
            if (Array.isArray(item.children)) {
              item.children.forEach(sub => {
                if (sub.type === 'folder') expandedFolders.add(sub.fullPath);
              });
            }
          }
        });
        defaultFoldersInitialized = true;
      }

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
    
    if (cmView && window.CodeMirror6) {
      window.CodeMirror6.setEditorDoc(cmView, '');
    }

    previewFrame.src = 'about:blank';
    markdownPreviewBody.innerHTML = '';
    pdfDoc = null;

    btnToggleView.style.display = 'none';
    btnSave.style.display = 'none';
    btnSearch.style.display = 'none';
    btnCopyContent.style.display = 'none';
    btnCopyPath.style.display = 'none';
    btnDownload.style.display = 'none';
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

  btnDownload.addEventListener('click', () => {
    if (!currentFile) return;
    const a = document.createElement('a');
    a.href = `/api/file?path=${encodeURIComponent(currentFile.fullPath)}&raw=1`;
    a.download = currentFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`✓ Descargando ${currentFile.name}...`);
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
    const isMarkdown = (ext === '.md' || ext === '.markdown');
    const isHtml = (ext === '.html' || ext === '.htm');

    // Mostrar acciones horizontales
    btnCopyContent.style.display = 'flex';
    btnCopyPath.style.display = 'flex';
    btnDownload.style.display = 'flex';
    btnShowInExplorer.style.display = 'flex';
    actionSubDivider.style.display = 'block';

    // Botón de formateo de tablas visible solo en Markdown
    btnFormatTable.style.display = isMarkdown ? 'flex' : 'none';

    // 1. Caso: Documento PDF
    if (ext === '.pdf') {
      btnSave.style.display = 'none';
      btnToggleView.style.display = 'none';
      btnSearch.style.display = 'none';
      closeSearch();
      setMode('pdf');
      loadPdfDocument(fileItem.fullPath);
      return;
    }

    // 2. Caso: Archivo de texto/código (HTML, CSS, JS, PY, JSON, MD, etc.)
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
  // CAMBIO DINÁMICO DE MODO (CÓDIGO <-> VISTA WEB / MARKDOWN / PDF / EMPTY)
  // ==========================================================
  function setMode(mode) {
    currentViewMode = mode;

    viewEmpty.classList.remove('active');
    viewCode.classList.remove('active');
    viewPreview.classList.remove('active');
    viewMarkdownPreview.classList.remove('active');
    viewPdf.classList.remove('active');
    btnToggleView.classList.remove('active-preview');

    const ext = currentFile ? (currentFile.ext || '').toLowerCase() : '';
    const isMarkdown = (ext === '.md' || ext === '.markdown');

    if (mode === 'empty') {
      viewEmpty.classList.add('active');
    } else if (mode === 'code') {
      viewCode.classList.add('active');
      btnToggleView.setAttribute('data-tooltip', isMarkdown ? 'Vista previa Markdown' : 'Vista previa en navegador');
      toggleIconSlot.innerHTML = isMarkdown ? '<i class="codicon codicon-eye"></i>' : '<i class="codicon codicon-browser"></i>';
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
    } else if (mode === 'pdf') {
      viewPdf.classList.add('active');
    }

    updateStats();
  }

  function toggleView() {
    if (!currentFile) return;
    const ext = (currentFile.ext || '').toLowerCase();
    const isMarkdown = (ext === '.md' || ext === '.markdown');

    if (currentViewMode === 'code') {
      setMode(isMarkdown ? 'markdown' : 'preview');
    } else {
      setMode('code');
    }
  }

  btnToggleView.addEventListener('click', toggleView);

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
      if (editorSearchBox && editorSearchBox.style.display !== 'none') {
        closeSearch();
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
  loadFiles();
});
