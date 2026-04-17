"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Music, ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { authApi } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/ui/animated-background";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID_HERE";


export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
    setIsLoading(true);

    try {
      const user = await authApi.login(formData);
      localStorage.setItem("token", user.token || "");
      localStorage.setItem("user", JSON.stringify(user));

      const urlParams = new URLSearchParams(window.location.search);
      const redirect = urlParams.get('redirect');

      if (redirect === '/admin') {
        if (user.roles && user.roles.includes('admin')) {
          router.push('/admin');
        } else {
          router.push('/browse');
        }
      } else if (redirect) {
        router.push(redirect);
      } else {
        if (user.roles && user.roles.includes('admin')) {
          router.push('/admin');
        } else {
          router.push('/browse');
        }
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-slate-950">
      <AnimatedBackground />
      
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="glass-dark border-white/10 p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500" />
          
          {/* Logo & Header */}
          <div className="flex flex-col items-center mb-10">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
              className="w-20 h-20 mb-6 relative"
            >
              <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl animate-pulse" />
              <div className="relative w-full h-full bg-slate-900 rounded-2xl border border-white/10 flex items-center justify-center shadow-inner">
                <img src="/logo.png" alt="TuneTrek Logo" className="w-12 h-12 object-contain" />
              </div>
            </motion.div>
            
            <h1 className="text-3xl font-black text-white tracking-tight mb-2">Welcome Back</h1>
            <div className="flex items-center gap-2 text-white/50 text-sm">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Continue your musical journey</span>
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

          {/* Login Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/70 text-xs font-bold uppercase tracking-wider ml-1">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={onChange}
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-xl"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <Label htmlFor="password" title="password" className="text-white/70 text-xs font-bold uppercase tracking-wider">Password</Label>
                <Link href="#" className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-widest">Forgot?</Link>
              </div>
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

            <Button 
                className="w-full h-12 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]" 
                type="submit" 
                disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                </div>
              ) : "Sign In"}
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

                    const urlParams = new URLSearchParams(window.location.search);
                    const redirect = urlParams.get('redirect');

                    if (redirect === '/admin' && user.roles?.includes('admin')) {
                      router.push('/admin');
                    } else if (redirect) {
                      router.push(redirect);
                    } else if (user.roles?.includes('admin')) {
                      router.push('/admin');
                    } else {
                      router.push('/browse');
                    }
                  } catch (err: any) {
                    setError(err.message || "Google Login failed");
                    setIsLoading(false);
                  }
                }}
                onError={() => {
                  setError("Google Login Failed");
                }}
                theme="outline"
                shape="pill"
                size="large"
                logo_alignment="center"
              />
            </div>
          </GoogleOAuthProvider>

          {/* Register Link */}
          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-white/40">
              Don't have an account?{" "}
              <Link href="/register" className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors">
                Join the journey
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
