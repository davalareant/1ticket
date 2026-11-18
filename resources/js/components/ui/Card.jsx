import React from 'react';

export default function Card({
    children,
    className = '',
    elevation = 'card', // subtle, card, elevated, flat
    radius = 'lg', // sm (8px), md (12px), lg (20px)
    hoverable = false,
    onClick,
    onKeyDown,
    role,
    tabIndex,
    ...props
}) {
    const elevations = {
        flat: 'bg-cloud-0 border border-cloud-200',
        subtle: 'bg-cloud-0 border border-cloud-200 shadow-2xs',
        card: 'bg-cloud-0 border border-cloud-200 shadow-card',
        elevated: 'bg-cloud-0 border border-cloud-200 shadow-overlay',
    };

    const radiuses = {
        sm: 'rounded-lg',
        md: 'rounded-xl',
        lg: 'rounded-2xl',
    };

    const isClickable = Boolean(onClick);
    const hoverClass = (hoverable || isClickable)
        ? 'hover:border-sky-300 hover:shadow-overlay transition-all duration-150 cursor-pointer'
        : '';
    const focusClass = isClickable
        ? 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-600'
        : '';

    const handleKeyDown = (e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onClick(e);
        }
        if (onKeyDown) {
            onKeyDown(e);
        }
    };

    return (
        <div
            onClick={onClick}
            onKeyDown={isClickable ? handleKeyDown : onKeyDown}
            role={isClickable ? (role || 'button') : role}
            tabIndex={isClickable ? (tabIndex ?? 0) : tabIndex}
            className={`${elevations[elevation] || elevations.card} ${radiuses[radius] || radiuses.lg} ${hoverClass} ${focusClass} ${className}`.trim()}
            {...props}
        >
            {children}
        </div>
    );
}
