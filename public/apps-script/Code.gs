/**
 * Guardianes del Oasis Mágico (DCP Mendoza - DGE 2019)
 * Google Apps Script para guardar y consultar el progreso escolar en Google Sheets.
 *
 * INSTRUCCIONES DE DESPLIEGUE:
 * 1. Creá una nueva Planilla de Google (Google Sheets).
 * 2. Andá a Extensiones -> Apps Script.
 * 3. Borrá el código por defecto y pegá todo este archivo (Code.gs).
 * 4. Guardá el proyecto y ejecutá una vez la función `setupSheets` desde el editor para crear las pestañas y encabezados.
 * 5. Hacé clic en "Implementar" -> "Nueva implementación" -> Tipo: "Aplicación web".
 *    - Ejecutar como: "Yo"
 *    - Quién tiene acceso: "Cualquier persona" (para que las Chromebooks escolares puedan enviar datos sin login bloqueante).
 * 6. Copiá la URL de la Aplicación Web y pegala en el "Panel Docente" dentro del juego.
 */

var SHEET_PROGRESS = 'Progreso_Alumnos';
var SHEET_CAPACITIES = 'Resumen_Capacidades';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Guardianes del Oasis')
    .addItem('Inicializar hojas DCP Mendoza', 'setupSheets')
    .addToUi();
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var progressSheet = ss.getSheetByName(SHEET_PROGRESS);
  if (!progressSheet) {
    progressSheet = ss.insertSheet(SHEET_PROGRESS);
  }
  if (progressSheet.getLastRow() === 0) {
    progressSheet.appendRow([
      'Timestamp',
      'ID_Registro',
      'Alumno',
      'Escuela_Curso',
      'Ciclo',
      'Grado',
      'Isla',
      'Area_Curricular',
      'Capacidad_Fundamental',
      'Eje_Transversal',
      'Desafio_ID',
      'Desafio_Titulo',
      'Estado',
      'Intentos',
      'Ventanas_Aprender_Pistas',
      'Chispas_Ganadas',
      'Modo_Cooperativo_2P'
    ]);
    progressSheet.setFrozenRows(1);
    progressSheet.getRange(1, 1, 1, 17).setFontWeight('bold').setBackground('#065f46').setFontColor('#ffffff');
  }

  var capSheet = ss.getSheetByName(SHEET_CAPACITIES);
  if (!capSheet) {
    capSheet = ss.insertSheet(SHEET_CAPACITIES);
  }
  if (capSheet.getLastRow() === 0) {
    capSheet.appendRow([
      'Ultima_Actualizacion',
      'Alumno',
      'Grado',
      'Comunicacion',
      'Pensamiento_Critico',
      'Resolucion_Problemas',
      'Trabajo_Con_Otros',
      'Compromiso_Responsabilidad',
      'Aprender_A_Aprender',
      'Total_Chispas'
    ]);
    capSheet.setFrozenRows(1);
    capSheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0369a1').setFontColor('#ffffff');
  }
}

function doPost(e) {
  try {
    setupSheets();
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var progressSheet = ss.getSheetByName(SHEET_PROGRESS);
    var capSheet = ss.getSheetByName(SHEET_CAPACITIES);

    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);

    // Soporta un solo registro o un lote (array `events`)
    var events = Array.isArray(payload.events) ? payload.events : (payload.event ? [payload.event] : []);
    var existingIds = {};
    var lastRow = progressSheet.getLastRow();
    if (lastRow > 1) {
      var idValues = progressSheet.getRange(2, 2, lastRow - 1, 1).getValues();
      for (var i = 0; i < idValues.length; i++) {
        if (idValues[i][0]) {
          existingIds[String(idValues[i][0])] = true;
        }
      }
    }

    var inserted = 0;
    for (var j = 0; j < events.length; j++) {
      var ev = events[j];
      var recordId = String(ev.id || '');
      if (recordId && existingIds[recordId]) {
        continue; // Evita duplicados al re-sincronizar desde Chromebook
      }
      progressSheet.appendRow([
        ev.timestamp || new Date().toISOString(),
        recordId,
        ev.studentName || 'Estudiante',
        ev.schoolRoom || '',
        ev.cycle || 1,
        ev.grade || 1,
        ev.island || '',
        ev.area || '',
        ev.capacity || '',
        ev.axis || '',
        ev.challengeId || '',
        ev.challengeTitle || '',
        ev.completed ? 'Logrado' : 'En progreso',
        Number(ev.attempts || 1),
        Number(ev.hintsUsed || 0),
        Number(ev.sparksEarned || 0),
        ev.coopMode ? 'Si (2P)' : 'No (1P)'
      ]);
      if (recordId) existingIds[recordId] = true;
      inserted++;
    }

    // Actualizar resumen de capacidades si viene incluido
    if (payload.summary && payload.summary.studentName) {
      var s = payload.summary;
      var caps = s.capacities || {};
      var rows = capSheet.getDataRange().getValues();
      var targetRow = -1;
      for (var r = 1; r < rows.length; r++) {
        if (String(rows[r][1]) === String(s.studentName) && Number(rows[r][2]) === Number(s.grade)) {
          targetRow = r + 1;
          break;
        }
      }
      var rowData = [
        new Date().toISOString(),
        s.studentName,
        Number(s.grade || 1),
        Number(caps['Comunicación'] || 0),
        Number(caps['Pensamiento Crítico'] || 0),
        Number(caps['Resolución de Problemas'] || 0),
        Number(caps['Trabajo con otros'] || 0),
        Number(caps['Compromiso y Responsabilidad'] || 0),
        Number(caps['Aprender a Aprender'] || 0),
        Number(s.totalSparks || 0)
      ];
      if (targetRow > 0) {
        capSheet.getRange(targetRow, 1, 1, 10).setValues([rowData]);
      } else {
        capSheet.appendRow(rowData);
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, inserted: inserted, message: 'Sincronizado con Google Sheets' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    setupSheets();
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var progressSheet = ss.getSheetByName(SHEET_PROGRESS);
    var capSheet = ss.getSheetByName(SHEET_CAPACITIES);

    var pValues = progressSheet.getDataRange().getValues();
    var events = [];
    for (var i = 1; i < pValues.length; i++) {
      var r = pValues[i];
      if (!r[2]) continue;
      events.push({
        timestamp: r[0],
        id: r[1],
        studentName: r[2],
        schoolRoom: r[3],
        cycle: Number(r[4]),
        grade: Number(r[5]),
        island: r[6],
        area: r[7],
        capacity: r[8],
        axis: r[9],
        challengeId: r[10],
        challengeTitle: r[11],
        completed: r[12] === 'Logrado',
        attempts: Number(r[13]),
        hintsUsed: Number(r[14]),
        sparksEarned: Number(r[15]),
        coopMode: String(r[16]).indexOf('Si') !== -1
      });
    }

    var cValues = capSheet.getDataRange().getValues();
    var summaries = [];
    for (var k = 1; k < cValues.length; k++) {
      var c = cValues[k];
      if (!c[1]) continue;
      summaries.push({
        updatedAt: c[0],
        studentName: c[1],
        grade: Number(c[2]),
        capacities: {
          'Comunicación': Number(c[3]),
          'Pensamiento Crítico': Number(c[4]),
          'Resolución de Problemas': Number(c[5]),
          'Trabajo con otros': Number(c[6]),
          'Compromiso y Responsabilidad': Number(c[7]),
          'Aprender a Aprender': Number(c[8])
        },
        totalSparks: Number(c[9])
      });
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, events: events, summaries: summaries })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
