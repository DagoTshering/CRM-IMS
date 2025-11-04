import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from '../modules/auth/routes.ts';
import crmRoutes from '../modules/crm/routes.ts';
import imsRoutes from '../modules/ims/routes.ts';
import { env } from '../config/env.ts';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRoutes);
app.use('/crm', crmRoutes);
app.use('/ims', imsRoutes);

app.use((err: any, _req: any, res: any, _next: any) => {
	console.error(err);
	res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(env.port, () => {
	console.log('API running on http://localhost:' + env.port);
});


