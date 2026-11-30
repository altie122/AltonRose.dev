'use client';

import {CircleArrowDown} from 'lucide-react';
import {useTime, useTransform, motion, useReducedMotion} from 'motion/react';

export function ScrollHint() {
    const shouldReduceMotion = useReducedMotion();
    const distance = 10;
    const time = useTime();
    const y = useTransform(() => Math.sin(time.get() / 500) * distance);

    return (
        <motion.div className="h-[3vh]" style={{y: shouldReduceMotion ? 0 : y}}>
            <CircleArrowDown className="text-accent"/>
        </motion.div>
    );
}
