const CLAVE_EVENTOS = "cypherEvents";

document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.querySelector(".event-form");

    if (!formulario) return;

    formulario.addEventListener("submit", async (event) => {
        event.preventDefault();
        console.log("FORMULARIO ACTIVADO");

        const usuarioActual = JSON.parse(
            localStorage.getItem("cypherCurrentUser") || "null"
        );

        if (!usuarioActual) {
            alert("Debes iniciar sesión para publicar un evento.");
            window.location.href = "cuenta.html";
            return;
        }

        const archivoImagen = document.getElementById("event-image").files[0];

        const nombre = document.getElementById("event-name").value.trim();
        const categoria = document.getElementById("event-category").value;
        const descripcion = document.getElementById("event-description").value.trim();
        const fecha = document.getElementById("event-date").value;
        const horario = document.getElementById("event-time").value;
        const ubicacion = document.getElementById("event-location").value.trim();
        const zona = document.getElementById("event-zone").value;
        const latitud = document.getElementById("event-latitude").value;
        const longitud = document.getElementById("event-longitude").value;

        if (!latitud || !longitud) {
            alert("Selecciona la ubicación de tu evento en el mapa.");
            return;
        }

        const organizador = document.getElementById("event-organizer").value.trim();

        let imagen = "assets/images/evento1.jpg";

        if (archivoImagen) {
            imagen = await convertirImagen(archivoImagen);
        }

        const eventosGuardados = JSON.parse(
            localStorage.getItem(CLAVE_EVENTOS) || "[]"
        );

        const nuevoEvento = {
            id: Date.now(),
            idOrganizador: usuarioActual.id,
            latitud: Number(latitud),
            longitud: Number(longitud),
            nombre,
            categoria: categoria.toUpperCase(),
            subtitulo: descripcion,
            descripcion,
            organizador: organizador || usuarioActual.nombre,
            usuarioOrganizador: usuarioActual.usuario,
            fotoOrganizador: usuarioActual.foto || "assets/images/perfil2.PNG",
            fecha,
            horario,
            ubicacion,
            zona,
            imagen,
            galeria: []
        };

        eventosGuardados.push(nuevoEvento);

        localStorage.setItem(
            CLAVE_EVENTOS,
            JSON.stringify(eventosGuardados)
        );

        alert("¡Tu evento se publicó correctamente!");

        formulario.reset();
        window.location.href = "eventos.html";
    });
});

function convertirImagen(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();

        lector.onload = () => resolve(lector.result);
        lector.onerror = () => reject(new Error("No se pudo cargar la imagen"));

        lector.readAsDataURL(archivo);
    });
}


// MAPA PARA SELECCIONAR LA UBICACIÓN DEL EVENTO
document.addEventListener("DOMContentLoaded", () => {

    if (typeof L === "undefined") {
        console.error("Leaflet no está cargado.");
        return;
    }

    const contenedor = document.getElementById("event-location-map");

    if (!contenedor) return;

    const campoLatitud = document.getElementById("event-latitude");
    const campoLongitud = document.getElementById("event-longitude");
    const textoCoordenadas = document.getElementById("selected-coordinates");

    const mapaEvento = L.map("event-location-map").setView(
        [-16.5000, -68.1500],
        12
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapaEvento);

    // Marcador que se colocará al seleccionar una ubicación
    let marcadorUbicacion = null;

    // Seleccionar ubicación haciendo clic en el mapa
    mapaEvento.on("click", (event) => {

        const latitud = event.latlng.lat;
        const longitud = event.latlng.lng;

        // Colocar o mover el marcador
        if (marcadorUbicacion) {
            marcadorUbicacion.setLatLng(event.latlng);
        } else {
            marcadorUbicacion = L.marker(event.latlng).addTo(mapaEvento);
        }

        // Guardar coordenadas en los campos ocultos
        campoLatitud.value = latitud;
        campoLongitud.value = longitud;

        // Mostrar coordenadas seleccionadas
        textoCoordenadas.textContent =
            `Ubicación seleccionada: ${latitud.toFixed(5)}, ${longitud.toFixed(5)}`;

        marcadorUbicacion.bindPopup("Ubicación de tu evento").openPopup();
    });

    setTimeout(() => {
        mapaEvento.invalidateSize();
    }, 300);

});
