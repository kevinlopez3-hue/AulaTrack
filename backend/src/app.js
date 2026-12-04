import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import estudiantesRoutes from './routes/estudiantes.routes.js';
import { requireAuth } from './middlewares/auth.middleware.js';
import { manejarErrores } from './middlewares/error.middleware.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));   
app.use(express.json());  


app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);                                
app.use('/api/estudiantes', requireAuth, estudiantesRoutes);     

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use(manejarErrores);                                         

export default app;