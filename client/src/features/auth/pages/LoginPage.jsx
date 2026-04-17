import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../../store/useAuthStore';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function LoginPage() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const { email, password } = formData;

    const navigate = useNavigate();
    const { user, isLoading, isError, isSuccess, message, login, reset } = useAuthStore();

    useEffect(() => {
        if (isError) {
            alert(message);
        }

        if (isSuccess || user) {
            navigate('/');
        }

        return () => {
            reset();
        };
    }, [user, isError, isSuccess, message, navigate, reset]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        login({ email, password });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#121212] to-black flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-scale-in">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-16 h-16 bg-[#1DB954] rounded-full flex items-center justify-center shadow-2xl">
                            <span className="text-4xl">🎵</span>
                        </div>
                    </div>
                    <h1 className="text-5xl font-bold text-white mb-2">MelodyEng</h1>
                    <p className="text-[#b3b3b3] text-lg">Learn English through Music</p>
                </div>

                {/* Login Form */}
                <div className="bg-black rounded-lg p-8 shadow-2xl border border-[#282828]">
                    <h2 className="text-2xl font-bold text-white mb-6 text-center">Log in to MelodyEng</h2>

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-white font-semibold">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={onChange}
                                className="bg-[#121212] border-[#282828] text-white h-12 focus:border-[#1DB954] focus:ring-[#1DB954]"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-white font-semibold">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={onChange}
                                className="bg-[#121212] border-[#282828] text-white h-12 focus:border-[#1DB954] focus:ring-[#1DB954]"
                                required
                            />
                        </div>

                        <Button
                            className="w-full h-12 bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-base rounded-full mt-6 transform hover:scale-105 transition-all shadow-lg"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                                    Logging in...
                                </span>
                            ) : "Log In"}
                        </Button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-[#282828] text-center">
                        <p className="text-[#b3b3b3]">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-white hover:text-[#1DB954] font-semibold underline transition-colors">
                                Sign up for MelodyEng
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
