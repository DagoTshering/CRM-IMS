import { Router } from 'express';
import { prisma } from '../../config/prisma.ts';
import { authenticate, authorize } from '../../middleware/auth.ts';
import type { AuthRequest } from '../../middleware/auth.ts';

const router = Router();
router.use(authenticate);

router.get('/assets', async (_req, res) => {
	const assets = await prisma.asset.findMany();
	res.json(assets);
});
router.post('/assets', authorize('INVENTORY_MANAGER','ADMIN'), async (req, res) => {
	const asset = await prisma.asset.create({ data: req.body });
	res.status(201).json(asset);
});
router.put('/assets/:id', authorize('INVENTORY_MANAGER','ADMIN'), async (req, res) => {
	const asset = await prisma.asset.update({ where: { id: req.params.id }, data: req.body });
	res.json(asset);
});
router.delete('/assets/:id', authorize('INVENTORY_MANAGER','ADMIN'), async (req, res) => {
	await prisma.asset.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

router.post('/projects/:projectId/asset-requests', authorize('PROJECT_MANAGER'), async (req: AuthRequest, res) => {
	const { projectId } = req.params;
	const { items } = req.body as { items: { assetId: string; quantity: number }[] };
	const request = await prisma.assetRequest.create({ data: { projectId, requesterId: req.user!.id, items: { create: items } } });
	res.status(201).json(request);
});

router.get('/asset-requests', authorize('INVENTORY_MANAGER','ADMIN'), async (_req, res) => {
	const requests = await prisma.assetRequest.findMany({ include: { items: true, project: true, requester: true } });
	res.json(requests);
});

router.post('/asset-requests/:id/approve', authorize('INVENTORY_MANAGER'), async (req, res) => {
	const id = req.params.id;
	const result = await prisma.$transaction(async (tx) => {
		const request = await tx.assetRequest.findUnique({ where: { id }, include: { items: true } });
		if (!request) throw new Error('Not found');
		if (request.status !== 'PENDING') throw new Error('Invalid state');
		for (const item of request.items) {
			const asset = await tx.asset.update({ where: { id: item.assetId }, data: { quantity: { decrement: item.quantity } } });
			if (asset.quantity < 0) throw new Error('Insufficient stock');
			await tx.allocation.create({ data: { projectId: request.projectId, assetId: item.assetId, quantity: item.quantity } });
		}
		return tx.assetRequest.update({ where: { id }, data: { status: 'APPROVED' } });
	});
	res.json(result);
});

router.post('/asset-requests/:id/reject', authorize('INVENTORY_MANAGER'), async (req, res) => {
	const id = req.params.id;
	const request = await prisma.assetRequest.update({ where: { id }, data: { status: 'REJECTED' } });
	res.json(request);
});

export default router;


