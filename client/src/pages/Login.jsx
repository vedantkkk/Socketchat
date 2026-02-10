import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../lib/axios";
import ThreeDCard from "../components/ThreeDCard";
import SpaceBackground from "../components/SpaceBackground";
import FloatingShip from "../components/FloatingShip";
import CustomCursor from "../components/CustomCursor";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post("/auth/login", {
                email,
                password,
            });
            localStorage.setItem("userInfo", JSON.stringify(data));
            navigate("/chat");
        } catch (error) {
            alert("Invalid Credentials");
        } finally {
            setLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0, scale: 0.9 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: {
                duration: 0.5,
                ease: "easeOut"
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans">
            <SpaceBackground />
            <CustomCursor />

            {/* Background Ships */}
            <FloatingShip delay={0} y={100} scale={0.8} duration={25} />
            <FloatingShip delay={12} y={500} scale={1.2} duration={30} />
            <FloatingShip delay={5} y={300} scale={0.5} duration={35} />

            <ThreeDCard className="w-full max-w-md z-10">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="bg-slate-900/95 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden"
                >
                    <div className="p-8">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                                Welcome Pilot
                            </h2>
                            <p className="text-slate-400 text-sm mt-2">Sign in to access the command center</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1 ml-1">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all text-sm text-white placeholder-slate-500 hover:bg-slate-800"
                                    placeholder="pilot@cosmos.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1 ml-1">Password</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all text-sm text-white placeholder-slate-500 hover:bg-slate-800"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center mt-6"
                            >
                                {loading ? "Initiating Launch..." : "Board Ship"}
                            </motion.button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-slate-400 text-sm">
                                New recruit?{" "}
                                <Link to="/signup" className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline">
                                    Enlist here
                                </Link>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </ThreeDCard>
        </div>
    );
};

export default Login;
