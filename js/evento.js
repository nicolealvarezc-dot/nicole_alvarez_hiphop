
async function cargarDetalleEvento() {
    const parametros = new URLSearchParams(window.location.search);
    const idEvento = parametros.get("id");

    try {
        // Cargar eventos originales
        const respuesta = await fetch("../data/eventos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo de eventos");
        }

        const eventosOriginales = await respuesta.json();

        // Cargar eventos publicados por usuarios
        const eventosGuardados = JSON.parse(
            localStorage.getItem("cypherEvents") || "[]"
        );

        // Unir ambas listas
        const eventos = [...eventosOriginales, ...eventosGuardados];

        // Buscar el evento por su ID
        const evento = eventos.find(
            item => String(item.id) === String(idEvento)
        );

        if (!evento) {
            document.querySelector("main").innerHTML =
                "<h2>Evento no encontrado</h2>";
            return;
        }

        // Función para resolver las rutas de imágenes
        function obtenerRutaImagen(ruta) {
            if (!ruta) return "../assets/images/perfil2.PNG";

            if (ruta.startsWith("data:") || ruta.startsWith("http")) {
                return ruta;
            }

            return "../" + ruta;
        }

        // Imagen principal
        document.getElementById("event-main-image").src =
            obtenerRutaImagen(evento.imagen);

        document.getElementById("event-main-image").alt = evento.nombre;

        // Información general
        document.getElementById("event-category").textContent =
            evento.categoria || "EVENTO";

        document.getElementById("event-name").textContent =
            evento.nombre;

        document.getElementById("event-subtitle").textContent =
            evento.subtitulo || "";

        // Datos del evento
        document.getElementById("event-date").textContent =
            evento.fecha || "";

        document.getElementById("event-schedule").textContent =
            evento.horario || "";

        document.getElementById("event-location").textContent =
            evento.ubicacion || "";

        document.getElementById("event-zone").textContent =
            evento.zona || "";

        // Descripción
        document.getElementById("event-description").textContent =
            evento.descripcion || "";

        // Organizador
        document.getElementById("organizer-photo").src =
            obtenerRutaImagen(evento.fotoOrganizador);

        document.getElementById("organizer-photo").alt =
            evento.organizador || "Organizador";

        document.getElementById("organizer-name").textContent =
            evento.organizador || "Organizador";

        document.getElementById("organizer-username").textContent =
            evento.usuarioOrganizador || "";

        // Galería
        const galeria = document.getElementById("event-gallery-container");

        galeria.innerHTML = "";

        (evento.galeria || []).forEach(imagen => {
            const articulo = document.createElement("article");
            articulo.classList.add("event-gallery-item");

            const img = document.createElement("img");
            img.src = obtenerRutaImagen(imagen);
            img.alt = "Memoria del evento " + evento.nombre;

            articulo.appendChild(img);
            galeria.appendChild(articulo);
        });

        // Actualizar título de la pestaña
        document.title = evento.nombre + " | CYPHER";

        // MAPA INDIVIDUAL DEL EVENTO
        const contenedorMapa = document.getElementById("event-map");

        if (
            typeof L !== "undefined" &&
            evento.latitud &&
            evento.longitud
        ) {
            const latitud = Number(evento.latitud);
            const longitud = Number(evento.longitud);

            const mapaEvento = L.map("event-map").setView(
                [latitud, longitud],
                16
            );

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(mapaEvento);

            L.marker([latitud, longitud])
                .addTo(mapaEvento)
                .bindPopup(`<strong>${evento.nombre}</strong>`)
                .openPopup();

            setTimeout(() => {
                mapaEvento.invalidateSize();
            }, 200);

        } else if (contenedorMapa) {
            contenedorMapa.innerHTML =
                "<p>La ubicación de este evento no está disponible.</p>";
        }

    } catch (error) {
        console.error("Error al cargar el evento:", error);
    }
}

cargarDetalleEvento();
