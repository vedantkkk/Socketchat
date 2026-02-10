import React from 'react';
import { motion } from 'framer-motion';

const Avatar = ({ user, size = "md", selected = false }) => {
    const getSizeClasses = () => {
        switch (size) {
            case "xs": return "w-6 h-6 text-[10px]";
            case "sm": return "w-8 h-8 text-xs";
            case "lg": return "w-16 h-16 text-xl";
            case "xl": return "w-24 h-24 text-3xl";
            default: return "w-10 h-10 text-sm"; // md
        }
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.charAt(0).toUpperCase();
    };

    // Professional Gradients (Colorful but Premium)
    const getColor = (name) => {
        const gradients = [
            "bg-gradient-to-br from-blue-500 to-indigo-600 text-white",
            "bg-gradient-to-br from-emerald-500 to-teal-600 text-white",
            "bg-gradient-to-br from-orange-400 to-pink-600 text-white",
            "bg-gradient-to-br from-purple-500 to-violet-600 text-white",
            "bg-gradient-to-br from-cyan-500 to-blue-600 text-white",
            "bg-gradient-to-br from-rose-500 to-red-600 text-white",
        ];
        // If profilePic is a color/gradient class
        if (user?.profilePic && user.profilePic.startsWith("bg-")) {
            return `${user.profilePic} text-white`;
        }

        if (!name) return gradients[0];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return gradients[Math.abs(hash) % gradients.length];
    };

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className={`
                ${getSizeClasses()} 
                ${getColor(user?.username)} 
                rounded-full flex items-center justify-center 
                text-gray-700 font-bold shrink-0 overflow-hidden relative shadow-sm
                ${selected ? 'ring-2 ring-offset-2 ring-blue-400' : ''}
            `}
            title={user?.username}
        >
            {user?.profilePic && !user.profilePic.startsWith('bg-') ? (
                <img src={user.profilePic} alt={user.username} className="w-full h-full object-cover" />
            ) : (
                <span>{getInitials(user?.username)}</span>
            )}
        </motion.div>
    );
};

export default Avatar;
