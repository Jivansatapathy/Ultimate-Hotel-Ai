import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sparkles, Loader2, Mail, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '', name: '' });
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (isLogin) {
                await login({ email: formData.email, password: formData.password });
                toast.success('Welcome back!');
            } else {
                // In a real app, you'd call register here. 
                // For now, let's just mock a registration success and then login.
                // await api.register(formData);
                toast.success('Account created! Please log in.');
                setIsLogin(true);
                setIsLoading(false);
                return;
            }
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'Authentication failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-gold blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-navy blur-[120px]" />
            </div>

            <div className="w-full max-w-md space-y-8 glass-card p-8 border-white/10 z-10 animate-fade-in">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl gradient-gold shadow-gold mb-6">
                        <Sparkles className="h-8 w-8 text-accent-foreground" />
                    </div>
                    <h1 className="text-3xl font-heading font-bold text-foreground">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {isLogin 
                            ? 'Manage your hotel revenue with AI' 
                            : 'Start boosting your hotel revenue today'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                    {!isLogin && (
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="John Doe"
                                    required
                                    className="pl-10 bg-muted/30 border-white/10 focus:border-gold/50"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="email"
                                placeholder="name@hotel.com"
                                required
                                className="pl-10 bg-muted/30 border-white/10 focus:border-gold/50"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="password"
                                placeholder="••••••••"
                                required
                                className="pl-10 bg-muted/30 border-white/10 focus:border-gold/50"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <Button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full gradient-gold text-accent-foreground font-bold py-6 shadow-gold hover:opacity-90 transition-all mt-4"
                    >
                        {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            isLogin ? 'Sign In to Dashboard' : 'Join as Manager'
                        )}
                    </Button>
                </form>

                <div className="text-center mt-6">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm font-medium text-gold hover:underline transition-all"
                    >
                        {isLogin 
                            ? "Don't have an account? Create one" 
                            : "Already have an account? Sign in"}
                    </button>
                    
                    <div className="mt-8 flex items-center justify-center gap-4 grayscale opacity-50">
                        <div className="h-px w-8 bg-white/10" />
                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Trusted by Top Hotels</span>
                        <div className="h-px w-8 bg-white/10" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
