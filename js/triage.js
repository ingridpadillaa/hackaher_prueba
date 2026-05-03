const TriageEngine = {
  evaluate(triageData, expediente) {
    const alarmas = triageData.signosAlarma || [];
    const adicionales = triageData.signosAdicionales || [];
    const intensidad = Number(triageData.intensidad || 0);
    const embarazo = expediente?.embarazada === "Si";
    const cronicas = (expediente?.cronicas || []).filter((item) => item !== "Ninguna");
    const fechaHora = new Date().toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    let nivel = "Azul";
    let color = "azul";
    let titulo = "Situacion estable";
    let recomendacion = "Por ahora tus sintomas parecen de baja prioridad. Puedes seguir en observacion y repetir el triage si cambian.";
    const motivos = [];

    const hasRealAlarm = alarmas.some((item) => item !== "Ninguno");
    if (hasRealAlarm) {
      nivel = "Naranja";
      color = "naranja";
      titulo = "Posible emergencia";
      recomendacion = "Detectamos senales que pueden requerir atencion inmediata. Te recomendamos acudir a urgencias o llamar al 911.";
      motivos.push("Se reporto al menos un signo de alarma.");
    }

    const shouldEscalateToYellow =
      intensidad >= 7 ||
      triageData.evolucion === "Empeorando" ||
      triageData.funcionalidad === "Con dificultad" ||
      triageData.funcionalidad === "No" ||
      adicionales.includes("Fiebre mayor a 39C") ||
      adicionales.includes("Vomito persistente") ||
      adicionales.includes("Diarrea con signos de deshidratacion") ||
      adicionales.includes("Trauma reciente") ||
      adicionales.includes("Dolor que no cede con reposo") ||
      ((embarazo || cronicas.length > 0) && intensidad >= 5);

    if (nivel !== "Naranja" && shouldEscalateToYellow) {
      nivel = "Amarillo";
      color = "amarillo";
      titulo = "Atencion prioritaria";
      recomendacion = "Tus sintomas requieren valoracion medica en las proximas horas.";

      if (intensidad >= 7) motivos.push("La intensidad del malestar fue alta.");
      if (triageData.evolucion === "Empeorando") motivos.push("Los sintomas van empeorando.");
      if (triageData.funcionalidad === "Con dificultad" || triageData.funcionalidad === "No") {
        motivos.push("Hay dificultad para caminar o hablar normalmente.");
      }
      if (adicionales.includes("Fiebre mayor a 39C")) motivos.push("Se reporto fiebre alta.");
      if (adicionales.includes("Vomito persistente")) motivos.push("Se reporto vomito persistente.");
      if (adicionales.includes("Diarrea con signos de deshidratacion")) motivos.push("Se reporto diarrea con signos de deshidratacion.");
      if (adicionales.includes("Trauma reciente")) motivos.push("Se reporto trauma reciente.");
      if (adicionales.includes("Dolor que no cede con reposo")) motivos.push("Se reporto dolor que no mejora con reposo.");
      if (embarazo && intensidad >= 5) motivos.push("El embarazo aumenta la prioridad de sintomas moderados o altos.");
      if (cronicas.length > 0 && intensidad >= 5) motivos.push("Las enfermedades cronicas aumentan la prioridad de sintomas moderados o altos.");
    }

    if (nivel === "Azul" && (intensidad >= 4 || triageData.evolucion === "Igual")) {
      nivel = "Verde";
      color = "verde";
      titulo = "Urgencia menor";
      recomendacion = "Tus sintomas parecen leves por ahora. Puedes monitorearlos y acudir a atencion primaria si no mejoran.";
      if (intensidad >= 4) motivos.push("La intensidad actual amerita seguimiento, aunque no hay datos de alarma.");
      if (triageData.evolucion === "Igual") motivos.push("Los sintomas siguen presentes sin cambios claros.");
    }

    if (motivos.length === 0) {
      motivos.push("No se detectaron datos de alarma y el reporte actual sugiere observacion en casa.");
    }

    if ((nivel === "Amarillo" || nivel === "Verde" || nivel === "Azul") && hasRealAlarm) {
      nivel = "Naranja";
      color = "naranja";
      titulo = "Posible emergencia";
      recomendacion = "Detectamos senales que pueden requerir atencion inmediata. Te recomendamos acudir a urgencias o llamar al 911.";
      motivos.unshift("Regla de seguridad aplicada: ante la duda se priorizo un nivel superior.");
    }

    return {
      nivel,
      color,
      titulo,
      recomendacion,
      motivo: motivos.join(" "),
      fechaHora
    };
  }
};
