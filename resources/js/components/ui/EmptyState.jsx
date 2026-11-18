import React from 'react';
import Button from './Button';

export default function EmptyState({
    icon,
    title,
    description,
    actionLabel,
    onAction,
    className = '',
}) {
    return (
        <div className={`text-center py-12 px-6 max-w-md mx-auto font-sans ${className}`}>
            {icon && (
                <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center mx-auto mb-4 shadow-2xs">
                    {icon}
                </div>
            )}
            <h3 className="font-display text-lg sm:text-xl font-bold text-sky-950">
                {title}
            </h3>
            {description && (
                <p className="text-xs sm:text-sm text-cloud-600 mt-2 mb-6 leading-relaxed">
                    {description}
                </p>
            )}
            {actionLabel && onAction && (
                <Button variant="primary" size="md" onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
