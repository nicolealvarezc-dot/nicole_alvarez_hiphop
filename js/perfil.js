
document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. IDENTIFICAR AL USUARIO CONECTADO
    // ======================================

    const usuarioActual = JSON.parse(
        localStorage.getItem("cypherCurrentUser") || "null"
    );

    if (!usuarioActual) {
        window.location.href = "cuenta.html";
        return;
    }

    const clavePerfil = `cypherProfile_${usuarioActual.id}`;

    // ======================================
    // 2. ELEMENTOS DEL PERFIL
    // ======================================

    const editButton = document.getElementById("edit-profile-button");
    const modal = document.getElementById("edit-profile-modal");
    const form = document.getElementById("edit-profile-form");
    const cancelButton = document.getElementById("cancel-edit");

    const name = document.getElementById("profile-name");
    const username = document.getElementById("profile-username");
    const specialty = document.getElementById("profile-specialty");
    const biography = document.getElementById("profile-biography");
    const location = document.getElementById("profile-location");
    const photo = document.getElementById("profile-photo");

    const editName = document.getElementById("edit-name");
    const editUsername = document.getElementById("edit-username");
    const editSpecialty = document.getElementById("edit-specialty");
    const editBiography = document.getElementById("edit-biography");
    const editLocation = document.getElementById("edit-location");
    const editPhoto = document.getElementById("edit-photo");

    let selectedPhoto = "";

    // ======================================
    // 3. RUTAS DE IMÁGENES
    // ======================================

    function obtenerRutaFoto(ruta) {
        if (!ruta) return "../assets/images/perfil2.PNG";

        if (
            ruta.startsWith("data:") ||
            ruta.startsWith("http") ||
            ruta.startsWith("../")
        ) {
            return ruta;
        }

        if (ruta.startsWith("assets/")) {
            return "../" + ruta;
        }

        return "../assets/images/" + ruta;
    }

    // ======================================
    // 4. CARGAR DATOS DEL USUARIO
    // ======================================

    const perfilGuardado = JSON.parse(
        localStorage.getItem(clavePerfil) || "null"
    );

    const perfil = perfilGuardado || {
        name: usuarioActual.nombre,
        username: usuarioActual.usuario,
        specialty: usuarioActual.especialidad || "B-Boy",
        biography: usuarioActual.descripcion ||
            "Apasionado por la cultura Breaking. Compartiendo el movimiento y la cultura urbana en La Paz.",
        location: usuarioActual.zona || "La Paz",
        photo: usuarioActual.foto || "assets/images/perfil2.PNG"
    };

    function mostrarPerfil(datos) {
        name.textContent = datos.name;
        username.textContent = datos.username;
        specialty.textContent = datos.specialty;
        biography.textContent = datos.biography;
        location.textContent = datos.location + ", La Paz - Bolivia";
        photo.src = obtenerRutaFoto(datos.photo);
    }

    mostrarPerfil(perfil);

    // ======================================
    // 5. CARGAR PUBLICACIONES Y EVENTOS
    // ======================================

    function cargarContenidoUsuario() {

        const publicaciones = JSON.parse(
            localStorage.getItem("cypherPosts") || "[]"
        );

        const eventos = JSON.parse(
            localStorage.getItem("cypherEvents") || "[]"
        );

        // Publicaciones del usuario actual
        const misPublicaciones = publicaciones.filter(publicacion => {

            if (String(publicacion.usuarioId) === String(usuarioActual.id)) {
                return true;
            }

            return publicacion.usuario === usuarioActual.usuario;
        });

        // Eventos del usuario actual
        const misEventos = eventos.filter(evento => {

            if (String(evento.idOrganizador) === String(usuarioActual.id)) {
                return true;
            }

            return evento.usuarioOrganizador === usuarioActual.usuario;
        });

        // Actualizar estadísticas
        const contadorPublicaciones = document.getElementById("profile-post-count");
        const contadorEventos = document.getElementById("profile-event-count");

        if (contadorPublicaciones) {
            contadorPublicaciones.textContent = misPublicaciones.length;
        }

        if (contadorEventos) {
            contadorEventos.textContent = misEventos.length;
        }

        mostrarGaleria(misPublicaciones);
        mostrarEventos(misEventos);
    }

    // ======================================
    // 6. MOSTRAR GALERÍA PERSONAL
    // ======================================

    function mostrarGaleria(publicaciones) {

        const contenedor = document.getElementById("profile-gallery");

        if (!contenedor) return;

        contenedor.replaceChildren();

        if (publicaciones.length === 0) {
            contenedor.textContent = "Todavía no has compartido publicaciones.";
            return;
        }

        publicaciones.forEach(publicacion => {

            const tarjeta = document.createElement("article");
            tarjeta.classList.add("profile-gallery-item");

            const enlace = document.createElement("a");
            enlace.href = `publicacion.html?id=${encodeURIComponent(publicacion.id)}`;

            const imagen = document.createElement("img");
            imagen.src = obtenerRutaFoto(publicacion.imagen);
            imagen.alt = publicacion.descripcion || "Publicación CYPHER";

            enlace.appendChild(imagen);
            tarjeta.appendChild(enlace);
            contenedor.appendChild(tarjeta);
        });
    }

    // ======================================
    // 7. MOSTRAR EVENTOS DEL USUARIO
    // ======================================

    function mostrarEventos(eventos) {

        const contenedor = document.getElementById("profile-events-container");

        if (!contenedor) return;

        contenedor.replaceChildren();

        if (eventos.length === 0) {
            contenedor.textContent = "Todavía no has publicado eventos.";
            return;
        }

        eventos.forEach(evento => {

            const tarjeta = document.createElement("article");
            tarjeta.classList.add("profile-event-card");

            const enlace = document.createElement("a");
            enlace.href = `evento.html?id=${encodeURIComponent(evento.id)}`;

            const imagen = document.createElement("img");
            imagen.src = obtenerRutaFoto(evento.imagen);
            imagen.alt = evento.nombre || "Evento CYPHER";

            const titulo = document.createElement("h3");
            titulo.textContent = evento.nombre || "Evento sin nombre";

            const fecha = document.createElement("p");
            fecha.textContent = evento.fecha || "";

            const ubicacion = document.createElement("p");
            ubicacion.textContent = evento.ubicacion || "";

            enlace.append(imagen, titulo, fecha, ubicacion);
            tarjeta.appendChild(enlace);
            contenedor.appendChild(tarjeta);
        });
    }

    // Cargar el contenido al abrir el perfil
    cargarContenidoUsuario();

    // ======================================
    // 8. ABRIR EDITOR
    // ======================================

    editButton.addEventListener("click", () => {
        editName.value = perfil.name;
        editUsername.value = perfil.username.replace(/^@/, "");
        editSpecialty.value = perfil.specialty;
        editBiography.value = perfil.biography;
        editLocation.value = perfil.location;

        selectedPhoto = "";
        editPhoto.value = "";

        modal.classList.add("active");
    });

    // ======================================
    // 9. CANCELAR EDICIÓN
    // ======================================

    cancelButton.addEventListener("click", () => {
        modal.classList.remove("active");
    });

    // ======================================
    // 10. SELECCIONAR FOTOGRAFÍA
    // ======================================

    editPhoto.addEventListener("change", () => {

        const file = editPhoto.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Selecciona una imagen válida.");
            editPhoto.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = (event) => {
            selectedPhoto = event.target.result;
        };

        reader.readAsDataURL(file);
    });

    // ======================================
    // 11. GUARDAR CAMBIOS
    // ======================================

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const nuevoPerfil = {
            name: editName.value.trim(),
            username: "@" + editUsername.value.trim().replace(/^@+/, ""),
            specialty: editSpecialty.value,
            biography: editBiography.value.trim(),
            location: editLocation.value.trim(),
            photo: selectedPhoto || perfil.photo
        };

        if (!nuevoPerfil.name || !nuevoPerfil.username) {
            alert("Completa el nombre y el usuario.");
            return;
        }

        // Guardar perfil individual
        localStorage.setItem(
            clavePerfil,
            JSON.stringify(nuevoPerfil)
        );

        // Actualizar sesión
        const nuevaSesion = {
            ...usuarioActual,
            nombre: nuevoPerfil.name,
            usuario: nuevoPerfil.username,
            especialidad: nuevoPerfil.specialty,
            zona: nuevoPerfil.location,
            foto: nuevoPerfil.photo,
            descripcion: nuevoPerfil.biography
        };

        localStorage.setItem(
            "cypherCurrentUser",
            JSON.stringify(nuevaSesion)
        );

        // Actualizar lista de usuarios
        const usuarios = JSON.parse(
            localStorage.getItem("cypherUsers") || "[]"
        );

        const indice = usuarios.findIndex(
            u => String(u.id) === String(usuarioActual.id)
        );

        if (indice !== -1) {

            usuarios[indice] = {
                ...usuarios[indice],
                nombre: nuevoPerfil.name,
                usuario: nuevoPerfil.username,
                especialidad: nuevoPerfil.specialty,
                zona: nuevoPerfil.location,
                foto: nuevoPerfil.photo,
                descripcion: nuevoPerfil.biography
            };

            localStorage.setItem(
                "cypherUsers",
                JSON.stringify(usuarios)
            );
        }

        // Actualizar pantalla
        Object.assign(perfil, nuevoPerfil);
        mostrarPerfil(perfil);

        modal.classList.remove("active");
        form.reset();

        alert("¡Perfil actualizado correctamente!");
    });

});
