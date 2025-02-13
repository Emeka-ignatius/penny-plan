import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Penny Plan',
		short_name: 'Penny Plan',
		description: 'Track and manage your expenses easily',
		start_url: '/',
		display: 'standalone',
		background_color: '#ffffff',
		theme_color: '"#000000',
		icons: [
			{
				src: '/assets/penny-plan-trans.png',
				sizes: 'any',
				type: 'image/png',
			},
			{
				src: '/assets/penny-plan-trans.png',
				sizes: 'any',
				type: 'image/png',
			},
		],
	};
}
