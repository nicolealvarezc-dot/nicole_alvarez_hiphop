
// ======================================
// CYPHER - SISTEMA DE AUTENTICACIÓN
// ======================================

const CLAVE_USUARIOS = "cypherUsers";
const CLAVE_SESION = "cypherCurrentUser";

// Cargar usuarios iniciales desde usuarios.json
async function cargarUsuarios() {
    if (localStorage.getItem(CLAVE_USUARIOS)) return;

    try {
        const respuesta = await fetch(
            new URL("../data/usuarios.json", document.currentScript.src)
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar usuarios.json");
        }

        const usuarios = await respuesta.json();

        localStorage.setItem(
            CLAVE_USUARIOS,
            JSON.stringify(usuarios)
        );

    } catch (error) {
        console.error("Error al cargar usuarios:", error);
        localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([]));
    }
}

// Obtener usuarios guardados
function obtenerUsuarios() {
    return JSON.parse(
        localStorage.getItem(CLAVE_USUARIOS) || "[]"
    );
}

// Registrar usuario
async function registrarUsuario(nombre, usuario, correo, contrasena, especialidad, zona) {
    await cargarUsuarios();

    const usuarios = obtenerUsuarios();

    const existeCorreo = usuarios.some(
        u => u.correo.toLowerCase() === correo.toLowerCase()
    );

    const existeUsuario = usuarios.some(
        u => u.usuario.toLowerCase() === usuario.toLowerCase()
    );

    if (existeCorreo) {
        return {
            exito: false,
            mensaje: "Este correo ya está registrado."
        };
    }

    if (existeUsuario) {
        return {
            exito: false,
            mensaje: "Este nombre de usuario ya está ocupado."
        };
    }

    const nuevoUsuario = {
        id: Date.now(),
        nombre,
        usuario: usuario.startsWith("@") ? usuario : "@" + usuario,
        correo,
        contrasena,
        especialidad,
        zona,
        foto: "assets/images/perfil2.PNG"
    };

    usuarios.push(nuevoUsuario);

    localStorage.setItem(
        CLAVE_USUARIOS,
        JSON.stringify(usuarios)
    );

    guardarSesion(nuevoUsuario);

    return {
        exito: true,
        mensaje: "¡Tu cuenta fue creada correctamente!"
    };
}

// Guardar sesión sin almacenar la contraseña
function guardarSesion(usuario) {
    const sesion = {
        id: usuario.id,
        nombre: usuario.nombre,
        usuario: usuario.usuario,
        correo: usuario.correo,
        especialidad: usuario.especialidad,
        zona: usuario.zona,
        foto: usuario.foto
    };

    localStorage.setItem(
        CLAVE_SESION,
        JSON.stringify(sesion)
    );
}

// Iniciar sesión con correo o nombre de usuario
async function iniciarSesion(identificador, contrasena) {
    await cargarUsuarios();

    const usuarios = obtenerUsuarios();

    const usuarioEncontrado = usuarios.find(u => {
        const dato = identificador.toLowerCase();

        return (
            u.correo.toLowerCase() === dato ||
            u.usuario.toLowerCase() === dato
        ) && u.contrasena === contrasena;
    });

    if (!usuarioEncontrado) {
        return {
            exito: false,
            mensaje: "Usuario o contraseña incorrectos."
        };
    }

    guardarSesion(usuarioEncontrado);

    return {
        exito: true,
        usuario: usuarioEncontrado
    };
}

// Obtener usuario conectado
function obtenerUsuarioActual() {
    return JSON.parse(
        localStorage.getItem(CLAVE_SESION) || "null"
    );
}

// Cerrar sesión
function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
    window.location.href = "cuenta.html";
}

// Mostrar mensajes en los formularios
function mostrarMensaje(formulario, mensaje, exito) {
    let aviso = formulario.querySelector(".auth-message");

    if (!aviso) {
        aviso = document.createElement("p");
        aviso.className = "auth-message";
        formulario.appendChild(aviso);
    }

    aviso.textContent = mensaje;
    aviso.style.color = exito ? "#B2C94C" : "#F04FA6";
}

// Conectar formularios
document.querySelector(".login-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const identificador = document.getElementById("login-user").value.trim();
    const contrasena = document.getElementById("login-password").value;

    const resultado = await iniciarSesion(identificador, contrasena);

    mostrarMensaje(this, resultado.mensaje || "¡Bienvenido a CYPHER!", resultado.exito);

    if (resultado.exito) {
        setTimeout(() => {
            window.location.href = "perfil.html";
        }, 1000);
    }
});

document.querySelector(".register-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const nombre = document.getElementById("register-name").value.trim();
    const usuario = document.getElementById("register-username").value.trim();
    const correo = document.getElementById("register-email").value.trim();
    const contrasena = document.getElementById("register-password").value;
    const especialidad = document.getElementById("register-specialty").value;
    const zona = document.getElementById("register-zone").value;

    const resultado = await registrarUsuario(
        nombre,
        usuario,
        correo,
        contrasena,
        especialidad,
        zona
    );

    mostrarMensaje(this, resultado.mensaje, resultado.exito);

    if (resultado.exito) {
        setTimeout(() => {
            window.location.href = "perfil.html";
        }, 1000);
    }
});

// Cargar usuarios iniciales
cargarUsuarios();
