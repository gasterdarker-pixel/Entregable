const express = require("express");
const app=express();
const pool=require("./db");
const port=3000;
app.use(express.json());
app.use(express.static("public"));
app.get("/", (req, res) => {
  res.send("API de productos con Node.js, Express y MySQL");
});







//======================================================================================================================================================================================================================//
//===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===  GET  ===//
//====================================================================================================================================================================================================================//



//======================================//
//          CONSULTA PRODUCTOS          //
//======================================//

app.get("/productos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM productos where activo=1");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener productos:", error.message);
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

//======================================//
//    CONSULTA FARMACIA_PRODUCTOS       //
//======================================//

app.get("/farmacia_productos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM farmacia_producto");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener farmacia_producto:", error.message);
    res.status(500).json({ error: "Error al obtener farmacia_producto" });
  }
});

//======================================//
//           CONSULTA VEMTA             //
//======================================//

app.get("/ventas", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM venta");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener ventas:", error.message);
    res.status(500).json({ error: "Error al obtener ventas" });
  }
});

//======================================//
//      CONSULTA VENTA_DETALLES         //
//======================================//

app.get("/ventas_detalles", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM venta_detalle");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener venta_detalle:", error.message);
    res.status(500).json({ error: "Error al obtener venta_detalle" });
  }
});

//======================================//
//               Cliente                //
//======================================//

app.get("/clientes", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM cliente WHERE activo = 1");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener clientes:", error.message);
    res.status(500).json({ error: "Error al obtener clientes" });
  }
});

//======================================//
// vendedor ojo solo para vista publica  //
//======================================//

app.get("/vendedor_clean", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id_v,id_f,nom_v,rol_v FROM vendedor WHERE activo = 1");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener vendedor:", error.message);
    res.status(500).json({ error: "Error al obtener vendedor" });
  }
});

//======================================//
//            vendedor todo             //
//======================================//

app.get("/vendedor_all", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT v.id_v, v.id_f, v.nom_v, v.user_v, v.psw_v, v.cel_v, v.dir_v, v.rol_v, COUNT(DISTINCT ve.id_vent) AS cantidad_ventas, IFNULL(SUM(ve.total), 0) AS total_vendido, IFNULL(SUM(vd.cantidad), 0) AS productos_vendidos FROM vendedor v LEFT JOIN venta ve ON v.id_v = ve.id_v LEFT JOIN venta_detalle vd ON ve.id_vent = vd.id_vent WHERE v.rol_v <> 'Admin' AND v.activo = 1 GROUP BY v.id_v, v.id_f, v.nom_v, v.user_v, v.psw_v, v.cel_v, v.dir_v, v.rol_v ORDER BY total_vendido DESC");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener vendedor:", error.message);
    res.status(500).json({ error: "Error al obtener vendedor" });
  }
});

//======================================//
//              Farmacia                //
//======================================//

app.get("/farmacia", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM farmacia WHERE activo = 1");
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener farmacia:", error.message);
    res.status(500).json({ error: "Error al obtener farmacia" });
  }
});

//===================================================================================================================================================================================================//
//===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===//
//==================================================================================================================================================================================================//

//======================================//
//               login                  //
//======================================//

