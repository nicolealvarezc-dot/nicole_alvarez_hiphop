
document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.getElementById("gallery-search-input");
    const filterButtons = document.querySelectorAll(".filter-button");
    const galleryGrid = document.getElementById("gallery-grid");
    const emptyMessage = document.getElementById("gallery-empty-message");

    let selectedZone = "todas";


// ======================================
// PUBLICACIONES DE DEMOSTRACIÓN
// ======================================

const publicacionesDemo = [
    {
        id: "demo-1",
        descripcion: "Cypher Session",
        imagen: "assets/images/memoria1.jpg",
        autor: "Alex",
        usuario: "@alex_bboy",
        zona: "Centro",
        ubicacion: "Centro",
        esDemo: true
    },
    {
        id: "demo-2",
        descripcion: "Street Movement",
        imagen: "assets/images/memoria2.jpg",
        autor: "Luna",
        usuario: "@bgirl_luna",
        zona: "Zona Sur",
        ubicacion: "Zona Sur",
        esDemo: true
    },
    {
        id: "demo-3",
        descripcion: "Breaking Battle",
        imagen: "assets/images/memoria3.jpg",
        autor: "Urban Dance",
        usuario: "@urban_dance",
        zona: "El Alto",
        ubicacion: "El Alto",
        esDemo: true
    },
    {
        id: "demo-4",
        descripcion: "Urban Session",
        imagen: "assets/images/memoria4.jpg",
        autor: "Alex",
        usuario: "@alex_bboy",
        zona: "Miraflores",
        ubicacion: "Miraflores",
        esDemo: true
    },
    {
        id: "demo-5",
        descripcion: "Underground Cypher",
        imagen: "assets/images/memoria5.jpg",
        autor: "Luna",
        usuario: "@bgirl_luna",
        zona: "Otros sectores",
        ubicacion: "Otros sectores",
        esDemo: true
    },
    {
        id: "demo-6",
        descripcion: "Breaking Community",
        imagen: "assets/images/memoria6.jpg",
        autor: "Urban Dance",
        usuario: "@urban_dance",
        zona: "Centro",
        ubicacion: "Centro",
        esDemo: true
    }
];

// Inicializar los datos de demostración una sola vez
if (!localStorage.getItem("cypherDemoPostsInitialized")) {

    const publicacionesGuardadas = JSON.parse(
        localStorage.getItem("cypherPosts") || "[]"
    );

    localStorage.setItem(
        "cypherPosts",
        JSON.stringify([
            ...publicacionesDemo,
            ...publicacionesGuardadas
        ])
    );

    localStorage.setItem("cypherDemoPostsInitialized", "true");
}

// Obtener todas las publicaciones
const publicaciones = JSON.parse(
    localStorage.getItem("cypherPosts") || "[]"
);


    // Convertir las zonas a los nombres usados por los filtros
    function obtenerZona(zona) {

        const zonas = {
            "Centro": "centro",
            "Zona Sur": "sur",
            "El Alto": "alto",
            "Miraflores": "miraflores",
            "Otros sectores": "otros"
        };

        return zonas[zona] || "otros";
    }

    // Resolver rutas de imágenes
    function obtenerRutaImagen(ruta) {

        if (!ruta) return "../assets/images/perfil2.PNG";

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

    // Crear tarjetas dinámicamente
    publicaciones.forEach(publicacion => {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("gallery-card");
        tarjeta.dataset.zone = obtenerZona(publicacion.zona);

        const enlace = document.createElement("a");
        enlace.href = `publicacion.html?id=${encodeURIComponent(publicacion.id)}`;
        enlace.classList.add("publication-link");

        const imagen = document.createElement("img");
        imagen.src = obtenerRutaImagen(publicacion.imagen);
        imagen.alt = publicacion.descripcion || "Publicación CYPHER";

        enlace.appendChild(imagen);

        const informacion = document.createElement("div");
        informacion.classList.add("gallery-card-information");

        const titulo = document.createElement("h3");
        titulo.textContent = publicacion.descripcion || "Sin descripción";

        const usuario = document.createElement("p");
        usuario.textContent = publicacion.usuario || "";

        const etiqueta = document.createElement("span");
        etiqueta.classList.add(
            "zone-tag",
            tarjeta.dataset.zone
        );

        etiqueta.textContent = publicacion.zona || "Otros sectores";

        informacion.append(titulo, usuario, etiqueta);

        tarjeta.append(enlace, informacion);

        galleryGrid.insertBefore(tarjeta, emptyMessage);

    });

    // Obtener tarjetas generadas
    const galleryCards = galleryGrid.querySelectorAll(".gallery-card");

    // Filtrar publicaciones
    function filterGallery() {

        const searchText = searchInput.value.toLowerCase().trim();
        let visibleCards = 0;

        galleryCards.forEach(card => {

            const zone = card.dataset.zone;

            const title = card.querySelector("h3").textContent.toLowerCase();
            const username = card.querySelector("p").textContent.toLowerCase();

            const matchesZone =
                selectedZone === "todas" || zone === selectedZone;

            const matchesSearch =
                title.includes(searchText) ||
                username.includes(searchText);

            if (matchesZone && matchesSearch) {
                card.style.display = "";
                visibleCards++;
            } else {
                card.style.display = "none";
            }

        });

        emptyMessage.style.display =
            visibleCards === 0 ? "block" : "none";
    }

    // Filtros por zona
    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            selectedZone = button.dataset.filter;

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            filterGallery();

        });

    });

    // Buscador
    searchInput.addEventListener("input", filterGallery);

    document.querySelector(".gallery-search").addEventListener("submit", event => {
        event.preventDefault();
        filterGallery();
    });

    // Mostrar publicaciones
    filterGallery();

});
