"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { LogIn, UserRoundCheck, KeyRound } from "lucide-react";

interface LandingAndAuthProps {
  onDirectLogin?: () => void;
  apiBaseUrl?: string;
}

export default function LandingAndAuth({ 
  onDirectLogin, 
  apiBaseUrl = "/api" 
}: LandingAndAuthProps) {
  const authCardRef = useRef<HTMLDivElement>(null);
  
  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Signup form state
  const [signupForm, setSignupForm] = useState({
    manufacturerName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupErrors, setSignupErrors] = useState<Record<string, string>>({});

  // Form validation
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateSignupForm = () => {
    const errors: Record<string, string> = {};
    
    if (!signupForm.manufacturerName.trim()) {
      errors.manufacturerName = "Manufacturer name is required";
    }
    
    if (!signupForm.email.trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(signupForm.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    if (!signupForm.password) {
      errors.password = "Password is required";
    } else if (signupForm.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    
    if (signupForm.password !== signupForm.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    
    return errors;
  };

  // Scroll to auth card
  const scrollToAuth = () => {
    if (onDirectLogin) {
      onDirectLogin();
      return;
    }
    
    authCardRef.current?.scrollIntoView({ 
      behavior: "smooth",
      block: "center"
    });
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    
    try {
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Store JWT token
      localStorage.setItem("auth-token", data.token);
      
      toast.success("Login successful! Redirecting...");
      
      // Redirect to dashboard
      setTimeout(() => {
        if (typeof window !== "undefined") {
          window.location.href = "/dashboard";
        }
      }, 1000);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Login failed";
      setLoginError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  // Signup handler
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateSignupForm();
    setSignupErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the errors above");
      return;
    }
    
    setSignupLoading(true);
    
    try {
      const response = await fetch(`${apiBaseUrl}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          manufacturerName: signupForm.manufacturerName,
          email: signupForm.email,
          password: signupForm.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.field) {
          setSignupErrors({ [data.field]: data.message });
        }
        throw new Error(data.message || "Signup failed");
      }

      // Store JWT token
      localStorage.setItem("auth-token", data.token);
      
      toast.success("Account created successfully! Redirecting...");
      
      // Redirect to dashboard
      setTimeout(() => {
        if (typeof window !== "undefined") {
          window.location.href = "/dashboard";
        }
      }, 1000);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Signup failed";
      toast.error(errorMessage);
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-card">
      {/* Hero Section */}
      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        {/* Background texture overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background to-card/60" />
        
        <div className="relative z-10 max-w-4xl">
          {/* Main heading with fade-in animation */}
          <motion.h1 
            className="font-heading text-6xl font-bold tracking-tight text-foreground md:text-8xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            FALQON
          </motion.h1>
          
          {/* Subtitle with delayed fade-in */}
          <motion.p 
            className="mt-6 text-xl text-muted-foreground md:text-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            Quantum-Powered Fleet Optimization
          </motion.p>
          
          {/* Feature chips */}
          <motion.div 
            className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            {[
              "Quantum Route Planning",
              "Real-Time Tracking", 
              "Perishable Goods Priority",
              "AI Analytics"
            ].map((feature, index) => (
              <div
                key={index}
                className="rounded-full bg-secondary/50 px-4 py-2 text-sm font-medium text-secondary-foreground backdrop-blur-sm"
              >
                {feature}
              </div>
            ))}
          </motion.div>
          
          {/* CTA Button */}
          <motion.button
            onClick={scrollToAuth}
            className="mt-16 rounded-full bg-gradient-to-r from-primary to-accent px-12 py-4 text-lg font-semibold text-primary-foreground shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            Get Started
          </motion.button>
        </div>
      </div>

      {/* Auth Card Section */}
      <div className="flex min-h-screen items-center justify-center px-6 py-20">
        <div 
          ref={authCardRef}
          className="w-full max-w-4xl rounded-2xl bg-card border border-border/50 shadow-2xl"
        >
          <div className="grid md:grid-cols-2">
            {/* Login Column */}
            <div className="p-8 md:p-12">
              <div className="mx-auto max-w-sm">
                <h2 className="font-heading text-2xl font-bold text-card-foreground">
                  Welcome Back
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Sign in to your account
                </p>
                
                {loginError && (
                  <div className="mt-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                    {loginError}
                  </div>
                )}
                
                <form onSubmit={handleLogin} className="mt-6 space-y-6">
                  <div>
                    <label htmlFor="login-email" className="sr-only">
                      Email
                    </label>
                    <div className="relative">
                      <LogIn className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="login-email"
                        type="email"
                        required
                        value={loginForm.email}
                        onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full rounded-lg bg-input border border-border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder="Email address"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="login-password" className="sr-only">
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="login-password"
                        type="password"
                        required
                        value={loginForm.password}
                        onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full rounded-lg bg-input border border-border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder="Password"
                      />
                    </div>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full rounded-full bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-card disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loginLoading ? "Signing in..." : "Sign In"}
                  </button>
                  
                  <div className="text-center">
                    <button
                      type="button"
                      className="text-sm text-primary hover:text-primary/80 focus:outline-none focus:underline"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Divider */}
            <div className="hidden md:block">
              <div className="h-full w-px bg-border/50" />
            </div>
            <div className="md:hidden">
              <div className="h-px w-full bg-border/50" />
            </div>

            {/* Signup Column */}
            <div className="p-8 md:p-12">
              <div className="mx-auto max-w-sm">
                <h2 className="font-heading text-2xl font-bold text-card-foreground">
                  Create Account
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start optimizing your fleet today
                </p>
                
                <form onSubmit={handleSignup} className="mt-6 space-y-6">
                  <div>
                    <label htmlFor="signup-manufacturer" className="sr-only">
                      Manufacturer Name
                    </label>
                    <div className="relative">
                      <UserRoundCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="signup-manufacturer"
                        type="text"
                        required
                        value={signupForm.manufacturerName}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, manufacturerName: e.target.value }))}
                        className={`w-full rounded-lg bg-input border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring ${
                          signupErrors.manufacturerName ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Manufacturer name"
                      />
                    </div>
                    {signupErrors.manufacturerName && (
                      <p className="mt-1 text-xs text-destructive">{signupErrors.manufacturerName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="signup-email" className="sr-only">
                      Email
                    </label>
                    <div className="relative">
                      <LogIn className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="signup-email"
                        type="email"
                        required
                        value={signupForm.email}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, email: e.target.value }))}
                        className={`w-full rounded-lg bg-input border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring ${
                          signupErrors.email ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Email address"
                      />
                    </div>
                    {signupErrors.email && (
                      <p className="mt-1 text-xs text-destructive">{signupErrors.email}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="signup-password" className="sr-only">
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="signup-password"
                        type="password"
                        required
                        value={signupForm.password}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, password: e.target.value }))}
                        className={`w-full rounded-lg bg-input border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring ${
                          signupErrors.password ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Password"
                      />
                    </div>
                    {signupErrors.password && (
                      <p className="mt-1 text-xs text-destructive">{signupErrors.password}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="signup-confirm-password" className="sr-only">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="signup-confirm-password"
                        type="password"
                        required
                        value={signupForm.confirmPassword}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className={`w-full rounded-lg bg-input border pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring ${
                          signupErrors.confirmPassword ? 'border-destructive' : 'border-border'
                        }`}
                        placeholder="Confirm password"
                      />
                    </div>
                    {signupErrors.confirmPassword && (
                      <p className="mt-1 text-xs text-destructive">{signupErrors.confirmPassword}</p>
                    )}
                  </div>
                  
                  <button
                    type="submit"
                    disabled={signupLoading}
                    className="w-full rounded-full bg-gradient-to-r from-primary to-accent py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-card disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {signupLoading ? "Creating account..." : "Create Account"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}