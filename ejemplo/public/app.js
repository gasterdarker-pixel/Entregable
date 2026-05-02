//Nota:
//public/app.js es frontend. Se ejecuta en el navegador y se comunica 
//con el backend mediante peticiones HTTP usando fetch().

// Obtiene el formulario HTML usando su id "formProducto"
const formProducto = document.getElementById("formProducto");

// Obtiene el cuerpo de la tabla donde se mostrarán los productos
const tablaProductos = document.getElementById("tablaProductos");
const btnCancelar = document.getElementById("btnCancelar");
const campoId = document.getElementById("id");
const campoNombre = document.getElementById("nombre");
const campoPrecio = document.getElementById("precio");
const campoCategoria = document.getElementById("categoria");
// Función asíncrona para listar y mostrar todos los productos
async function cargarProductos() {
  try {
    // Hace una petición GET al backend a la ruta /productos
    const respuesta = await fetch("/productos");

    // Convierte la respuesta del servidor a formato JSON
    const productos = await respuesta.json();


    // Limpia el contenido actual de la tabla antes de volver a llenarla
    tablaProductos.innerHTML = "";


    // Recorre el arreglo de productos recibido desde el backend
    productos.forEach((producto) => {
      // Crea una nueva fila <tr> para la tabla
      const fila = document.createElement("tr");

      // Inserta el contenido HTML de la fila con los datos del producto. alt 96: `
      fila.innerHTML = `
        <td>${producto.id}</td>
        <td>${producto.nombre}</td>
        <td>${producto.precio}</td>
        <td>${producto.categoria}</td>
        <td>
          <button class="accion-editar" onclick="editarProducto(${producto.id}, '${producto.nombre}', ${producto.precio}, '${producto.categoria}')">Editar</button>
          <button class="accion-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
        </td>
      `;

      // Agrega la fila creada dentro de la tabla
      tablaProductos.appendChild(fila);
    });
  } catch (error) {    
    console.error("Error al cargar productos:", error);
  }

}

