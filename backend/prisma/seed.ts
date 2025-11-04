import pkg from '@prisma/client';
import bcrypt from 'bcryptjs';

const { PrismaClient, Role } = pkg;
const prisma = new PrismaClient();

async function main() {
	const email = 'admin@new-edge-crm-ims.com';
	const password = 'admin123';
	const name = 'Admin';
	const hashed = await bcrypt.hash(password, 10);
	await prisma.user.upsert({
		where: { email },
		update: {},
		create: { email, password: hashed, name, role: Role.ADMIN },
	});
	console.log('Seeded admin user:', email);
}

main().finally(async () => prisma.$disconnect());


