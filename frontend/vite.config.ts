import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173,
		proxy: {
			'/auth': 'http://localhost:4000',
			'/crm': 'http://localhost:4000',
			'/ims': 'http://localhost:4000'
		}
	}
});


