import { motion } from "framer-motion";

const AnimatedBackground = () => {
    return (
        <div className="fixed inset-0 overflow-hidden -z-10 bg-slate-50">
            {/* Gradient Blobs */}
            <motion.div
                animate={{
                    x: [0, 100, 0],
                    y: [0, -50, 0],
                    scale: [1, 1.2, 1],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-purple-300/30 rounded-full blur-[100px]"
            />
            <motion.div
                animate={{
                    x: [0, -100, 0],
                    y: [0, 50, 0],
                    scale: [1, 1.1, 1],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-blue-300/30 rounded-full blur-[100px]"
            />

            {/* Floating Shapes */}
            {[...Array(5)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                        opacity: [0.3, 0.6, 0.3],
                        scale: [1, 1.5, 1],
                        y: [0, -100, 0],
                        rotate: [0, 180, 360],
                    }}
                    transition={{
                        duration: 10 + i * 2,
                        repeat: Infinity,
                        delay: i * 2,
                        ease: "easeInOut",
                    }}
                    className={`absolute rounded-xl border border-slate-300/50 backdrop-blur-sm
                        ${i % 2 === 0 ? 'bg-indigo-500/10' : 'bg-purple-500/10'}
                    `}
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        width: `${30 + Math.random() * 50}px`,
                        height: `${30 + Math.random() * 50}px`,
                    }}
                />
            ))}
        </div>
    );
};

export default AnimatedBackground;
