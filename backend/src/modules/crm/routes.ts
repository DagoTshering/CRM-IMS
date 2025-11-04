import { Router } from 'express';
import { prisma } from '../../config/prisma.ts';
import { authenticate } from '../../middleware/auth.ts';

const router = Router();
router.use(authenticate);

const toLeadStatus = (value: any): 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'LOST' | 'WON' | 'OPPORTUNITY' | 'CONVERTED' => {
	const v = String(value || 'NEW').toUpperCase();
	switch (v) {
		case 'NEW': return 'NEW';
		case 'CONTACTED': return 'CONTACTED';
		case 'QUALIFIED': return 'QUALIFIED';
		case 'OPPORTUNITY': return 'OPPORTUNITY';
		case 'WON': return 'WON';
		case 'CONVERTED': return 'CONVERTED';
		case 'LOST': return 'LOST';
		default: return 'NEW';
	}
};

const toLeadSource = (value: any): 'REFERRAL' | 'WEBSITE' | 'CAMPAIGN' | 'COLD_CALL' | null => {
	if (!value) return null;
	const v = String(value).toUpperCase();
	switch (v) {
		case 'REFERRAL': return 'REFERRAL';
		case 'WEBSITE': return 'WEBSITE';
		case 'CAMPAIGN': return 'CAMPAIGN';
		case 'COLD_CALL': return 'COLD_CALL';
		default: return null;
	}
};

const toPipelineStage = (value: any): 'QUALIFY' | 'DISCOVERY' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED' => {
	const v = String(value || '').toUpperCase();
	switch (v) {
		case 'DISCOVERY': return 'DISCOVERY';
		case 'PROPOSAL': return 'PROPOSAL';
		case 'NEGOTIATION': return 'NEGOTIATION';
		case 'CLOSED': return 'CLOSED';
		default: return 'QUALIFY';
	}
};

function pickCustomerPayload(body: any) {
	return {
		name: body.name ?? body.title,
		email: body.email ?? undefined,
		phone: body.phone ?? undefined,
		address: body.address ?? undefined,
		notes: body.notes ?? undefined,
		companyName: body.companyName ?? undefined,
		city: body.city ?? undefined,
		country: body.country ?? undefined,
		industryType: body.industryType ?? undefined,
	};
}

router.get('/customers', async (_req, res) => {
	const customers = await prisma.customer.findMany({ orderBy: { createdAt: 'desc' } });
	res.json(customers);
});
router.post('/customers', async (req, res) => {
	const data = pickCustomerPayload(req.body);
	const customer = await prisma.customer.create({ data });
	res.status(201).json(customer);
});
router.put('/customers/:id', async (req, res) => {
	const data = pickCustomerPayload(req.body);
	const customer = await prisma.customer.update({ where: { id: req.params.id }, data });
	res.json(customer);
});
router.delete('/customers/:id', async (req, res) => {
	await prisma.customer.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

router.get('/leads', async (_req, res) => {
	const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, include: { customer: true } });
	res.json(leads);
});
router.post('/leads', async (req, res) => {
	const body = req.body || {};
	const data = {
		title: body.title || body.name || 'Lead',
		name: body.name ?? body.title ?? null,
		email: body.email ?? null,
		phone: body.phone ?? null,
		companyName: body.companyName ?? null,
		source: toLeadSource(body.source),
		status: toLeadStatus(body.status) as any,
		value: body.value != null ? Number(body.value) : undefined,
		expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : undefined,
		notes: body.notes ?? undefined,
		assignedToId: body.assignedToId ?? undefined,
		customerId: body.customerId ?? undefined,
		stage: toPipelineStage(body.stage),
	};
	const lead = await prisma.lead.create({ data });
	res.status(201).json(lead);
});
router.put('/leads/:id', async (req, res) => {
	const body = req.body || {};
	const data: any = {};
	if (body.title || body.name) { data.title = body.title || body.name; data.name = body.name || body.title; }
	if (body.email !== undefined) data.email = body.email;
	if (body.phone !== undefined) data.phone = body.phone;
	if (body.companyName !== undefined) data.companyName = body.companyName;
	if (body.source !== undefined) data.source = toLeadSource(body.source);
	if (body.status !== undefined) data.status = toLeadStatus(body.status);
	if (body.stage !== undefined) data.stage = toPipelineStage(body.stage);
	if (body.value !== undefined && body.value !== null) data.value = Number(body.value);
	if (body.expectedCloseDate !== undefined) data.expectedCloseDate = body.expectedCloseDate ? new Date(body.expectedCloseDate) : null;
	if (body.notes !== undefined) data.notes = body.notes;
	if (body.customerId !== undefined) data.customerId = body.customerId || null;
	if (body.assignedToId !== undefined) data.assignedToId = body.assignedToId || null;
	if (body.notifiedPm !== undefined) data.notifiedPm = !!body.notifiedPm;
	const lead = await prisma.lead.update({ where: { id: req.params.id }, data });
	res.json(lead);
});
router.delete('/leads/:id', async (req, res) => {
	await prisma.lead.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

router.post('/leads/:id/convert', async (req, res) => {
	const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
	if (!lead) return res.status(404).json({ message: 'Lead not found' });
	const customer = await prisma.customer.create({ data: { name: lead.name || lead.title, email: lead.email ?? undefined, phone: lead.phone ?? undefined, companyName: lead.companyName ?? undefined } });
	await prisma.lead.update({ where: { id: lead.id }, data: { status: 'CONVERTED', customerId: customer.id, notifiedPm: true } });
	// TODO: hook notifications service here
	res.json({ message: 'Converted and PM notified', customer });
});

router.post('/leads/notify-project-managers', async (_req, res) => {
	const wonLeads = await prisma.lead.findMany({ where: { status: 'WON', notifiedPm: false } });
	const results: any[] = [];
	for (const l of wonLeads) {
		const customer = await prisma.customer.create({ data: { name: l.name || l.title, email: l.email ?? undefined, phone: l.phone ?? undefined, companyName: l.companyName ?? undefined } });
		await prisma.lead.update({ where: { id: l.id }, data: { status: 'CONVERTED', customerId: customer.id, notifiedPm: true } });
		results.push({ leadId: l.id, customerId: customer.id });
	}
	// TODO: actually notify PMs via WebSocket/email
	res.json({ converted: results.length, items: results });
});

router.get('/projects', async (_req, res) => {
	const projects = await prisma.project.findMany({ 
		include: { 
			milestones: { orderBy: { createdAt: 'asc' } }, 
			allocations: true,
			opportunity: true
		} 
	});
	res.json(projects);
});
router.post('/projects', async (req, res) => {
	const project = await prisma.project.create({ data: req.body });
	res.status(201).json(project);
});
router.put('/projects/:id', async (req, res) => {
	const project = await prisma.project.update({ where: { id: req.params.id }, data: req.body });
	res.json(project);
});
router.delete('/projects/:id', async (req, res) => {
	await prisma.project.delete({ where: { id: req.params.id } });
	res.status(204).send();
});

router.post('/projects/:id/milestones', async (req, res) => {
	const body = req.body || {};
	const data = {
		title: body.title,
		dueDate: body.dueDate ? new Date(body.dueDate + 'T00:00:00.000Z') : null,
		projectId: req.params.id,
	};
	const milestone = await prisma.milestone.create({ data });
	res.status(201).json(milestone);
});

export default router;


