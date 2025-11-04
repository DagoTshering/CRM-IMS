import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';

export interface AuthRequest extends Request {
	user?: { id: string; role: string; email: string };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
	const header = req.headers.authorization;
	if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
	const token = header.split(' ')[1];
	try {
		const payload = jwt.verify(token, env.jwtSecret) as any;
		req.user = { id: payload.id, role: payload.role, email: payload.email };
		return next();
	} catch {
		return res.status(401).json({ message: 'Invalid token' });
	}
};

export const authorize = (...roles: string[]) => {
	return (req: AuthRequest, res: Response, next: NextFunction) => {
		if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
		if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
		next();
	};
};


