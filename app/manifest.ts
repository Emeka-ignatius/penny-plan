import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Penny Plan',
		short_name: 'Penny Plan',
		description: 'Track and manage your expenses easily',
		start_url: '/',
		display: 'standalone',
		background_color: '#fff',
		theme_color: '"#000',
		icons: [
			{
				src: '/assets/penny-plan-favicon.png',
				sizes: 'any',
				type: 'image/png',
			},
		],
	};
}
