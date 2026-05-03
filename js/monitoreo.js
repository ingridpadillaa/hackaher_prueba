(function initMonitoreo() {
  const botones = document.querySelectorAll(".mood-button");
  const mensaje = document.getElementById("monitorMensaje");
  const historial = document.getElementById("monitorHistorial");

  function renderHistorial() {
    const registros = StorageAPI.get("monitoreo") || [];
    historial.innerHTML = "";

    if (registros.length === 0) {
      historial.innerHTML = '<p class="hero-copy">Todavia no hay registros de monitoreo en este dispositivo.</p>';
      return;
    }

    registros
      .slice()
      .reverse()
      .forEach((item) => {
        const row = document.createElement("div");
        row.className = "history-item";
        row.innerHTML = `<strong>${item.estado}</strong><small>${item.fechaHora}</small>`;
        historial.appendChild(row);
      });
  }

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      const estado = boton.dataset.estado;
      const registro = {
        estado,
        fechaHora: new Date().toLocaleString("es-MX", {
          dateStyle: "medium",
          timeStyle: "short"
        })
      };

      const registros = StorageAPI.get("monitoreo") || [];
      registros.push(registro);
      StorageAPI.set("monitoreo", registros);

      mensaje.classList.remove("hidden", "alert");
      if (estado === "Peor") {
        mensaje.textContent = "Te recomendamos repetir el triage.";
      } else if (estado === "Mucho peor") {
        mensaje.textContent = "Te recomendamos buscar atencion medica inmediata o llamar al 911.";
        mensaje.classList.add("alert");
      } else if (estado === "Mejor") {
        mensaje.textContent = "Que bien. Puedes seguir monitoreando tu evolucion.";
      } else {
        mensaje.textContent = "Tu estado se guardo. Si cambias, puedes repetir el triage.";
      }

      renderHistorial();
    });
  });

  renderHistorial();
})();
