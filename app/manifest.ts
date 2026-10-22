import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Penny Plan',
		short_name: 'Penny Plan',
		description: 'Track and manage your expenses easily',
		start_url: '/',
		display: 'standalone',
		background_color: '#1E293B',
		theme_color: '#C2410C',
		icons: [
			{
				"src": '/icons/android-chrome-192x192.png',
				"sizes": "192x192",
				"type": 'image/png',
			},
			{
				"src": '/icons/android-chrome-512x512.png',
				"sizes": "512x512",
				"type": 'image/png',
			},
		],
	};
}
