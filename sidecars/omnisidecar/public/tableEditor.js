/**
 * Table Editor para Markdown (inspirado en inkdrop-table-editor / markdown-table-editor)
 * Proporciona alineación automática de columnas |, formateo visual y navegación con Tab / Shift+Tab.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MarkdownTableEditor = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  // Calcula el ancho visual de una cadena (incluyendo caracteres de ancho completo / emojis básicos)
  function visualWidth(str) {
    let w = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      // Caracteres CJK y emojis comunes ocupan 2 columnas visuales
      if ((code >= 0x1100 && code <= 0x115f) ||
          (code >= 0x2e80 && code <= 0xa4cf) ||
          (code >= 0xac00 && code <= 0xd7a3) ||
          (code >= 0xf900 && code <= 0xfaff) ||
          (code >= 0xfe10 && code <= 0xfe19) ||
          (code >= 0xfe30 && code <= 0xfe6f) ||
          (code >= 0xff00 && code <= 0xff60) ||
          (code >= 0xffe0 && code <= 0xffe6) ||
          code >= 0x1f300) {
        w += 2;
      } else {
        w += 1;
      }
    }
    return w;
  }

  // Comprueba si una línea forma parte de una tabla Markdown
  function isTableLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return false;
    // Debe tener al menos una barra vertical
    return trimmed.includes('|');
  }

  // Comprueba si una línea es la fila delimitadora/alineadora (|:---|:---:|---:|)
  function isDelimiterRow(cells) {
    if (!cells || cells.length === 0) return false;
    return cells.every(c => /^:?-+:?$/.test(c.trim()));
  }

  // Extrae la alineación de una celda delimitadora
  function parseAlignment(cell) {
    const trimmed = cell.trim();
    const startColon = trimmed.startsWith(':');
    const endColon = trimmed.endsWith(':');
    if (startColon && endColon) return 'center';
    if (endColon) return 'right';
    return 'left';
  }

  // Divide una línea en celdas de tabla respetando barras escapadas \|
  function splitRow(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith('|')) trimmed = trimmed.substring(1);
    if (trimmed.endsWith('|')) trimmed = trimmed.substring(0, trimmed.length - 1);

    const cells = [];
    let current = '';
    let escaped = false;

    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === '\\' && !escaped) {
        escaped = true;
        current += ch;
      } else if (ch === '|' && !escaped) {
        cells.push(current.trim());
        current = '';
      } else {
        escaped = false;
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  // Encuentra los límites de la tabla que contiene el offset de cursor dado
  function findTableRange(doc, cursorOffset) {
    const text = typeof doc === 'string' ? doc : doc.toString();
    const lines = text.split('\n');

    let currentOffset = 0;
    let cursorLineIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      const lineLen = lines[i].length + 1; // +1 por \n
      if (cursorOffset >= currentOffset && cursorOffset <= currentOffset + lines[i].length) {
        cursorLineIndex = i;
        break;
      }
      currentOffset += lineLen;
    }

    if (!isTableLine(lines[cursorLineIndex])) {
      return null;
    }

    // Expandir hacia arriba
    let startLine = cursorLineIndex;
    while (startLine > 0 && isTableLine(lines[startLine - 1])) {
      startLine--;
    }

    // Expandir hacia abajo
    let endLine = cursorLineIndex;
    while (endLine < lines.length - 1 && isTableLine(lines[endLine + 1])) {
      endLine++;
    }

    // Necesitamos al menos 2 líneas para una tabla válida
    if (endLine - startLine < 1) {
      return null;
    }

    // Calcular offsets de inicio y fin en el texto original
    let fromOffset = 0;
    for (let i = 0; i < startLine; i++) {
      fromOffset += lines[i].length + 1;
    }

    let toOffset = fromOffset;
    for (let i = startLine; i <= endLine; i++) {
      toOffset += lines[i].length;
      if (i < endLine) toOffset += 1; // \n entre líneas
    }

    const tableLines = lines.slice(startLine, endLine + 1);
    return {
      startLine,
      endLine,
      cursorLineIndex,
      fromOffset,
      toOffset,
      tableLines
    };
  }

  // Formatea un conjunto de líneas de tabla con columnas perfectamente alineadas
  function formatTable(tableLines) {
    const rawRows = tableLines.map(line => splitRow(line));
    if (rawRows.length === 0) return tableLines.join('\n');

    // Hallar número máximo de columnas
    let maxCols = 0;
    rawRows.forEach(r => {
      if (r.length > maxCols) maxCols = r.length;
    });

    if (maxCols === 0) return tableLines.join('\n');

    // Normalizar filas para que todas tengan el mismo número de columnas
    const rows = rawRows.map(r => {
      const padded = [...r];
      while (padded.length < maxCols) {
        padded.push('');
      }
      return padded;
    });

    // Detectar fila delimitadora (generalmente índice 1)
    let delimiterIndex = -1;
    for (let i = 0; i < rows.length; i++) {
      if (isDelimiterRow(rows[i])) {
        delimiterIndex = i;
        break;
      }
    }

    // Si no tiene fila delimitadora, insertarla después de la fila 0
    if (delimiterIndex === -1 && rows.length >= 1) {
      const defaultDelim = Array(maxCols).fill('---');
      rows.splice(1, 0, defaultDelim);
      delimiterIndex = 1;
    }

    // Extraer alineaciones de la fila delimitadora
    const alignments = rows[delimiterIndex].map(c => parseAlignment(c));

    // Calcular ancho máximo visual de cada columna (mínimo 3)
    const colWidths = Array(maxCols).fill(3);
    rows.forEach((row, rIdx) => {
      if (rIdx === delimiterIndex) return; // La fila delimitadora no fija el ancho de contenido
      row.forEach((cell, cIdx) => {
        const w = visualWidth(cell);
        if (w > colWidths[cIdx]) {
          colWidths[cIdx] = w;
        }
      });
    });

    // Construir líneas formateadas
    const formattedLines = rows.map((row, rIdx) => {
      if (rIdx === delimiterIndex) {
        // Fila delimitadora
        const delimCells = row.map((_, cIdx) => {
          const width = colWidths[cIdx];
          const align = alignments[cIdx];
          if (align === 'center') {
            return ':' + '-'.repeat(Math.max(1, width - 2)) + ':';
          } else if (align === 'right') {
            return '-'.repeat(Math.max(2, width - 1)) + ':';
          } else {
            return ':' + '-'.repeat(Math.max(2, width - 1));
          }
        });
        return '| ' + delimCells.join(' | ') + ' |';
      }

      // Filas de datos y encabezado
      const formattedCells = row.map((cell, cIdx) => {
        const width = colWidths[cIdx];
        const align = alignments[cIdx];
        const cellVisualLen = visualWidth(cell);
        const paddingTotal = Math.max(0, width - cellVisualLen);

        if (align === 'right') {
          return ' '.repeat(paddingTotal) + cell;
        } else if (align === 'center') {
          const padLeft = Math.floor(paddingTotal / 2);
          const padRight = paddingTotal - padLeft;
          return ' '.repeat(padLeft) + cell + ' '.repeat(padRight);
        } else {
          // Izquierda
          return cell + ' '.repeat(paddingTotal);
        }
      });

      return '| ' + formattedCells.join(' | ') + ' |';
    });

    return formattedLines.join('\n');
  }

  // Formatea la tabla donde se encuentra el cursor en una vista de CodeMirror 6
  function formatCurrentTableInEditor(view) {
    if (!view) return false;
    const state = view.state;
    const cursor = state.selection.main.head;
    const docText = state.doc.toString();

    const range = findTableRange(docText, cursor);
    if (!range) return false;

    const formatted = formatTable(range.tableLines);
    if (formatted === range.tableLines.join('\n')) {
      return true; // Ya estaba formateada
    }

    view.dispatch({
      changes: {
        from: range.fromOffset,
        to: range.toOffset,
        insert: formatted
      }
    });

    return true;
  }

  // Navega a la siguiente o anterior celda (Tab / Shift+Tab)
  function navigateTableCell(view, direction = 'next') {
    if (!view) return false;
    const state = view.state;
    const cursor = state.selection.main.head;
    const docText = state.doc.toString();

    const range = findTableRange(docText, cursor);
    if (!range) return false;

    // Primero formateamos la tabla para tener posiciones exactas
    const formatted = formatTable(range.tableLines);
    view.dispatch({
      changes: {
        from: range.fromOffset,
        to: range.toOffset,
        insert: formatted
      }
    });

    // Re-evaluar el rango con la tabla ya formateada
    const updatedDocText = view.state.doc.toString();
    const updatedRange = findTableRange(updatedDocText, range.fromOffset);
    if (!updatedRange) return false;

    const formattedLines = updatedRange.tableLines;
    const relLineIdx = Math.max(0, Math.min(range.cursorLineIndex - range.startLine, formattedLines.length - 1));

    // Si es la fila de delimitadores, mover a la siguiente fila de datos
    let targetLineIdx = relLineIdx;
    if (targetLineIdx === 1) {
      targetLineIdx = (direction === 'next') ? 2 : 0;
    }

    // Localizar las celdas en la línea objetivo
    const lineStr = formattedLines[targetLineIdx] || '';
    const pipeIndices = [];
    for (let i = 0; i < lineStr.length; i++) {
      if (lineStr[i] === '|') pipeIndices.push(i);
    }

    if (pipeIndices.length < 2) return false;

    // Calcular en qué celda relativa estamos
    const lineStartOffset = updatedRange.fromOffset + formattedLines.slice(0, targetLineIdx).reduce((acc, l) => acc + l.length + 1, 0);
    const cursorInLine = Math.max(0, cursor - lineStartOffset);

    let currentCellIdx = 0;
    for (let c = 0; c < pipeIndices.length - 1; c++) {
      if (cursorInLine >= pipeIndices[c] && cursorInLine < pipeIndices[c + 1]) {
        currentCellIdx = c;
        break;
      }
    }

    if (direction === 'next') {
      if (currentCellIdx < pipeIndices.length - 2) {
        // Misma fila, siguiente celda
        const nextPipeStart = pipeIndices[currentCellIdx + 1];
        const nextPipeEnd = pipeIndices[currentCellIdx + 2];
        const selectFrom = lineStartOffset + nextPipeStart + 2;
        const selectTo = Math.max(selectFrom, lineStartOffset + nextPipeEnd - 1);
        view.dispatch({
          selection: { anchor: selectFrom, head: selectTo },
          scrollIntoView: true
        });
        return true;
      } else {
        // Última celda de la fila -> ir a la siguiente fila
        if (targetLineIdx < formattedLines.length - 1) {
          const nextRowIdx = targetLineIdx + 1 === 1 ? 2 : targetLineIdx + 1;
          const nextRowStartOffset = updatedRange.fromOffset + formattedLines.slice(0, nextRowIdx).reduce((acc, l) => acc + l.length + 1, 0);
          const nextRowStr = formattedLines[nextRowIdx];
          const nextRowPipes = [];
          for (let i = 0; i < nextRowStr.length; i++) if (nextRowStr[i] === '|') nextRowPipes.push(i);
          if (nextRowPipes.length >= 2) {
            view.dispatch({
              selection: { anchor: nextRowStartOffset + nextRowPipes[0] + 2, head: nextRowStartOffset + nextRowPipes[1] - 1 },
              scrollIntoView: true
            });
            return true;
          }
        } else {
          // Última celda de la última fila: ¡Insertar nueva fila vacía automáticamente!
          const colsCount = pipeIndices.length - 1;
          const emptyCells = Array(colsCount).fill(' '.repeat(4));
          const newRowStr = '\n| ' + emptyCells.join(' | ') + ' |';
          const insertPos = updatedRange.toOffset;

          view.dispatch({
            changes: { from: insertPos, to: insertPos, insert: newRowStr }
          });

          // Seleccionar primera celda de la nueva fila
          const newRowStart = insertPos + 1; // saltar \n
          view.dispatch({
            selection: { anchor: newRowStart + 2, head: newRowStart + 6 },
            scrollIntoView: true
          });
          return true;
        }
      }
    } else {
      // Anterior celda
      if (currentCellIdx > 0) {
        const prevPipeStart = pipeIndices[currentCellIdx - 1];
        const prevPipeEnd = pipeIndices[currentCellIdx];
        const selectFrom = lineStartOffset + prevPipeStart + 2;
        const selectTo = Math.max(selectFrom, lineStartOffset + prevPipeEnd - 1);
        view.dispatch({
          selection: { anchor: selectFrom, head: selectTo },
          scrollIntoView: true
        });
        return true;
      } else if (targetLineIdx > 0) {
        const prevRowIdx = targetLineIdx - 1 === 1 ? 0 : targetLineIdx - 1;
        const prevRowStartOffset = updatedRange.fromOffset + formattedLines.slice(0, prevRowIdx).reduce((acc, l) => acc + l.length + 1, 0);
        const prevRowStr = formattedLines[prevRowIdx];
        const prevRowPipes = [];
        for (let i = 0; i < prevRowStr.length; i++) if (prevRowStr[i] === '|') prevRowPipes.push(i);
        if (prevRowPipes.length >= 2) {
          const lastColStart = prevRowPipes[prevRowPipes.length - 2];
          const lastColEnd = prevRowPipes[prevRowPipes.length - 1];
          view.dispatch({
            selection: { anchor: prevRowStartOffset + lastColStart + 2, head: prevRowStartOffset + lastColEnd - 1 },
            scrollIntoView: true
          });
          return true;
        }
      }
    }

    return false;
  }

  // Inserta una nueva tabla 3x3 en la posición del cursor
  function insertSampleTable(view) {
    if (!view) return;
    const sample = [
      '| Encabezado 1 | Encabezado 2 | Encabezado 3 |',
      '| :--- | :---: | ---: |',
      '| Dato A1 | Dato B1 | 100 |',
      '| Dato A2 | Dato B2 | 200 |'
    ].join('\n');

    const state = view.state;
    const cursor = state.selection.main.head;
    const text = state.doc.toString();
    const needsPrefixNewline = cursor > 0 && text[cursor - 1] !== '\n';
    const insertText = (needsPrefixNewline ? '\n\n' : '\n') + sample + '\n\n';

    view.dispatch({
      changes: { from: cursor, to: cursor, insert: insertText },
      selection: { anchor: cursor + (needsPrefixNewline ? 2 : 1) + 2 }
    });
  }

  return {
    visualWidth,
    isTableLine,
    splitRow,
    findTableRange,
    formatTable,
    formatCurrentTableInEditor,
    navigateTableCell,
    insertSampleTable
  };
});