app.post("/login", async (req, res) => {
  let { user, password } = req.body;

  user = String(user ?? "").trim();
  password = String(password ?? "").trim();

  if (!user || !password) {
    return res.status(400).json({ error: "Datos obligatorios" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_v, id_f, nom_v, rol_v FROM vendedor WHERE user_v = ? AND psw_v = ? AND activo = 1",
      [user, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: " Usuario o Contraseña incorrecta" });
    }

    res.json({
      mensaje: "Login correcto",
      usuario: rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//======================================//
//      Registro vemtas vendedor        //
//======================================//

app.post("/registro_ventas", async (req, res) => {
  let { id_vendedor } = req.body;

  id_vendedor = parseInt(id_vendedor);

  if (!id_vendedor) {
    return res.status(400).json({ error: "ID de vendedor inválido" });
  }

  try {
    const [rows] = await pool.query(
      `SELECT 
        p.nom_p AS producto, 
        SUM(vd.cantidad) AS cantidad, 
        vd.precio_ps AS precio, 
        SUM(vd.cantidad * vd.precio_ps) AS total 
      FROM venta ve 
      JOIN venta_detalle vd ON ve.id_vent = vd.id_vent 
      JOIN productos p ON vd.id_p = p.id_p 
      WHERE ve.id_v = ? 
      GROUP BY p.id_p, p.nom_p, vd.precio_ps;`,
      [id_vendedor]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Sin ventas registradas" });
    }

    res.json({
      registros: rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//========================================//
// Registro de suma de ventas de vendedor //
//=======================================//

app.post("/registro_ventas_suma_vendedor", async (req, res) => {
  let { id_vendedor } = req.body;

  id_vendedor = parseInt(id_vendedor);

  if (!id_vendedor) {
    return res.status(400).json({ error: "ID de vendedor inválido" });
  }

  try {
    const [rows] = await pool.query(
      `SELECT IFNULL(SUM(vd.cantidad), 0) AS total_cantidad, IFNULL(SUM(vd.cantidad * vd.precio_ps), 0) AS total_ganancia FROM venta ve JOIN venta_detalle vd ON ve.id_vent = vd.id_vent WHERE ve.id_v = ?;`,
      [id_vendedor]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "0" });
    }

    res.json({
      registros: rows
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//===================================================================================================================================================================================================//
//===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===  POSTS  ===//
//==================================================================================================================================================================================================//

//========================================//
//                Cliente                 //
//=======================================//

app.post("/cliente", (req, res) => {
  const { nom_c, dir_c, cel_c, email_c, psw_c } = req.body;

  if ([nom_c, dir_c, cel_c, email_c, psw_c].some(isEmpty))
    return res.status(400).json({ msg: "Faltan datos" });

  if (!/^[0-9]{7,20}$/.test(cel_c))
    return res.status(400).json({ msg: "Cel inválido" });

  if (!email_c.includes("@"))
    return res.status(400).json({ msg: "Email inválido" });

  db.query(
    "INSERT INTO cliente (nom_c, dir_c, cel_c, email_c, psw_c) VALUES (?, ?, ?, ?, ?)",
    [nom_c, dir_c, cel_c, email_c, psw_c],
    (err, r) => {
      if (err) return res.status(500).send(err);
      res.json({ id: r.insertId });
    }
  );
});

//========================================//
//                Vendedor                //
//=======================================//

app.post("/vendedor", (req, res) => {
  const { id_f, nom_v, dir_v, rol_v, cel_v, user_v, psw_v } = req.body;

  if ([id_f, nom_v, dir_v, rol_v, cel_v, user_v, psw_v].some(isEmpty))
    return res.status(400).json({ msg: "Datos incompletos" });

  if (!Number.isInteger(id_f))
    return res.status(400).json({ msg: "id_f debe ser INT" });

  db.query("SELECT id_f FROM farmacia WHERE id_f=?", [id_f], (err, f) => {
    if (err) return res.status(500).send(err);
    if (f.length === 0)
      return res.status(400).json({ msg: "Farmacia no existe" });

    db.query(
      "INSERT INTO vendedor (id_f, nom_v, dir_v, rol_v, cel_v, user_v, psw_v) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [id_f, nom_v, dir_v, rol_v, cel_v, user_v, psw_v],
      (err, r) => {
        if (err) return res.status(500).send(err);
        res.json({ id: r.insertId });
      }
    );
  });
});

//========================================//
//                PRODUCTO                //
//=======================================//

app.post("/producto", (req, res) => {
  const { nom_p, marca_p, descripcion_p, precio_p, f_ven_p, receta_p } = req.body;

  const activo = 1;

  if ([nom_p, marca_p, descripcion_p, precio_p, f_ven_p].some(v => v === undefined || v === null || v === ""))
    return res.status(400).json({ msg: "Datos incompletos" });

  if (isNaN(precio_p) || precio_p <= 0)
    return res.status(400).json({ msg: "Precio inválido" });

  if (isNaN(Date.parse(f_ven_p)))
    return res.status(400).json({ msg: "Fecha inválida" });

  db.query(
    `INSERT INTO productos 
    (nom_p, marca_p, descripcion_p, precio_p, f_ven_p, receta_p, activo) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      nom_p,
      marca_p,
      descripcion_p,
      parseFloat(precio_p),
      f_ven_p,
      receta_p ? 1 : 0,
      activo
    ],
    (err, r) => {
      if (err) return res.status(500).send(err);
      res.json({ id: r.insertId, mensaje: "Producto creado" });
    }
  );
});

//======================================//
//           ARMACIA_PRODUCTO           //
//======================================//

app.post("/farmacia-producto", (req, res) => {
  const { id_f, id_p, stock } = req.body;

  if ([id_f, id_p, stock].some(isEmpty))
    return res.status(400).json({ msg: "Datos incompletos" });

  if (!Number.isInteger(id_f) || !Number.isInteger(id_p))
    return res.status(400).json({ msg: "IDs deben ser INT" });

  if (!isNumber(stock) || stock < 0)
    return res.status(400).json({ msg: "stock inválido" });

  db.query("SELECT id_f FROM farmacia WHERE id_f=?", [id_f], (err, f) => {
    if (err) return res.status(500).send(err);
    if (f.length === 0)
      return res.status(400).json({ msg: "Farmacia no existe" });

    db.query("SELECT id_p FROM productos WHERE id_p=?", [id_p], (err, p) => {
      if (err) return res.status(500).send(err);
      if (p.length === 0)
        return res.status(400).json({ msg: "Producto no existe" });

      db.query(
        "INSERT INTO farmacia_producto (id_f, id_p, stock) VALUES (?, ?, ?)",
        [id_f, id_p, parseInt(stock)],
        (err, r) => {
          if (err) return res.status(500).send(err);
          res.json({ ok: true });
        }
      );
    });
  });
});

//=======================================//
//                 VENTA                 //
//=======================================//

app.post("/venta", (req, res) => {
  const { id_c, id_v, fecha_vent, tipo_pago, total } = req.body;

  if ([id_v, fecha_vent, tipo_pago, total].some(isEmpty))
    return res.status(400).json({ msg: "Datos incompletos" });

  if (!Number.isInteger(id_v))
    return res.status(400).json({ msg: "id_v debe ser INT" });

  const cliente = id_c ? parseInt(id_c) : null;
  if (cliente !== null && isNaN(cliente))
    return res.status(400).json({ msg: "id_c inválido" });

  if (isNaN(Date.parse(fecha_vent)))
    return res.status(400).json({ msg: "fecha inválida DATETIME" });

  if (!isNumber(total))
    return res.status(400).json({ msg: "total debe ser DECIMAL" });

  db.query("SELECT id_v FROM vendedor WHERE id_v=?", [id_v], (err, v) => {
    if (err) return res.status(500).send(err);
    if (v.length === 0)
      return res.status(400).json({ msg: "Vendedor no existe" });

    db.query(
      "INSERT INTO venta (id_c, id_v, fecha_vent, tipo_pago, total) VALUES (?, ?, ?, ?, ?)",
      [id_c || null, id_v, fecha_vent, tipo_pago, parseFloat(total)],
      (err, r) => {
        if (err) return res.status(500).send(err);
        res.json({ id: r.insertId });
      }
    );
  });
});

//========================================//
//            VENTA-DETALE                //
//======================================//

app.post("/venta_detalle", (req, res) => {
  const { id_vent, id_p, cantidad, precio_ps } = req.body;

  if ([id_vent, id_p, cantidad, precio_ps].some(isEmpty))
    return res.status(400).json({ msg: "Datos incompletos" });

  if (!Number.isInteger(id_vent) || !Number.isInteger(id_p))
    return res.status(400).json({ msg: "IDs deben ser INT" });

  if (!isNumber(cantidad) || cantidad <= 0)
    return res.status(400).json({ msg: "cantidad inválida" });

  if (!isNumber(precio_ps))
    return res.status(400).json({ msg: "precio_ps inválido DECIMAL" });

  db.query("SELECT id_vent FROM venta WHERE id_vent=?", [id_vent], (err, v) => {
    if (err) return res.status(500).send(err);
    if (v.length === 0)
      return res.status(400).json({ msg: "Venta no existe" });

    db.query("SELECT id_p FROM productos WHERE id_p=?", [id_p], (err, p) => {
      if (err) return res.status(500).send(err);
      if (p.length === 0)
        return res.status(400).json({ msg: "Producto no existe" });

      db.query(
        "INSERT INTO venta_detalle (id_vent, id_p, cantidad, precio_ps) VALUES (?, ?, ?, ?)",
        [id_vent, id_p, parseInt(cantidad), parseFloat(precio_ps)],
        (err, r) => {
          if (err) return res.status(500).send(err);
          res.json({ id: r.insertId });
        }
      );
    });
  });
});

//========================================//
//            Generar venta              //
//======================================//

app.post("/Generar_venta", async (req, res) => {
  const { id_c, id_v, tipo_pago, productos } = req.body;
  const cliente = (id_c === undefined || id_c === "" || id_c === 0) ? null: parseInt(id_c);
  if (!id_v || !tipo_pago || !Array.isArray(productos) || productos.length === 0) {
    return res.status(400).json({ error: "Datos inválidos" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [venta] = await conn.query(
      "INSERT INTO venta (id_c, id_v, fecha_vent, tipo_pago, total) VALUES (?, ?, NOW(), ?, 0)",
      [cliente, id_v, tipo_pago]
    );

    const id_vent = venta.insertId;

    let total = 0;

    for (let p of productos) {
      const { id_p, cantidad } = p;

      const [prod] = await conn.query(
        "SELECT precio_p FROM productos WHERE id_p = ?",
        [id_p]
      );

      if (prod.length === 0) throw new Error("Producto no existe");

      const precio = prod[0].precio_p;

      const [stock] = await conn.query(
        "SELECT stock FROM farmacia_producto WHERE id_p = ? AND id_f = 1",
        [id_p]
      );

      if (stock.length === 0 || stock[0].stock < cantidad) {
        throw new Error("Stock insuficiente producto " + id_p);
      }

      await conn.query(
        "INSERT INTO venta_detalle (id_vent, id_p, cantidad, precio_ps) VALUES (?, ?, ?, ?)",
        [id_vent, id_p, cantidad, precio]
      );

      await conn.query(
        "UPDATE farmacia_producto SET stock = stock - ? WHERE id_p = ? AND id_f = 1",
        [cantidad, id_p]
      );

      total += cantidad * precio;
    }

    await conn.query(
      "UPDATE venta SET total = ? WHERE id_vent = ?",
      [total, id_vent]
    );

    await conn.commit();

    res.json({ ok: true, id_venta: id_vent, total });

  } catch (error) {
    await conn.rollback();
    res.status(400).json({ error: error.message });

  } finally {
    conn.release();
  }
});



//============================================================================================================================================================================================================================//
//===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===  UPDATE REAL  ===//
//==========================================================================================================================================================================================================================//


//========================================//
//            producto update            //
//======================================//


app.put("/productos/:id", async (req, res) => {
  const { id } = req.params;

  const {nom_p,marca_p,descripcion_p,precio_p,f_ven_p,receta_p,activo
  } = req.body;
  if (!nom_p ||!marca_p ||!descripcion_p ||precio_p == null ||!f_ven_p ||activo == null) {
    return res.status(400).json({
      msg: "Todos los campos obligatorios deben estar completos"
    });
  }

  if (precio_p <= 0) {
    return res.status(400).json({
      msg: "El precio debe ser mayor a 0"
    });
  }

  await db.query(
    `UPDATE productos 
     SET nom_p=?, marca_p=?, descripcion_p=?, precio_p=?, f_ven_p=?, receta_p=?, activo=? 
     WHERE id_p=?`,
    [nom_p, marca_p, descripcion_p, precio_p, f_ven_p, receta_p ?? 0, activo, id]
  );

  res.json({ msg: "Producto actualizado correctamente" });
});

//========================================//
//            farmacia update            //
//======================================//
app.put("/farmacia/:id", async (req, res) => {
  const { id } = req.params;
  const { dir_f, cel_f, email_f } = req.body;

  if (!dir_f || !cel_f || !email_f) {
    return res.status(400).json({ msg: "Datos incompletos" });
  }

  await db.query(
    "UPDATE farmacia SET dir_f=?, cel_f=?, email_f=? WHERE id_f=?",
    [dir_f, cel_f, email_f, id]
  );

  res.json({ msg: "Farmacia actualizada" });
});

//========================================//
//            cliente update             //
//======================================//


app.put("/cliente/:id", async (req, res) => {
  const { id } = req.params;
  const { nom_c, dir_c, cel_c, email_c, psw_c } = req.body;

  if (!nom_c || !dir_c || !cel_c || !email_c || !psw_c) {
    return res.status(400).json({ msg: "Datos incompletos" });
  }

  await db.query(
    "UPDATE cliente SET nom_c=?, dir_c=?, cel_c=?, email_c=?, psw_c=? WHERE id_c=?",
    [nom_c, dir_c, cel_c, email_c, psw_c, id]
  );

  res.json({ msg: "Cliente actualizado" });
});



//========================================//
//               Vendedor                //
//======================================//



app.put("/vendedor/:id", async (req, res) => {
  const { id } = req.params;
  const {id_f,nom_v,dir_v,rol_v,cel_v,user_v,psw_v} = req.body;

  if (!id_f ||!nom_v ||!dir_v ||!rol_v ||!cel_v ||!user_v ||!psw_v) {
    return res.status(400).json({ msg: "Datos incompletos" });
  }

  await db.query(
    `UPDATE vendedor 
     SET id_f=?, nom_v=?, dir_v=?, rol_v=?, cel_v=?, user_v=?, psw_v=? 
     WHERE id_v=?`,
    [id_f, nom_v, dir_v, rol_v, cel_v, user_v, psw_v, id]
  );

  res.json({ msg: "Vendedor actualizado" });
});

//===================================================================================================================================================================================================//
//===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===  SOFT DELETE  ===//
//==================================================================================================================================================================================================//

//======================================//
//        SOFT DELETE PRODUCTOS         //
//======================================//

app.post("/producto_delete", async (req, res) => {
  let { id_p } = req.body;

  id_p = parseInt(id_p);

  if (!id_p) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_p FROM productos WHERE id_p = ? AND activo = 1",
      [id_p]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Producto no existe" });
    }

    await pool.query(
      "UPDATE productos SET activo = 0 WHERE id_p = ?",
      [id_p]
    );

    res.json({ ok: true, msg: "Producto eliminado" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});


//======================================//
//        RESTAURAR PRODUCTOS           //
//======================================//

app.post("/producto_restore", async (req, res) => {
  let { id_p } = req.body;

  id_p = parseInt(id_p);

  if (!id_p) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_p FROM productos WHERE id_p = ? AND activo = 0",
      [id_p]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Producto no existe o ya está activo" });
    }

    await pool.query(
      "UPDATE productos SET activo = 1 WHERE id_p = ?",
      [id_p]
    );

    res.json({ ok: true, msg: "Producto restaurado" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});


//======================================//
//      SOFT DELETE VENDEDOR            //
//======================================//

app.post("/vendedor_delete", async (req, res) => {
  let { id_v } = req.body;
  id_v = parseInt(id_v);

  if (!id_v) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_v FROM vendedor WHERE id_v = ? AND activo = 1",
      [id_v]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Vendedor no existe" });
    }

    await pool.query(
      "UPDATE vendedor SET activo = 0 WHERE id_v = ?",
      [id_v]
    );

    res.json({ ok: true, msg: "Vendedor eliminado lógicamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//======================================//
//      RESTAURAR VENDEDOR              //
//======================================//

app.post("/vendedor_restore", async (req, res) => {
  let { id_v } = req.body;
  id_v = parseInt(id_v);

  if (!id_v) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_v FROM vendedor WHERE id_v = ? AND activo = 0",
      [id_v]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Vendedor no existe o ya está activo" });
    }

    await pool.query(
      "UPDATE vendedor SET activo = 1 WHERE id_v = ?",
      [id_v]
    );

    res.json({ ok: true, msg: "Vendedor restaurado" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//======================================//
//      SOFT DELETE CLIENTE             //
//======================================//

app.post("/cliente_delete", async (req, res) => {
  let { id_c } = req.body;
  id_c = parseInt(id_c);

  if (!id_c) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_c FROM cliente WHERE id_c = ? AND activo = 1",
      [id_c]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Cliente no existe" });
    }

    await pool.query(
      "UPDATE cliente SET activo = 0 WHERE id_c = ?",
      [id_c]
    );

    res.json({ ok: true, msg: "Cliente eliminado lógicamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});

//======================================//
//      RESTAURAR CLIENTE               //
//======================================//

app.post("/cliente_restore", async (req, res) => {
  let { id_c } = req.body;
  id_c = parseInt(id_c);

  if (!id_c) {
    return res.status(400).json({ msg: "ID inválido" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_c FROM cliente WHERE id_c = ? AND activo = 0",
      [id_c]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Cliente no existe o ya está activo" });
    }

    await pool.query(
      "UPDATE cliente SET activo = 1 WHERE id_c = ?",
      [id_c]
    );

    res.json({ ok: true, msg: "Cliente restaurado" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en servidor" });
  }
});





//prender esta vaina 
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});

