import { motion } from "framer-motion";

const Background = ({ children }) => {
    return (
        <div className="relative min-h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Professional Mesh Gradient */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100/50 via-slate-50 to-slate-50 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-3xl pointer-events-none -translate-x-1/2 translate-y-1/2" />

            {/* Content Wrapper */}
            <div className="relative z-10 w-full h-full flex flex-col">
                {children}
            </div>
        </div>
    );
};

export default Background;
