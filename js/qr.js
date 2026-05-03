(function initQR() {
  const usuario = StorageAPI.get("usuario");
  const expediente = StorageAPI.get("expediente");
  const triageActual = StorageAPI.get("triageActual");
  const resultado = StorageAPI.get("resultadoTriage");
  const qrContainer = document.getElementById("qrcode");
  const resumenOutput = document.getElementById("qrResumen");
  const downloadPdfButton = document.getElementById("downloadPdfButton");

  if (!resultado || !triageActual) {
    window.location.href = "resultado.html";
    return;
  }

  const safeUsuario = usuario || {
    nombre: "Invitado",
    apellidos: "",
    fechaNacimiento: "",
    sexo: ""
  };
  const safeExpediente = expediente || null;
  const isGuestMode = !safeExpediente;

  const nombreCompleto = `${safeUsuario.nombre || "Invitado"} ${safeUsuario.apellidos || ""}`.trim();
  const cronicas = safeExpediente && Array.isArray(safeExpediente.cronicas) && safeExpediente.cronicas.length
    ? safeExpediente.cronicas.join(", ")
    : "Ninguna registrada";
  const alarmas = (triageActual.signosAlarma || []).filter((item) => item !== "Ninguno");
  const adicionales = (triageActual.signosAdicionales || []).filter((item) => item !== "Ninguno");
  const expedienteNote = "No hay expediente registrado previamente. Este resumen fue generado en modo invitado.";

  const qrText = [
    "TriageMX - Resumen medico",
    `Paciente: ${nombreCompleto || "Invitado"}`,
    `Fecha: ${resultado.fechaHora}`,
    `Nivel: ${resultado.nivel} - ${resultado.titulo}`,
    `Sintoma principal: ${triageActual.sintomaPrincipal}`,
    `Inicio: ${triageActual.inicio}`,
    `Intensidad: ${triageActual.intensidad}/10`,
    `Evolucion: ${triageActual.evolucion}`,
    `Puede caminar/hablar: ${triageActual.funcionalidad}`,
    `Signos de alarma: ${alarmas.length ? alarmas.join(", ") : "Ninguno"}`,
    `Signos adicionales: ${adicionales.length ? adicionales.join(", ") : "Ninguno"}`,
    ...(isGuestMode ? [expedienteNote] : [
      `Tipo de sangre: ${safeExpediente.tipoSangre || "No registrado"}`,
      `Embarazo: ${safeExpediente.embarazada === "Si" ? `Si, ${safeExpediente.semanasGestacion || "semanas no indicadas"}` : "No"}`,
      `Alergias: ${safeExpediente.alergias || "No registradas"}`,
      `Medicamentos: ${safeExpediente.medicamentos || "No registrados"}`,
      `Cronicas: ${cronicas}`
    ]),
    `Recomendacion: ${resultado.recomendacion}`
  ].join("\n");

  resumenOutput.innerHTML = `
    <section class="summary-block">
      <h3>Datos del paciente</h3>
      <div class="summary-row"><span>Paciente:</span><span>${nombreCompleto || "Invitado"}</span></div>
      <div class="summary-row"><span>Fecha de nacimiento:</span><span>${safeUsuario.fechaNacimiento || "No registrada"}</span></div>
      <div class="summary-row"><span>Sexo:</span><span>${safeUsuario.sexo || "No registrado"}</span></div>
      ${isGuestMode ? `<div class="summary-note">${expedienteNote}</div>` : `
      <div class="summary-row"><span>Tipo de sangre:</span><span>${safeExpediente.tipoSangre || "No registrado"}</span></div>
      <div class="summary-row"><span>Embarazo:</span><span>${safeExpediente.embarazada === "Si" ? `Si, ${safeExpediente.semanasGestacion || "semanas no indicadas"}` : "No"}</span></div>
      `}
    </section>
    <section class="summary-block">
      <h3>Resumen del triage</h3>
      <div class="summary-row"><span>Fecha:</span><span>${resultado.fechaHora}</span></div>
      <div class="summary-row"><span>Nivel:</span><span>${resultado.nivel} - ${resultado.titulo}</span></div>
      <div class="summary-row"><span>Sintoma principal:</span><span>${triageActual.sintomaPrincipal}</span></div>
      <div class="summary-row"><span>Inicio:</span><span>${triageActual.inicio}</span></div>
      <div class="summary-row"><span>Intensidad:</span><span>${triageActual.intensidad}/10</span></div>
      <div class="summary-row"><span>Evolucion:</span><span>${triageActual.evolucion}</span></div>
    </section>
    <section class="summary-block">
      <h3>Antecedentes y recomendacion</h3>
      ${isGuestMode ? `<div class="summary-note">${expedienteNote}</div>` : `
      <div class="summary-row"><span>Enfermedades cronicas:</span><span>${cronicas}</span></div>
      <div class="summary-row"><span>Alergias:</span><span>${safeExpediente.alergias || "No registradas"}</span></div>
      <div class="summary-row"><span>Medicamentos:</span><span>${safeExpediente.medicamentos || "No registrados"}</span></div>
      `}
      <div class="summary-row"><span>Recomendacion:</span><span>${resultado.recomendacion}</span></div>
    </section>
  `;

  new QRCode(qrContainer, {
    text: qrText,
    width: 220,
    height: 220,
    colorDark: "#123047",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M
  });

  downloadPdfButton.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    let y = 20;
    const lineGap = 8;
    const pageWidth = 170;

    function writeLine(label, value) {
      const labelWidth = pdf.getTextWidth(label);
      const wrapped = pdf.splitTextToSize(value, pageWidth - labelWidth - 4);
      pdf.setFont("helvetica", "bold");
      pdf.text(label, 20, y);
      pdf.setFont("helvetica", "normal");
      pdf.text(wrapped[0], 20 + labelWidth + 4, y);
      y += lineGap;
      for (let index = 1; index < wrapped.length; index += 1) {
        pdf.text(wrapped[index], 20 + labelWidth + 4, y);
        y += lineGap;
      }
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("TriageMX - Resumen medico", 20, y);
    y += 12;
    pdf.setFontSize(11);

    writeLine("Paciente:", nombreCompleto || "Invitado");
    writeLine("Fecha:", resultado.fechaHora);
    writeLine("Nivel:", `${resultado.nivel} - ${resultado.titulo}`);
    writeLine("Sintoma principal:", triageActual.sintomaPrincipal);
    writeLine("Inicio:", triageActual.inicio);
    writeLine("Intensidad:", `${triageActual.intensidad}/10`);
    writeLine("Evolucion:", triageActual.evolucion);
    writeLine("Puede caminar/hablar:", triageActual.funcionalidad);
    writeLine("Signos de alarma:", alarmas.length ? alarmas.join(", ") : "Ninguno");
    writeLine("Signos adicionales:", adicionales.length ? adicionales.join(", ") : "Ninguno");

    if (isGuestMode) {
      writeLine("Expediente:", expedienteNote);
    } else {
      writeLine("Tipo de sangre:", safeExpediente.tipoSangre || "No registrado");
      writeLine("Embarazo:", safeExpediente.embarazada === "Si" ? `Si, ${safeExpediente.semanasGestacion || "semanas no indicadas"}` : "No");
      writeLine("Alergias:", safeExpediente.alergias || "No registradas");
      writeLine("Medicamentos:", safeExpediente.medicamentos || "No registrados");
      writeLine("Cronicas:", cronicas);
    }

    writeLine("Recomendacion:", resultado.recomendacion);
    pdf.save("triagemx-resumen-medico.pdf");
  });
})();
