
document.addEventListener("DOMContentLoaded", () => {

    // Recuperar publicaciones guardadas
    const publicaciones = JSON.parse(
        localStorage.getItem("cypherPosts") || "[]"
    );

    // Obtener ID de la URL
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    // Buscar la publicación seleccionada
    const publicacion = publicaciones.find(
        item => String(item.id) === String(id)
    );

    // Comprobar que exista
    if (!publicacion) {
        alert("No se encontró esta publicación.");
        window.location.href = "galeria.html";
        return;
    }

    // Resolver rutas de imágenes
    function obtenerRutaImagen(ruta) {

        if (!ruta) {
            return "../assets/images/perfil2.PNG";
        }

        if (
            ruta.startsWith("data:") ||
            ruta.startsWith("http")
        ) {
            return ruta;
        }

        if (ruta.startsWith("assets/")) {
            return "../" + ruta;
        }

        return "../assets/images/" + ruta;
    }

    // Mostrar fotografía principal
    const imagenPrincipal = document.getElementById(
        "publication-main-image"
    );

    imagenPrincipal.src = obtenerRutaImagen(publicacion.imagen);
    imagenPrincipal.alt = publicacion.descripcion || "Publicación CYPHER";

    // Mostrar fotografía del autor
    const fotoAutor = document.getElementById(
        "publication-author-photo"
    );

    fotoAutor.src = obtenerRutaImagen(publicacion.fotoAutor);

    // Mostrar información del autor
    document.getElementById("publication-author-name").textContent =
        publicacion.autor || "Usuario";

    document.getElementById("publication-author-username").textContent =
        publicacion.usuario || "";

    // Mostrar descripción
    document.getElementById("publication-description-text").textContent =
        publicacion.descripcion || "";

    // Mostrar ubicación
    document.getElementById("publication-location").textContent =
        publicacion.ubicacion || "";

    // Mostrar zona
    document.getElementById("publication-zone").textContent =
        publicacion.zona || "";

    // Mostrar fecha
    document.getElementById("publication-date").textContent =
        publicacion.fecha || "";

    // Mostrar otras publicaciones
    cargarPublicacionesRelacionadas(publicaciones, id);

    document.title = "Publicación | CYPHER";

});


// Cargar publicaciones relacionadas
function cargarPublicacionesRelacionadas(publicaciones, idActual) {

    const contenedor = document.getElementById(
        "related-publications-grid"
    );

    if (!contenedor) return;

    contenedor.innerHTML = "";

    const relacionadas = publicaciones
        .filter(item => String(item.id) !== String(idActual))
        .slice(0, 4);

    if (relacionadas.length === 0) {
        contenedor.textContent = "Todavía no hay otras publicaciones.";
        return;
    }

    relacionadas.forEach(publicacion => {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("related-publication-card");

        const enlace = document.createElement("a");
        enlace.href = `publicacion.html?id=${publicacion.id}`;

        const imagen = document.createElement("img");
        imagen.src = obtenerImagenRelacionada(publicacion.imagen);
        imagen.alt = publicacion.descripcion || "Otra memoria CYPHER";

        enlace.appendChild(imagen);
        tarjeta.appendChild(enlace);
        contenedor.appendChild(tarjeta);

    });

}


// Resolver rutas de imágenes relacionadas
function obtenerImagenRelacionada(ruta) {

    if (!ruta) {
        return "../assets/images/perfil2.PNG";
    }

    if (
        ruta.startsWith("data:") ||
        ruta.startsWith("http")
    ) {
        return ruta;
    }

    if (ruta.startsWith("assets/")) {
        return "../" + ruta;
    }

    return "../assets/images/" + ruta;
}
