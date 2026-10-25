// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.0.0
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM
  const fileSelect = document.getElementById('fileSelect');
  const btnRefreshFiles = document.getElementById('btnRefreshFiles');
  const btnToggleView = document.getElementById('btnToggleView');
  const toggleIcon = document.getElementById('toggleIcon');
  const toggleText = document.getElementById('toggleText');
  const btnSave = document.getElementById('btnSave');
  const unsavedDot = document.getElementById('unsavedDot');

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
  const pdfFrame = document.getElementById('pdfFrame');

  const filePathLabel = document.getElementById('filePathLabel');
  const saveStatusIndicator = document.getElementById('saveStatusIndicator');
  const editorStatsLabel = document.getElementById('editorStatsLabel');
  const themeIndicator = document.getElementById('themeIndicator');

  // Estado local
  let currentFile = null;
  let originalContent = '';
  let isDirty = false;
  let allFiles = [];
  let currentViewMode = 'code'; // 'code' | 'preview' | 'pdf'
  let lastTextFile = null;

  // Mapa de extensiones a clases de Prism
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
    const text = codeEditor.value || '';
    const lines = text.split('\n').length;
    const chars = text.length;
    editorStatsLabel.textContent = `Líneas: ${lines} | Caracteres: ${chars}`;
  }

  // Sincronizar scroll entre textarea, capa de sintaxis y gutter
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
        return;
      }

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

      // Si no hay archivo abierto, abrir el primero disponible
      if (!currentFile && allFiles.length > 0) {
        loadFile(allFiles[0]);
      } else if (currentFile) {
        // Mantener selección actual
        fileSelect.value = currentFile.fullPath;
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al cargar lista de archivos:', err);
      fileSelect.innerHTML = '<option value="" disabled selected>Error al cargar archivos</option>';
    }
  }

  // Cargar un archivo específico
  async function loadFile(fileItem) {
    if (isDirty) {
      const confirmDiscard = confirm('Hay modificaciones sin guardar en el archivo actual. ¿Deseas descartar los cambios?');
      if (!confirmDiscard) {
        fileSelect.value = currentFile ? currentFile.fullPath : '';
        return;
      }
    }

    currentFile = fileItem;
    fileSelect.value = fileItem.fullPath;
    filePathLabel.textContent = fileItem.relPath;
    setDirty(false);

    const ext = (fileItem.ext || '').toLowerCase();

    // Archivo PDF
    if (ext === '.pdf') {
      btnSave.style.display = 'none';
      setMode('pdf');
      const pdfUrl = `/api/file?path=${encodeURIComponent(fileItem.fullPath)}&raw=1`;
      pdfFrame.src = pdfUrl;
      editorStatsLabel.textContent = 'Documento PDF (Solo lectura)';
      return;
    }

    // Archivo de texto/código
    lastTextFile = fileItem;
    btnSave.style.display = 'flex';

    try {
      const res = await fetch(`/api/file?path=${encodeURIComponent(fileItem.fullPath)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      originalContent = data.content;
      codeEditor.value = data.content;
      updateHighlight();

      // Si el archivo es HTML y estamos en modo vista previa, recargar vista previa
      if (currentViewMode === 'preview') {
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
  // CAMBIO DINÁMICO DE MODO (CÓDIGO <-> VISTA WEB / PDF)
  // ==========================================================
  function setMode(mode) {
    currentViewMode = mode;

    viewCode.classList.remove('active');
    viewPreview.classList.remove('active');
    viewPdf.classList.remove('active');
    btnToggleView.classList.remove('active-preview');

    if (mode === 'code') {
      viewCode.classList.add('active');
      toggleIcon.textContent = '🌐';
      toggleText.textContent = 'Vista web';
      btnToggleView.title = 'Cambiar a vista en navegador';
      btnToggleView.style.display = (currentFile && currentFile.ext === '.html') ? 'flex' : (currentFile && currentFile.ext === '.pdf' ? 'none' : 'flex');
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
      toggleIcon.textContent = '💻';
      toggleText.textContent = 'Ver código';
      btnToggleView.title = 'Volver al código';
      btnToggleView.style.display = 'flex';
    }
  }

  function toggleView() {
    if (currentViewMode === 'code') {
      if (currentFile && currentFile.ext === '.pdf') {
        setMode('pdf');
      } else {
        setMode('preview');
      }
    } else {
      // Regresar a código
      if (currentFile && currentFile.ext === '.pdf' && lastTextFile) {
        loadFile(lastTextFile);
      } else {
        setMode('code');
      }
    }
  }

  btnToggleView.addEventListener('click', toggleView);

  // Renderizar vista previa en vivo
  function renderLivePreview() {
    if (!currentFile) return;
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

      // Feedback visual en el botón de guardar
      btnSave.style.transform = 'scale(0.9)';
      setTimeout(() => { btnSave.style.transform = ''; }, 150);

      // Si está activa la vista previa, se actualizará automáticamente por Hot Reload
    } catch (err) {
      console.error('[Workspace Studio] Error al guardar archivo:', err);
      saveStatusIndicator.textContent = '✗ Error al guardar';
      saveStatusIndicator.className = 'status-dirty';
      alert('No se pudo guardar el archivo: ' + err.message);
    }
  }

  btnSave.addEventListener('click', saveCurrentFile);

  // ==========================================================
  // DETECCIÓN DE CAMBIOS Y ATAJOS ESTILO VS CODE
  // ==========================================================
  codeEditor.addEventListener('input', () => {
    updateHighlight();
    const hasChanged = codeEditor.value !== originalContent;
    setDirty(hasChanged);
  });

  codeEditor.addEventListener('keydown', (e) => {
    // Ctrl + S (o Cmd + S en Mac): Guardar
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
      return;
    }

    // Tab y Shift + Tab (Indentación inteligente como en VS Code)
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      const value = codeEditor.value;
      const indentSize = (currentFile && currentFile.ext === '.py') ? 4 : 2;
      const indentStr = ' '.repeat(indentSize);

      if (!e.shiftKey) {
        // Insertar indentación
        if (start === end) {
          codeEditor.value = value.substring(0, start) + indentStr + value.substring(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = start + indentSize;
        } else {
          // Bloque de múltiples líneas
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
        // Shift + Tab: Des-indentar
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

    // Enter inteligente (conservar la indentación de la línea previa)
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

  // Atajo global Ctrl + S
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      saveCurrentFile();
    }
  });

  // Eventos de selección y actualización
  fileSelect.addEventListener('change', () => {
    const selectedPath = fileSelect.value;
    const item = allFiles.find(f => f.fullPath === selectedPath);
    if (item) {
      loadFile(item);
    }
  });

  btnRefreshFiles.addEventListener('click', loadFiles);

  // Inicialización
  loadFiles();
});
