/**
 * Motion Tokens for 1Tiket Sky Journey v2.1
 * Prescribed in design-v2.md
 */

export const EASE = {
    standard:   [0.2, 0, 0, 1],
    emphasized: [0.3, 0, 0, 1],
    exit:       [0.4, 0, 1, 1],
    runway:     [0.55, 0, 1, 0.45], // Takeoff acceleration
    liftOff:    [0.16, 1, 0.3, 1],
};

export const SPRING = {
    snappy: { type: 'spring', stiffness: 520, damping: 34 },
    soft:   { type: 'spring', stiffness: 240, damping: 26 },
    settle: { type: 'spring', stiffness: 380, damping: 22, mass: 0.8 },
};

export const DUR = {
    instant: 0.08,
    fast: 0.15,
    base: 0.22,
    slow: 0.35,
    signature: 0.6,
};

export const stagger = (i, step = 0.035, cap = 8) => Math.min(i, cap) * step;

