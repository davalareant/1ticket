import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FastCloudPass({ isVisible = false, onAnimationComplete }) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    className="fixed inset-0 z-50 pointer-events-none flex flex-col justify-end"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onAnimationComplete={onAnimationComplete}
                >
                    {/* Fast Sky Veil */}
                    <div className="absolute inset-0 bg-sky-100/90 backdrop-blur-[2px]" />
                </motion.div>
            )}
        </AnimatePresence>
    );
}

