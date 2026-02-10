import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../lib/axios";
import AvatarSelector from "../components/AvatarSelector";
import Avatar from "../components/Avatar";
import ThreeDCard from "../components/ThreeDCard";
import AnimatedBackground from "../components/AnimatedBackground";
import CustomCursor from "../components/CustomCursor";

const Signup = () => {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        profilePic: "",
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAvatarSelect = (colorClass) => {
        setFormData({ ...formData, profilePic: colorClass });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post("/auth/register", formData);
            localStorage.setItem("userInfo", JSON.stringify(data));
            navigate("/chat");
        } catch (error) {
            alert(error.response?.data?.message || "Signup Failed");
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.6,
                ease: "easeOut",
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans">
            <AnimatedBackground />
            <CustomCursor />

            <ThreeDCard className="w-full max-w-md">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="bg-white/95 rounded-2xl shadow-2xl border border-white/50 overflow-hidden"
                >
                    <div className="p-8">
                        <motion.div variants={itemVariants} className="text-center mb-8">
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-violet-600">
                                Create Account
                            </h2>
                            <p className="text-slate-500 text-sm mt-2">Get started with your free account</p>
                        </motion.div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <motion.div variants={itemVariants} className="flex flex-col items-center mb-6">
                                <div className="relative group">
                                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-violet-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                                    <div className="relative">
                                        <Avatar
                                            user={{
                                                username: formData.username || "User",
                                                profilePic: formData.profilePic
                                            }}
                                            size="xl"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 mt-3 font-medium tracking-wide">AVATAR PREVIEW</p>
                            </motion.div>

                            <motion.div variants={itemVariants}>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">Select Theme</label>
                                <AvatarSelector onSelect={handleAvatarSelect} />
                            </motion.div>

                            <motion.div variants={itemVariants} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1 ml-1">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-sm hover:bg-white"
                                        placeholder="johndoe"
                                        value={formData.username}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-sm hover:bg-white"
                                        placeholder="name@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1 ml-1">Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-sm hover:bg-white"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </motion.div>

                            <motion.button
                                variants={itemVariants}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center mt-6"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    "Create Account"
                                )}
                            </motion.button>
                        </form>

                        <motion.div variants={itemVariants} className="mt-8 text-center">
                            <p className="text-slate-500 text-sm">
                                Already have an account?{" "}
                                <Link to="/login" className="text-violet-600 font-bold hover:text-violet-700 hover:underline">
                                    Sign in
                                </Link>
                            </p>
                        </motion.div>
                    </div>
                </motion.div>
            </ThreeDCard>
        </div>
    );
};

export default Signup;
