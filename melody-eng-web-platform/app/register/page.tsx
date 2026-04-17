"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Music, ArrowLeft, Loader2, Sparkles, UserPlus } from "lucide-react";
import { authApi } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID_HERE";


export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);

        try {
            const user = await authApi.register({
                username: formData.username,
                email: formData.email,
                password: formData.password,
            });
            localStorage.setItem("token", user.token || "");
            localStorage.setItem("user", JSON.stringify(user));
            router.push("/browse");
        } catch (err: any) {
            setError(err.message || "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-slate-950">
            <AnimatedBackground />

            {/* Decorative Blur Orbs */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />


            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 w-full max-w-lg my-10"
            >
                <Card className="glass-dark border-white/10 p-8 md:p-10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500" />

                    {/* Header */}
                    <div className="flex flex-col items-center mb-10">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                            className="w-16 h-16 mb-6 relative"
                        >
                            <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl animate-pulse" />
                            <div className="relative w-full h-full bg-slate-900 rounded-2xl border border-white/10 flex items-center justify-center shadow-inner">
                                <UserPlus className="w-8 h-8 text-emerald-400" />
                            </div>
                        </motion.div>

                        <h1 className="text-3xl font-black text-white tracking-tight mb-2">Create Account</h1>
                        <div className="flex items-center gap-2 text-white/50 text-sm">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Start your cosmic learning journey</span>
                        </div>
                    </div>

                    {/* Error Message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
                            >
                                <p className="text-sm text-red-400 font-medium text-center">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Register Form */}
                    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="username" className="text-white/70 text-xs font-bold uppercase tracking-wider ml-1">Username</Label>
                            <Input
                                id="username"
                                name="username"
                                type="text"
                                placeholder="cosmic_traveler"
                                value={formData.username}
                                onChange={onChange}
                                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-xl"
                                required
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="email" className="text-white/70 text-xs font-bold uppercase tracking-wider ml-1">Email Address</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="traveler@galaxy.com"
                                value={formData.email}
                                onChange={onChange}
                                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-xl"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" title="password" className="text-white/70 text-xs font-bold uppercase tracking-wider ml-1">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={onChange}
                                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-xl"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" title="confirmPassword" className="text-white/70 text-xs font-bold uppercase tracking-wider ml-1">Confirm</Label>
                            <Input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={onChange}
                                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-xl"
                                required
                            />
                        </div>

                        <Button
                            className="w-full h-12 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] md:col-span-2 mt-4"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Creating Account...</span>
                                </div>
                            ) : "Launch Journey"}
                        </Button>
                    </form>

                    {/* OR Separator */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/10" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase font-bold tracking-wider">
                            <span className="px-3 text-white/40" style={{ background: '#0f172a' }}>Or</span>
                        </div>
                    </div>

                    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                        <div className="flex justify-center w-full">
                            <GoogleLogin
                                onSuccess={async (credentialResponse) => {
                                    try {
                                        setIsLoading(true);
                                        setError("");
                                        if (!credentialResponse.credential) throw new Error("No credential received");
                                        
                                        const user = await authApi.googleLogin(credentialResponse.credential);
                                        localStorage.setItem("token", user.token || "");
                                        localStorage.setItem("user", JSON.stringify(user));
                                        router.push("/browse");
                                    } catch (err: any) {
                                        setError(err.message || "Google Registration failed");
                                        setIsLoading(false);
                                    }
                                }}
                                onError={() => {
                                    setError("Google Registration Failed");
                                }}
                                theme="outline"
                                shape="pill"
                                size="large"
                                logo_alignment="center"
                                text="signup_with"
                            />
                        </div>
                    </GoogleOAuthProvider>

                    {/* Login Link */}
                    <div className="mt-8 pt-8 border-t border-white/5 text-center">
                        <p className="text-sm text-white/40">
                            Already part of the crew?{" "}
                            <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors">
                                Log in
                            </Link>
                        </p>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
