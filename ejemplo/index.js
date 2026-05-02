const express = require("express");
const app = express();
const pool = require("./db");
const PORT = 3000;
// Middleware para leer JSON del body
app.use(express.json());
app.use(express.static("public"));
// Ruta raíz
app.get("/", (req, res) => {
  res.send("API de productos con Node.js, Express y MySQL (CRUD completo)");
});
// READ: obtener todos los productos
app.get("/productos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM productos");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener productos:", error.message);
    res.status(500).json({ error: "Error al obtener productos" });
  }
});


// READ: obtener producto por ID
app.get("/productos/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const [rows] = await pool.query("SELECT * FROM productos WHERE id = ?", [
      id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error al obtener producto:", error.message);
    res.status(500).json({ error: "Error al obtener el producto" });
  }
});


// Crear un nuevo producto (CREATE)
app.post("/productos", async (req, res) => {
  const { nombre, precio, categoria } = req.body;

  // Validación básica de campos obligatorios
  if (!nombre || !precio || !categoria) {
    return res.status(400).json({
      error: "Los campos nombre, precio y categoria son obligatorios",
    });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO productos (nombre, precio, categoria) VALUES (?, ?, ?)",
      [nombre, precio, categoria]
    );

    // result.insertId contiene el id generado automáticamente
    const nuevoProducto = {
      id: result.insertId,
      nombre,
      precio,
      categoria,
    };


    // 201 = Created
    res.status(201).json(nuevoProducto);
  } catch (error) {
    console.error("Error al crear producto:", error.message);
    res.status(500).json({ error: "Error al crear el producto" });
  }
});

// Actualizar un producto existente (UPDATE)
app.put("/productos/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { nombre, precio, categoria } = req.body;

  if (!nombre || !precio || !categoria) {
    return res.status(400).json({
      error: "Los campos nombre, precio y categoria son obligatorios",
    });
  }

  try {
    const [result] = await pool.query(
      "UPDATE productos SET nombre = ?, precio = ?, categoria = ? WHERE id = ?",
      [nombre, precio, categoria, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }





    const productoActualizado = {
      id,
      nombre,
      precio,
      categoria,
    };

    res.json(productoActualizado);
  } catch (error) {
    console.error("Error al actualizar producto:", error.message);
    res.status(500).json({ error: "Error al actualizar el producto" });
  }
});

// Eliminar un producto (DELETE)
app.delete("/productos/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const [result] = await pool.query("DELETE FROM productos WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }


    // 204 = No Content (no devolvemos cuerpo, solo indicamos éxito)
    res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar producto:", error.message);
    res.status(500).json({ error: "Error al eliminar el producto" });
  }
});




// Inicia el servidor y lo deja escuchando en el puerto indicado.
app.listen(PORT, () => {
  // Muestra en la consola un mensaje indicando que el servidor está activo.
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

