import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/AuthContext';
import api from '../api/api';

interface LoginFormInputs {
  email: string;
  password: string;
}

export const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: LoginFormInputs) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      });
      const { token, user } = response.data;
      login(token, user);
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || 'Login failed. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 font-sans p-6 text-left">
      <div className="absolute inset-0 grid-pattern opacity-5 pointer-events-none"></div>
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-10 shadow-2xl relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-secondary/10 border border-secondary/30 items-center justify-center text-secondary mb-2">
            <span className="material-symbols-outlined text-4xl">admin_panel_settings</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CMS Administration</h1>
          <p className="text-slate-400 text-sm">Please log in to manage your content pages</p>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-lg text-red-400 text-sm flex items-start gap-3">
            <span className="material-symbols-outlined text-lg">warning</span>
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
            <input
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
              })}
              type="email"
              className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-sm focus:border-secondary outline-none transition-colors placeholder:text-slate-600"
              placeholder="admin@example.com"
            />
            {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
            <input
              {...register('password', { required: 'Password is required' })}
              type="password"
              className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-sm focus:border-secondary outline-none transition-colors placeholder:text-slate-600"
              placeholder="••••••••"
            />
            {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-secondary hover:bg-opacity-95 text-white font-bold rounded-lg text-sm tracking-widest uppercase transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {loading && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
            Secure Log In
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
