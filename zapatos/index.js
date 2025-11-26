const express = require('express'); // Importa el paquete express para crear el servidor y manejar rutas
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Zapato = require('/models/Zapato');
const app = express(); // Crea la instancia de la aplicación Express
const PORT = process.env.PORT || 3000; // Define el puerto: usa la variable de entorno PORT o 3000 por defecto


dotenv.config();


app.use(express.json()); // Middleware: permite que Express parsee cuerpos JSON en las peticiones
app.use(cors());


async function start(){
  try{
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB Atlas');
    app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
  }catch(err){
    console.error('Error conectando a MongoDB:', err.message);
    process.exit(1);
  };
}

start();

// Endpoint para crear un zapato
app.post('/zapatos', async (req, res) => {
  try {
    const { brand, model, size, color, price } = req.body;
    const stock = typeof req.body.stock === 'number' ? req.body.stock : 0;
    const tags  = Array.isArray(req.body.tags) ? req.body.tags : [];

    const nuevo = await Zapato.create({ brand, model, size, color, price, stock, tags });

    return res.status(201).json({ ok: true, data: nuevo });

  } catch (error) {
    return res.status(400).json({ ok: false, error: error.message });
  }
});

// Endpoint para obtener un zapato por su ID
app.get('/zapatos', async (req, res) => {
  try {
    const { brand, model, color, size, minPrice, maxPrice } = req.query;
    const q = {};
    if (brand) q.brand = new RegExp(`^${brand}`, 'i');
    if (model) q.model = new RegExp(model, 'i');
    if (color) q.color = new RegExp(color, 'i');
    if (size)  q.size  = Number(size);
    if (minPrice || maxPrice) q.price = {};
    if (minPrice) q.price.$gte = Number(minPrice);
    if (maxPrice) q.price.$lte = Number(maxPrice);

    const items = await Zapato.find(q).sort({ createdAt: -1 }).limit(100);
    return res.json({ ok: true, data: items });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/zapatos/:id', async (req, res) => {
  try {
    const item = await Zapato.findById(req.params.id);
    if (!item) return res.status(404).json({ ok:false, error:'No encontrado' });
    return res.json({ ok:true, data:item });
  } catch (error) {
    return res.status(400).json({ ok:false, error:error.message });
  }
});

app.put('/zapatos/:id', async (req, res) => {
  try {
    const update = req.body;
    const item = await Zapato.findByIdAndUpdate(req.params.id, update, { new:true, runValidators:true });
    if (!item) return res.status(404).json({ ok:false, error:'No encontrado' });
    return res.json({ ok:true, data:item });
  } catch (error) {
    return res.status(400).json({ ok:false, error:error.message });
  }
});

app.delete('/zapatos/:id', async (req, res) => {
  try {
    const item = await Zapato.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ ok:false, error:'No encontrado' });
    return res.json({ ok:true, data:item });
  } catch (error) {
    return res.status(400).json({ ok:false, error:error.message });
  }
});

