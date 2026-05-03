// Importa el módulo mysql2 en su versión promise.
// Esto permite usar async/await para trabajar de forma más ordenada con MySQL.
const mysql = require("mysql2/promise");

// Crea un pool de conexiones a la base de datos.
// Un pool permite reutilizar conexiones en lugar de abrir una nueva cada vez.
const pool = mysql.createPool({    
  host: "localhost",
  user: "root",
  password: "",
  database: "farmacia_db",
  // Si todas las conexiones están ocupadas, espera hasta que una se libere.
  waitForConnections: true,
  // Número máximo de conexiones permitidas al mismo tiempo en el pool.
  connectionLimit: 10,
  // Número máximo de solicitudes en espera.
  // Con 0, no se pone límite a la cola de espera.
  queueLimit: 0,
});
// Exporta el pool para que pueda ser usado en otros archivos,
module.exports = pool;
