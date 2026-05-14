import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Mail, Lock, User, Eye, EyeOff, Sparkles } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import toast from 'react-hot-toast';
import './AuthModal.css';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['guest', 'host']).default('guest'),
});

export default function AuthModal() {
  const { authModalTab, closeAuthModal, openAuthModal } = useUIStore();
  const { login, register } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const isLogin = authModalTab === 'login';

  const schema = isLogin ? loginSchema : registerSchema;
  const { register: formReg, handleSubmit, formState: { errors }, reset } = useForm({ resolver: zodResolver(schema) });

  const switchTab = (tab) => { reset(); openAuthModal(tab); };

  const onSubmit = async (data) => {
    setLoading(true);
    const result = isLogin ? await login(data) : await register(data);
    setLoading(false);
    if (result.success) {
      toast.success(isLogin ? 'Welcome back! 🎉' : 'Account created! 🎊');
      closeAuthModal();
    } else {
      toast.error(result.error);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <motion.div
      className="auth-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeAuthModal}
    >
      <motion.div
        className="auth-modal"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.96 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo">
            <Sparkles size={20} />
            <span>Stayvynix</span>
          </div>
          <button className="btn btn-icon btn-ghost" onClick={closeAuthModal}><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`auth-tab ${isLogin ? 'active' : ''}`} onClick={() => switchTab('login')}>
            Sign In
          </button>
          <button className={`auth-tab ${!isLogin ? 'active' : ''}`} onClick={() => switchTab('register')}>
            Create Account
          </button>
        </div>

        {/* Body */}
        <div className="auth-body">
          <h2 className="auth-title">
            {isLogin ? 'Welcome back 👋' : 'Join Stayvynix ✦'}
          </h2>
          <p className="auth-subtitle">
            {isLogin ? 'Sign in to access your bookings and travel circles.' : 'Start your journey to extraordinary stays.'}
          </p>

          {/* Google OAuth */}
          <button className="btn btn-secondary btn-full google-btn" onClick={handleGoogleLogin}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
            Continue with Google
          </button>

          <div className="divider-text"><span>or</span></div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            {!isLogin && (
              <div className="field-wrap">
                <label className="input-label">Full Name</label>
                <div className="input-icon-wrap">
                  <User size={16} className="input-icon" />
                  <input className={`input input-icon-pad ${errors.name ? 'input-error' : ''}`} placeholder="Your full name" {...formReg('name')} />
                </div>
                {errors.name && <p className="error-message">{errors.name.message}</p>}
              </div>
            )}

            <div className="field-wrap">
              <label className="input-label">Email</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input type="email" className={`input input-icon-pad ${errors.email ? 'input-error' : ''}`} placeholder="your@email.com" {...formReg('email')} />
              </div>
              {errors.email && <p className="error-message">{errors.email.message}</p>}
            </div>

            <div className="field-wrap">
              <label className="input-label">Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input type={showPass ? 'text' : 'password'} className={`input input-icon-pad input-icon-right-pad ${errors.password ? 'input-error' : ''}`} placeholder="••••••••" {...formReg('password')} />
                <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="error-message">{errors.password.message}</p>}
            </div>

            {!isLogin && (
              <div className="field-wrap">
                <label className="input-label">I want to</label>
                <div className="role-select">
                  <label className="role-option">
                    <input type="radio" value="guest" defaultChecked {...formReg('role')} />
                    <span>🧳 Travel & Book</span>
                  </label>
                  <label className="role-option">
                    <input type="radio" value="host" {...formReg('role')} />
                    <span>🏡 Host my place</span>
                  </label>
                </div>
              </div>
            )}

            {isLogin && (
              <div style={{ textAlign: 'right' }}>
                <button type="button" className="btn btn-ghost btn-sm" style={{ fontSize: 13, padding: '4px 0', color: 'var(--color-primary)' }}>
                  Forgot password?
                </button>
              </div>
            )}

            <motion.button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? <span className="loader-ring" style={{ width: 20, height: 20, borderWidth: 2 }} /> : isLogin ? 'Sign In' : 'Create Account'}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
