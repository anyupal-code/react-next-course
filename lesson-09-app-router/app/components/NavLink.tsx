'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface NavLinkProps {
    href: string;
    children: ReactNode;
    /** Подсвечивать только при точном совпадении пути (нужно для "/") */
    exact?: boolean;
}

// Клиентский компонент: usePathname работает только в браузере,
// поэтому файл помечен 'use client'.
export default function NavLink({ href, children, exact = false }: NavLinkProps) {
    const pathname = usePathname();

    const isActive = exact
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

    return (
        <Link
            href={href}
            className={isActive ? 'nav-link active' : 'nav-link'}
            aria-current={isActive ? 'page' : undefined}
        >
            {children}
        </Link>
    );
}
