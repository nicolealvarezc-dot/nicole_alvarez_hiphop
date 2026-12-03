
document.addEventListener("DOMContentLoaded", async () => {

    // Comprobar Leaflet
    if (typeof L === "undefined") {
        console.error("Leaflet no está cargado.");
        return;
    }

    // Crear mapa de La Paz
    const mapa = L.map("map").setView(
        [-16.5000, -68.1500],
        12
    );

    // Mapa urbano oscuro CYPHER
    L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        {
            attribution: "Tiles &copy; Esri",
            maxZoom: 16
        }
    ).addTo(mapa);


    // Zonas y ubicaciones aproximadas
    
    const zonas = [
        {
            nombre: "Centro",
            coordenadas: [-16.4955, -68.1336],
            color: "#E6007E"
        },
        {
            nombre: "Zona Sur",
            coordenadas: [-16.5380, -68.0880],
            color: "#A6D608"
        },
        {
            nombre: "El Alto",
            coordenadas: [-16.5040, -68.1630],
            color: "#EACB45"
        },
        {
            nombre: "Miraflores",
            coordenadas: [-16.4980, -68.1190],
            color: "#F07824"
        },
        {
            nombre: "Otros sectores",
            coordenadas: [-16.4700, -68.1400],
            color: "#80523A"
        }
    ];


    // Evitar insertar HTML no confiable en las ventanas
    function escaparHTML(texto) {
        return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);
    }

    // Cargar eventos originales desde JSON
    let eventosJSON = [];

    try {
        const respuesta = await fetch("data/eventos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar eventos.json");
        }

        eventosJSON = await respuesta.json();

    } catch (error) {
        console.error("Error cargando eventos:", error);
    }

    // Cargar eventos creados por los usuarios
    const eventosGuardados = JSON.parse(
        localStorage.getItem("cypherEvents") || "[]"
    );

    // Combinar eventos originales y nuevos
    const todosLosEventos = [
        ...eventosJSON,
        ...eventosGuardados
    ];

        // Coordenadas aproximadas para cada zona
    const coordenadasZonas = {
        "Centro": [-16.4955, -68.1336],
        "Zona Sur": [-16.5380, -68.0880],
        "El Alto": [-16.5040, -68.1630],
        "Miraflores": [-16.4980, -68.1190],
        "Otros sectores": [-16.4700, -68.1400]
    };

    // Coordenadas individuales para los eventos
    const eventosConCoordenadas = todosLosEventos.map(evento => ({
        ...evento,
        coordenadas: evento.latitud && evento.longitud
            ? [Number(evento.latitud), Number(evento.longitud)]
            : coordenadasZonas[evento.zona] || coordenadasZonas["Otros sectores"]
    }));

    // Crear un marcador por zona
    const marcadores = {};
    // Guardar los marcadores individuales de cada evento
    const marcadoresPorZona = {};

    // Crear un marcador por cada evento
    eventosConCoordenadas.forEach(evento => {

        const zona = zonas.find(z =>
            z.nombre.toLowerCase() === (evento.zona || "").toLowerCase().trim()
        );

        const color = zona ? zona.color : "#72513A";

        // Contenido de la ventana del evento

        const contenido = `
        <div class="map-popup" style="--zone-color: ${color}">
    
            <div class="popup-heading">
                <span>${escaparHTML(evento.categoria || "EVENTO")}</span>
                <span class="popup-zone">${escaparHTML(evento.zona || "Otros sectores")}</span>
            </div>
    
            <div class="popup-content">
    
                <h3>${escaparHTML(evento.nombre)}</h3>
    
                <p class="popup-date">
                    ${escaparHTML(evento.fecha || "Fecha por confirmar")}
                </p>
    
                <p class="popup-time">
                    ${escaparHTML(evento.horario || "")}
                </p>
    
                <p class="popup-location">
                    ${escaparHTML(evento.ubicacion || evento.zona || "")}
                </p>
    
                <a class="popup-link"
                   href="pages/evento.html?id=${encodeURIComponent(evento.id)}">
                    VER EVENTO ↗
                </a>
    
            </div>
        </div>
    `;
    
        // Crear marcador individual
        const marcador = L.marker(evento.coordenadas, {
            icon: L.divIcon({
                className: "cypher-map-marker",
                html: `
                <div class="marker-dot"
                     style="--marker-color: ${color}">
                </div>
                `,
                iconSize: [38, 38],
                iconAnchor: [19, 19],
                popupAnchor: [0, -19]
            })
        });

        marcador.addTo(mapa);
        marcador.bindPopup(contenido);

        // Agrupar marcadores por zona
        const nombreZona = evento.zona || "Otros sectores";

        if (!marcadoresPorZona[nombreZona]) {
            marcadoresPorZona[nombreZona] = [];
        }

        marcadoresPorZona[nombreZona].push(marcador);
    });

    // Ajustar tamaño
    // Conectar botones con los eventos de cada zona
    document.querySelectorAll(".zone-button").forEach(boton => {

        boton.addEventListener("click", () => {

            const nombreZona = boton.dataset.zone;
            const eventosZona = marcadoresPorZona[nombreZona] || [];
            const zona = zonas.find(z => z.nombre === nombreZona);

            if (zona) {
                mapa.flyTo(zona.coordenadas, 14, {
                    duration: 1
                });
            }

            if (eventosZona.length > 0) {

                const grupo = L.featureGroup(eventosZona);

                mapa.fitBounds(grupo.getBounds(), {
                    padding: [50, 50],
                    maxZoom: 15
                });

                // Abrir el primer evento de la zona
                eventosZona[0].openPopup();
            }
        });
    });

    setTimeout(() => {
        mapa.invalidateSize();
    }, 200);

});
