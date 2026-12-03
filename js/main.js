const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {

        navigation.classList.toggle("active");

        const isOpen = navigation.classList.contains("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });
}

// MENÚ DE PUBLICACIÓN

const publishButton = document.querySelector(".publish-button");
const publishDropdown = document.querySelector(".publish-dropdown");

if (publishButton && publishDropdown) {

    publishButton.addEventListener("click", () => {

        publishDropdown.classList.toggle("active");

        const isOpen = publishDropdown.classList.contains("active");

        publishButton.setAttribute("aria-expanded", isOpen);

    });

    document.addEventListener("click", (event) => {

        if (!event.target.closest(".publish-menu")) {

            publishDropdown.classList.remove("active");
            publishButton.setAttribute("aria-expanded", "false");

        }

    });

}

// =====================================
// CARRUSEL DE EVENTOS
// =====================================

const eventsCarousel = document.querySelector(".events-container");
const prevButton = document.querySelector(".carousel-prev");
const nextButton = document.querySelector(".carousel-next");

if (eventsCarousel && prevButton && nextButton) {

    nextButton.addEventListener("click", () => {
        eventsCarousel.scrollBy({
            left: eventsCarousel.clientWidth,
            behavior: "smooth"
        });
    });

    prevButton.addEventListener("click", () => {
        eventsCarousel.scrollBy({
            left: -eventsCarousel.clientWidth,
            behavior: "smooth"
        });
    });

}


// =====================================
// MEMORIAS DE LA COMUNIDAD
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const memoriesContainer = document.getElementById("memories-container");

    if (!memoriesContainer) return;

    const publicaciones = JSON.parse(
        localStorage.getItem("cypherPosts") || "[]"
    );

    // Mostrar las seis publicaciones más recientes
    const publicacionesRecientes = [...publicaciones].reverse().slice(0, 6);

    function obtenerRutaImagen(ruta) {

        if (!ruta) return "assets/images/perfil2.PNG";

        if (ruta.startsWith("data:") || ruta.startsWith("http")) {
            return ruta;
        }

        if (ruta.startsWith("assets/")) {
            return ruta;
        }

        return "assets/images/" + ruta;
    }

    publicacionesRecientes.forEach(publicacion => {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("memory-card");

        const enlace = document.createElement("a");
        enlace.href = `pages/publicacion.html?id=${encodeURIComponent(publicacion.id)}`;

        const imagen = document.createElement("img");
        imagen.src = obtenerRutaImagen(publicacion.imagen);
        imagen.alt = publicacion.descripcion || "Memoria de CYPHER";

        const informacion = document.createElement("div");
        informacion.classList.add("memory-card-information");

        const descripcion = document.createElement("h3");
        descripcion.textContent = publicacion.descripcion || "Sin descripción";

        const usuario = document.createElement("p");
        usuario.textContent = publicacion.usuario || "";

        enlace.appendChild(imagen);
        informacion.append(descripcion, usuario);
        tarjeta.append(enlace, informacion);

        memoriesContainer.appendChild(tarjeta);

    });

});
