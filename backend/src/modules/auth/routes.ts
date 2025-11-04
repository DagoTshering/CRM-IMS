import { Router } from 'express';
import { authenticateUser, createUser, getAllUsers, updateUserStatus } from './service.ts';
import { authenticate, authorize } from '../../middleware/auth.ts';
import type { AuthRequest } from '../../middleware/auth.ts';
import { z } from 'zod';

const router = Router();

router.post('/login', async (req, res) => {
	const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
	const parsed = schema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json(parsed.error.flatten());
	const result = await authenticateUser(parsed.data.email, parsed.data.password);
	if (!result) return res.status(401).json({ message: 'Invalid credentials' });
	res.json(result);
});

router.post('/users', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
	const schema = z.object({ email: z.string().email(), password: z.string().min(6), role: z.enum(['ADMIN','SALES_EXECUTIVE','PROJECT_MANAGER','INVENTORY_MANAGER']) });
	const parsed = schema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json(parsed.error.flatten());
	const user = await createUser(parsed.data.email, parsed.data.password, parsed.data.role);
	res.status(201).json({ id: user.id, email: user.email, role: user.role, createdAt: user.createdAt, isActive: true });
});

router.get('/users', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
	const users = await getAllUsers();
	// Add isActive: true for all users until migration is run
	const usersWithStatus = users.map(user => ({ ...user, isActive: true }));
	res.json(usersWithStatus);
});

router.put('/users/:id', authenticate, authorize('ADMIN'), async (req: AuthRequest, res) => {
	const schema = z.object({ isActive: z.boolean() });
	const parsed = schema.safeParse(req.body);
	if (!parsed.success) return res.status(400).json(parsed.error.flatten());
	
	const userId = req.params.id;
	const user = await updateUserStatus(userId, parsed.data.isActive);
	if (!user) return res.status(404).json({ message: 'User not found' });
	
	// For now, just return the user with isActive: true
	res.json({ id: user.id, email: user.email, role: user.role, isActive: true });
});

export default router;


