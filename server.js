const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'mascotas.json');

app.use(express.json());
app.use(express.static('public'));

// ---------- Utilidades ----------

async function leerMascotas() {
  try {
    const contenido = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(contenido);
  } catch (err) {
    if (err.code === 'ENOENT') {
      // Si el archivo no existe, lo creamos vacío
      await fs.writeFile(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    throw new Error('No se pudo leer el archivo de mascotas: ' + err.message);
  }
}

async function guardarMascotas(mascotas) {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(mascotas, null, 2), 'utf-8');
  } catch (err) {
    throw new Error('No se pudo guardar el archivo de mascotas: ' + err.message);
  }
}

function normalizarRut(rut) {
  return String(rut).replace(/\./g, '').replace(/-/g, '').toUpperCase().trim();
}

function validarRutFormato(rut) {
  // Formato esperado tipo 12345678-9 o 123456789 (con o sin puntos/guion)
  const limpio = normalizarRut(rut);
  return /^[0-9]{7,8}[0-9K]$/.test(limpio);
}

// ---------- GET ----------
// GET /api/mascotas               -> todas las mascotas
// GET /api/mascotas?nombre=X      -> mascota con ese nombre + rut dueño
// GET /api/mascotas?rut=Y         -> todas las mascotas asociadas a ese rut
app.get('/api/mascotas', async (req, res) => {
  try {
    const { nombre, rut } = req.query;
    const mascotas = await leerMascotas();

    if (nombre) {
      const mascota = mascotas.find(
        m => m.nombre.toLowerCase() === String(nombre).toLowerCase()
      );
      if (!mascota) {
        return res.status(404).json({ error: `No se encontró una mascota con el nombre "${nombre}"` });
      }
      return res.json(mascota);
    }

    if (rut) {
      if (!validarRutFormato(rut)) {
        return res.status(400).json({ error: 'El RUT ingresado no tiene un formato válido' });
      }
      const rutBuscado = normalizarRut(rut);
      const resultado = mascotas.filter(m => normalizarRut(m.rut) === rutBuscado);
      return res.json(resultado);
    }

    return res.json(mascotas);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno al obtener las mascotas' });
  }
});

// ---------- POST ----------
// POST /api/mascotas   body: { nombre, rut }
app.post('/api/mascotas', async (req, res) => {
  try {
    const { nombre, rut } = req.body;

    if (!nombre || !rut) {
      return res.status(400).json({ error: 'Debe indicar "nombre" y "rut" en el cuerpo de la petición' });
    }
    if (typeof nombre !== 'string' || nombre.trim().length === 0) {
      return res.status(400).json({ error: 'El nombre de la mascota no es válido' });
    }
    if (!validarRutFormato(rut)) {
      return res.status(400).json({ error: 'El RUT ingresado no tiene un formato válido' });
    }

    const mascotas = await leerMascotas();

    const yaExiste = mascotas.some(
      m => m.nombre.toLowerCase() === nombre.trim().toLowerCase()
    );
    if (yaExiste) {
      return res.status(409).json({ error: `Ya existe una mascota registrada con el nombre "${nombre}"` });
    }

    const nuevaMascota = { nombre: nombre.trim(), rut: normalizarRut(rut) };
    mascotas.push(nuevaMascota);
    await guardarMascotas(mascotas);

    return res.status(201).json(nuevaMascota);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno al registrar la mascota' });
  }
});

// ---------- DELETE ----------
// DELETE /api/mascotas?nombre=X  -> elimina la mascota con ese nombre
// DELETE /api/mascotas?rut=Y     -> elimina todas las mascotas de ese rut
app.delete('/api/mascotas', async (req, res) => {
  try {
    const { nombre, rut } = req.query;

    if (!nombre && !rut) {
      return res.status(400).json({ error: 'Debe indicar el parámetro "nombre" o "rut" para eliminar' });
    }

    const mascotas = await leerMascotas();

    if (nombre) {
      const index = mascotas.findIndex(
        m => m.nombre.toLowerCase() === String(nombre).toLowerCase()
      );
      if (index === -1) {
        return res.status(404).json({ error: `No se encontró una mascota con el nombre "${nombre}"` });
      }
      const [eliminada] = mascotas.splice(index, 1);
      await guardarMascotas(mascotas);
      return res.json({ mensaje: 'Mascota eliminada correctamente', mascota: eliminada });
    }

    if (rut) {
      if (!validarRutFormato(rut)) {
        return res.status(400).json({ error: 'El RUT ingresado no tiene un formato válido' });
      }
      const rutBuscado = normalizarRut(rut);
      const restantes = mascotas.filter(m => normalizarRut(m.rut) !== rutBuscado);
      const eliminadas = mascotas.length - restantes.length;

      if (eliminadas === 0) {
        return res.status(404).json({ error: `No se encontraron mascotas asociadas al RUT "${rut}"` });
      }

      await guardarMascotas(restantes);
      return res.json({ mensaje: `${eliminadas} mascota(s) eliminada(s) correctamente` });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno al eliminar la mascota' });
  }
});

// ---------- Manejo de rutas no encontradas ----------
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
});

app.listen(PORT, () => {
  console.log(`Registro Civil de Mascotas corriendo en http://localhost:${PORT}`);
});
