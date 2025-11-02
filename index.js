const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Middleware para parsear JSON
app.use(express.json());

// Middleware para servir archivos estáticos (HTML, CSS, JS)
app.use(express.static('public'));

// Función auxiliar para leer el repertorio
const leerRepertorio = () => {
  const datos = fs.readFileSync('repertorio.json', 'utf8');
  return JSON.parse(datos);
};

// Función auxiliar para escribir en el repertorio
const escribirRepertorio = (datos) => {
  fs.writeFileSync('repertorio.json', JSON.stringify(datos, null, 2));
};

// RUTA GET / - Devuelve la página web principal
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// RUTA GET /canciones - Devuelve todas las canciones del repertorio
app.get('/canciones', (req, res) => {
  try {
    const canciones = leerRepertorio();
    res.json(canciones);
  } catch (error) {
    res.status(500).json({ error: 'Error al leer el repertorio' });
  }
});

// RUTA POST /canciones - Agrega una nueva canción al repertorio
app.post('/canciones', (req, res) => {
  try {
    const nuevaCancion = req.body;
    const canciones = leerRepertorio();
    
    // Generar un nuevo ID
    const nuevoId = canciones.length > 0 
      ? String(Math.max(...canciones.map(c => parseInt(c.id))) + 1)
      : "1";
    
    nuevaCancion.id = nuevoId;
    
    canciones.push(nuevaCancion);
    escribirRepertorio(canciones);
    
    res.status(201).json({ 
      mensaje: 'Canción agregada con éxito',
      cancion: nuevaCancion 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al agregar la canción' });
  }
});

// RUTA PUT /canciones/:id - Actualiza una canción existente
app.put('/canciones/:id', (req, res) => {
  try {
    const { id } = req.params;
    const datosActualizados = req.body;
    const canciones = leerRepertorio();
    
    const index = canciones.findIndex(cancion => cancion.id === id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Canción no encontrada' });
    }
    
    // Mantener el ID original y actualizar el resto de los datos
    canciones[index] = { ...datosActualizados, id };
    escribirRepertorio(canciones);
    
    res.json({ 
      mensaje: 'Canción actualizada con éxito',
      cancion: canciones[index]
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la canción' });
  }
});

// RUTA DELETE /canciones/:id - Elimina una canción del repertorio
app.delete('/canciones/:id', (req, res) => {
  try {
    const { id } = req.params;
    const canciones = leerRepertorio();
    
    const cancionesFiltradas = canciones.filter(cancion => cancion.id !== id);
    
    if (canciones.length === cancionesFiltradas.length) {
      return res.status(404).json({ error: 'Canción no encontrada' });
    }
    
    escribirRepertorio(cancionesFiltradas);
    
    res.json({ mensaje: 'Canción eliminada con éxito' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la canción' });
  }
});

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`¡Servidor encendido en http://localhost:${PORT}!`);
});
