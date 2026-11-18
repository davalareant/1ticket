import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
    children,
    variant = 'primary', // primary, secondary, outline, ghost, danger
    size = 'md', // sm, md, lg
    loading = false,
    disabled = false,
    className = '',
    onClick,
    type = 'button',
    id,
    title,
    ...props
}) {
    const baseStyles = 'inline-flex items-center justify-center font-bold tracking-tight transition-all duration-150 select-none cursor-pointer focus-ring disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-sky-600 hover:bg-sky-700 text-white shadow-card active:scale-[0.98]',
        secondary: 'bg-sky-950 hover:bg-sky-900 text-white shadow-card active:scale-[0.98]',
        outline: 'bg-cloud-0 hover:bg-sky-25 text-sky-950 border border-cloud-300 shadow-2xs hover:shadow-xs active:scale-[0.98]',
        ghost: 'bg-transparent hover:bg-cloud-100 text-sky-950 active:scale-[0.98]',
        danger: 'bg-stop hover:bg-stop/90 text-white shadow-card active:scale-[0.98]',
    };

    const sizes = {
        sm: 'h-9 px-3.5 text-xs rounded-lg gap-1.5',
        md: 'h-11 px-5 text-xs sm:text-sm rounded-xl gap-2',
        lg: 'h-12 px-6 text-sm sm:text-base rounded-xl gap-2.5',
    };

    return (
        <button
            type={type}
            id={id}
            title={title}
            disabled={disabled || loading}
            onClick={onClick}
            className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
            {...props}
        >
            {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
            {children}
        </button>
    );
}
