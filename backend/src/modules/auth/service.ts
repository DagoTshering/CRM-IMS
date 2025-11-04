import { prisma } from '../../config/prisma.ts';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.ts';

export async function authenticateUser(email: string, password: string) {
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return null;
	const valid = await bcrypt.compare(password, user.password);
	if (!valid) return null;
	const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, env.jwtSecret, { expiresIn: '8h' });
	return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}

export async function createUser(email: string, password: string, role: any) {
	const hashed = await bcrypt.hash(password, 10);
	return prisma.user.create({ 
		data: { 
			email, 
			password: hashed, 
			name: email.split('@')[0], // Use email prefix as name
			role
		} 
	});
}

export async function getAllUsers() {
	return prisma.user.findMany({
		select: {
			id: true,
			email: true,
			role: true,
			createdAt: true
		},
		orderBy: { createdAt: 'desc' }
	});
}

export async function updateUserStatus(userId: string, isActive: boolean) {
	// For now, just return the user without updating isActive
	// This will be implemented after the migration
	return prisma.user.findUnique({
		where: { id: userId },
		select: {
			id: true,
			email: true,
			role: true
		}
	});
}


