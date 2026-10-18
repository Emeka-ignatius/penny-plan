'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { Button } from '@/components/ui/button';


interface NavbarButtonProps {
    href: string;
    icon: React.ElementType; // Updated from ReactNode to React.ElementType
    title: string;
  }
  
export const NavbarButton = ({ href, icon: Icon, title }: NavbarButtonProps) => {
	const pathname = usePathname();
	return (
		<Button
			className='justify-start rounded-xl'
			asChild
			variant={pathname.startsWith(href) ? 'default' : 'ghost'}
		>
			<Link
				href={href}
				className='shrink-0 whitespace-nowrap'
			>
				<div className='mr-2 h-4 w-4 shrink-0'>
                    <Icon/>
                    </div>
				{title}
			</Link>
		</Button>
	);
};
