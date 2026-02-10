import { motion } from "framer-motion";

const FloatingShip = ({ delay = 0, x = 0, y = 0, scale = 1, duration = 20 }) => {
    return (
        <motion.div
            className="absolute z-0 pointer-events-none opacity-80"
            initial={{ x: -100, y: y, rotate: 90, scale: scale }}
            animate={{
                x: ["-10vw", "110vw"],
                y: [y, y + 50, y - 50, y],
                rotate: [90, 95, 85, 90]
            }}
            transition={{
                duration: duration,
                repeat: Infinity,
                delay: delay,
                ease: "linear"
            }}
        >
            {/* Simple Rocket SVG */}
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg text-indigo-400">
                <path d="M12 2.5C12 2.5 15.5 8 15.5 8C19.5 8.5 21.5 10 21.5 10C21.5 15 19 18 19 18L12 21.5L5 18C5 18 2.5 15 2.5 10C2.5 10 4.5 8.5 8.5 8C8.5 8 12 2.5 12 2.5Z" fill="currentColor" stroke="white" strokeWidth="1.5" />
                <circle cx="12" cy="11" r="3" fill="white" fillOpacity="0.3" />
                <path d="M12 21.5V23M7 19L5 21M17 19L19 21" stroke="orange" strokeWidth="2" strokeLinecap="round" />
            </svg>
        </motion.div>
    );
};

export default FloatingShip;
