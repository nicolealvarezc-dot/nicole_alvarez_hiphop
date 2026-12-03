
async function cargarEventos() {
    const esPaginaInterna = window.location.pathname.includes("/pages/");
    const rutaJSON = esPaginaInterna
        ? "../data/eventos.json"
        : "data/eventos.json";

    try {
        // Cargar eventos originales
        const respuesta = await fetch(rutaJSON);

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar eventos.json");
        }

        const eventosOriginales = await respuesta.json();

        // Cargar eventos publicados por usuarios
        const eventosGuardados = JSON.parse(
            localStorage.getItem("cypherEvents") || "[]"
        );

        // Unir ambas listas
        const eventos = [...eventosOriginales, ...eventosGuardados];

        const contenedorInicio = document.getElementById("events-container");
        const contenedorEventos = document.getElementById("all-events-container");

        const prefijoImagen = esPaginaInterna ? "../" : "";
        const rutaDetalle = esPaginaInterna
            ? "evento.html"
            : "pages/evento.html";

        // Mostrar eventos
        eventos.forEach(evento => {

            // Resolver la ruta de la imagen
            const imagen = evento.imagen.startsWith("data:")
                ? evento.imagen
                : prefijoImagen + evento.imagen;

            // TARJETAS DEL INICIO
            if (contenedorInicio) {
                const tarjeta = document.createElement("article");

                const coloresZona = {
                    "Centro": "zone-centro",
                    "Zona Sur": "zone-sur",
                    "El Alto": "zone-alto",
                    "Miraflores": "zone-miraflores",
                    "Otros sectores": "zone-otros"
                };

                tarjeta.classList.add(
                    "event-card",
                    coloresZona[evento.zona] || "zone-otros"
                );

                tarjeta.innerHTML = `
                    <div class="event-image">
                        <img src="${imagen}" alt="${evento.nombre}">
                    </div>

                    <div class="event-information">
                        <span class="event-category">${evento.categoria || evento.organizador}</span>
                        <h3>${evento.nombre}</h3>
                        <p>${evento.fecha}</p>
                        <p>${evento.ubicacion}</p>
                        <a href="${rutaDetalle}?id=${evento.id}">Ver evento</a>
                    </div>
                `;

                contenedorInicio.appendChild(tarjeta);
            }

            // TARJETAS DE TODOS LOS EVENTOS
            if (contenedorEventos) {
                const tarjeta = document.createElement("article");
                tarjeta.classList.add("event-list-card");

                tarjeta.innerHTML = `
                    <img src="${imagen}" alt="${evento.nombre}">

                    <div class="event-list-info">
                        <p>${evento.organizador}</p>
                        <h2>${evento.nombre}</h2>
                        <p>${evento.descripcion}</p>
                        <p>📅 ${evento.fecha}</p>
                        <p>📍 ${evento.ubicacion}</p>
                    </div>
                `;

                tarjeta.addEventListener("click", () => {
                    window.location.href = `${rutaDetalle}?id=${evento.id}`;
                });

                contenedorEventos.appendChild(tarjeta);
            }
        });

    } catch (error) {
        console.error("Error al cargar los eventos:", error);
    }
}

cargarEventos();
