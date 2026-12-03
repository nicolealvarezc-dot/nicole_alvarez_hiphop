
const CLAVE_PUBLICACIONES = "cypherPosts";

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("publish-form");
    const inputImagen = document.getElementById("publish-image");
    const vistaPrevia = document.getElementById("image-preview");

    if (!formulario) return;

    // Vista previa de la imagen
    inputImagen.addEventListener("change", () => {
        const archivo = inputImagen.files[0];

        if (!archivo) {
            vistaPrevia.style.display = "none";
            return;
        }

        vistaPrevia.src = URL.createObjectURL(archivo);
        vistaPrevia.style.display = "block";
    });

    // Crear publicación
    formulario.addEventListener("submit", async (event) => {
        event.preventDefault();

        const usuarioActual = JSON.parse(
            localStorage.getItem("cypherCurrentUser") || "null"
        );

        if (!usuarioActual) {
            alert("Debes iniciar sesión para publicar.");
            window.location.href = "cuenta.html";
            return;
        }

        const archivo = inputImagen.files[0];

        const descripcion = document
            .getElementById("publish-description").value.trim();

        const ubicacion = document
            .getElementById("publish-location").value.trim();

        const zona = document
            .getElementById("publish-zone").value;

        if (!archivo || !descripcion || !ubicacion || !zona) {
            alert("Completa todos los campos.");
            return;
        }

        if (!archivo.type.startsWith("image/")) {
            alert("Selecciona una imagen válida.");
            return;
        }

        try {
            const imagen = await convertirImagen(archivo);

            const publicaciones = JSON.parse(
                localStorage.getItem(CLAVE_PUBLICACIONES) || "[]"
            );

            const nuevaPublicacion = {
                id: Date.now(),
                usuarioId: usuarioActual.id,
                descripcion: descripcion,
                imagen: imagen,
                ubicacion: ubicacion,
                zona: zona,
                fecha: new Date().toLocaleDateString(),
                autor: usuarioActual.nombre,
                usuario: usuarioActual.usuario,
                fotoAutor: usuarioActual.foto || "assets/images/perfil2.PNG"
            };

            publicaciones.unshift(nuevaPublicacion);

            localStorage.setItem(
                CLAVE_PUBLICACIONES,
                JSON.stringify(publicaciones)
            );

            alert("¡Tu publicación se realizó correctamente!");

            formulario.reset();
            vistaPrevia.style.display = "none";

            window.location.href = "galeria.html";

        } catch (error) {
            console.error("Error al publicar:", error);
            alert("No se pudo guardar la publicación.");
        }
    });
});

function convertirImagen(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();

        lector.onload = () => resolve(lector.result);
        lector.onerror = () => reject(new Error("Error al leer la imagen"));

        lector.readAsDataURL(archivo);
    });
}
