// ==========================================================
// WORKSPACE STUDIO - CONTROLADOR FRONTEND v1.0.0
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // Elementos DOM
  const fileSelect = document.getElementById('fileSelect');
  const btnRefreshFiles = document.getElementById('btnRefreshFiles');
  const btnSave = document.getElementById('btnSave');
  
  const tabCode = document.getElementById('tabCode');
  const tabPreview = document.getElementById('tabPreview');
  const tabPdf = document.getElementById('tabPdf');
  
  const viewCode = document.getElementById('viewCode');
  const viewPreview = document.getElementById('viewPreview');
  const viewPdf = document.getElementById('viewPdf');
  
  const codeEditor = document.getElementById('codeEditor');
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

  // ==========================================================
  // GESTIÓN Y SINCRONIZACIÓN DE TEMA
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
        fileSelect.innerHTML = '<option value="" disabled selected>No se encontraron archivos HTML/CSS/PDF</option>';
        return;
      }

      // Agrupar archivos por tipo para orden amigable
      const htmlFiles = allFiles.filter(f => f.ext === '.html' || f.ext === '.htm');
      const cssFiles = allFiles.filter(f => f.ext === '.css');
      const pdfFiles = allFiles.filter(f => f.ext === '.pdf');
      const codeFiles = allFiles.filter(f => !['.html', '.htm', '.css', '.pdf'].includes(f.ext));

      function appendGroup(label, list) {
        if (list.length === 0) return;
        const optgroup = document.createElement('optgroup');
        optgroup.label = label;
        list.forEach(f => {
          const opt = document.createElement('option');
          opt.value = f.fullPath;
          opt.textContent = `${f.relPath}`;
          optgroup.appendChild(opt);
        });
        fileSelect.appendChild(optgroup);
      }

      appendGroup('🌐 Archivos Web (HTML)', htmlFiles);
      appendGroup('🎨 Hojas de Estilos (CSS)', cssFiles);
      appendGroup('📄 Documentos (PDF)', pdfFiles);
      appendGroup('💻 Archivos de Código / Script', codeFiles);

      // Si hay un archivo actualmente abierto, mantenerlo seleccionado
      if (currentFile) {
        const found = allFiles.find(f => f.fullPath === currentFile.fullPath);
        if (found) {
          fileSelect.value = found.fullPath;
          return;
        }
      }

      // Priorizar HTML o CSS, luego código general, luego PDF
      const defaultToOpen = htmlFiles[0] || cssFiles[0] || codeFiles[0] || pdfFiles[0];
      if (defaultToOpen) {
        fileSelect.value = defaultToOpen.fullPath;
        openFile(defaultToOpen);
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al listar archivos:', err);
      fileSelect.innerHTML = '<option value="" disabled selected>Error al cargar archivos</option>';
    }
  }

  // ==========================================================
  // ABRIR ARCHIVO SELECCIONADO
  // ==========================================================
  async function openFile(file) {
    if (isDirty && currentFile) {
      const confirmDiscard = confirm(`Tienes cambios sin guardar en "${currentFile.name}". ¿Deseas descartarlos y cambiar de archivo?`);
      if (!confirmDiscard) {
        fileSelect.value = currentFile.fullPath;
        return;
      }
    }

    currentFile = file;
    filePathLabel.textContent = file.relPath || file.name;
    const isPdf = file.ext === '.pdf';
    const isHtml = file.ext === '.html' || file.ext === '.htm';

    if (isPdf) {
      // Modo PDF
      tabPdf.style.display = 'inline-block';
      tabPreview.style.display = 'none';
      switchTab('pdf');
      
      pdfFrame.src = `/api/file?path=${encodeURIComponent(file.fullPath)}&raw=1`;
      btnSave.style.display = 'none';
      setCleanState();
      editorStatsLabel.textContent = `PDF: ${(file.size / 1024).toFixed(1)} KB`;
      return;
    }

    // Modo Código / HTML
    tabPdf.style.display = 'none';
    tabPreview.style.display = isHtml ? 'inline-block' : 'none';
    btnSave.style.display = 'flex';

    try {
      const res = await fetch(`/api/file?path=${encodeURIComponent(file.fullPath)}`);
      const data = await res.json();
      
      originalContent = data.content || '';
      codeEditor.value = originalContent;
      updateLineNumbers();
      updateStats();
      setCleanState();

      if (isHtml) {
        previewFrame.src = `/live-view?path=${encodeURIComponent(file.fullPath)}`;
        previewUrlLabel.textContent = `🌐 Vista en vivo: ${file.name}`;
      }

      // Si estábamos en pestaña PDF y ahora abrimos código, cambiar a código
      if (tabPdf.classList.contains('active')) {
        switchTab('code');
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al abrir archivo:', err);
      alert('Error al leer el archivo: ' + err.message);
    }
  }

  // ==========================================================
  // CONMUTACIÓN DE PESTAÑAS (CÓDIGO / NAVEGADOR / PDF)
  // ==========================================================
  function switchTab(tabName) {
    [tabCode, tabPreview, tabPdf].forEach(t => t.classList.remove('active'));
    [viewCode, viewPreview, viewPdf].forEach(v => v.classList.remove('active'));

    if (tabName === 'code') {
      tabCode.classList.add('active');
      viewCode.classList.add('active');
      codeEditor.focus();
    } else if (tabName === 'preview') {
      tabPreview.classList.add('active');
      viewPreview.classList.add('active');
    } else if (tabName === 'pdf') {
      tabPdf.classList.add('active');
      viewPdf.classList.add('active');
    }
  }

  tabCode.addEventListener('click', () => switchTab('code'));
  tabPreview.addEventListener('click', () => switchTab('preview'));
  tabPdf.addEventListener('click', () => switchTab('pdf'));

  btnReloadPreview.addEventListener('click', () => {
    if (previewFrame.src) {
      previewFrame.src = previewFrame.src;
    }
  });

  // ==========================================================
  // EDITOR DE CÓDIGO Y NÚMEROS DE LÍNEA
  // ==========================================================
  function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    let numbersStr = '';
    for (let i = 1; i <= lines; i++) {
      numbersStr += i + '\n';
    }
    lineNumbers.textContent = numbersStr;
  }

  function updateStats() {
    const text = codeEditor.value;
    const lines = text.split('\n').length;
    const chars = text.length;
    editorStatsLabel.textContent = `Líneas: ${lines} | Caracteres: ${chars}`;
  }

  codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    updateStats();
    if (codeEditor.value !== originalContent) {
      setDirtyState();
    } else {
      setCleanState();
    }
  });

  // Sincronizar scroll entre editor y números de línea
  codeEditor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
  });

  // Manejo de indentación con Tab
  codeEditor.addEventListener('keydown', (e) => {
    // Atajo Guardar (Ctrl + S)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveChanges();
      return;
    }

    // Atajo Alternar Código / Navegador (Ctrl + P)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (tabPreview.style.display !== 'none') {
        if (tabCode.classList.contains('active')) {
          switchTab('preview');
        } else {
          switchTab('code');
        }
      }
      return;
    }

    // Tabulación inteligente con 2 espacios
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      codeEditor.value = codeEditor.value.substring(0, start) + '  ' + codeEditor.value.substring(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
      updateLineNumbers();
      setDirtyState();
    }
  });

  // ==========================================================
  // ESTADOS DE GUARDADO Y PERSISTENCIA
  // ==========================================================
  function setCleanState() {
    isDirty = false;
    saveStatusIndicator.textContent = '✓ Sincronizado';
    saveStatusIndicator.className = 'status-clean';
  }

  function setDirtyState() {
    isDirty = true;
    saveStatusIndicator.textContent = '● Cambios sin guardar';
    saveStatusIndicator.className = 'status-dirty';
  }

  async function saveChanges() {
    if (!currentFile || currentFile.ext === '.pdf') return;

    const contentToSave = codeEditor.value;
    const saveBtnText = btnSave.querySelector('.btn-text');
    saveBtnText.textContent = 'Guardando...';

    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: currentFile.fullPath,
          content: contentToSave
        })
      });

      const data = await res.json();
      if (data.success) {
        originalContent = contentToSave;
        setCleanState();

        // Retroalimentación visual en botón
        btnSave.classList.add('saved');
        saveBtnText.textContent = '✓ Guardado';
        setTimeout(() => {
          btnSave.classList.remove('saved');
          saveBtnText.textContent = 'Guardar cambios';
        }, 1200);

        // Si el archivo editado es HTML o CSS, refrescar la vista previa
        if (currentFile.ext === '.html' || currentFile.ext === '.htm' || currentFile.ext === '.css') {
          if (previewFrame.src) {
            previewFrame.src = previewFrame.src;
          }
        }
      } else {
        throw new Error(data.error || 'Error desconocido al guardar');
      }
    } catch (err) {
      console.error('[Workspace Studio] Error al guardar:', err);
      alert('Error al guardar cambios: ' + err.message);
      saveBtnText.textContent = 'Guardar cambios';
    }
  }

  btnSave.addEventListener('click', saveChanges);

  fileSelect.addEventListener('change', () => {
    const selectedPath = fileSelect.value;
    const file = allFiles.find(f => f.fullPath === selectedPath);
    if (file) {
      openFile(file);
    }
  });

  btnRefreshFiles.addEventListener('click', () => {
    loadFiles();
  });

  // Inicialización
  loadFiles();
});
