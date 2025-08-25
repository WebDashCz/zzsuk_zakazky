import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  username: z.string().min(1, 'Uživatelské jméno je povinné'),
  password: z.string().min(1, 'Heslo je povinné'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const success = await login(data.username, data.password);
      if (success) {
        toast.success('Přihlášení úspěšné!');
        navigate('/dashboard');
      } else {
        toast.error('Nesprávné přihlašovací údaje');
      }
    } catch (error) {
      toast.error('Chyba při přihlašování');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-bg">
      <div className="relative w-full max-w-md px-6">
        {/* Logo section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-lg mb-6">
            <Shield className="h-10 w-10 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            ZZSÚK
          </h1>
          <p className="text-xl font-medium text-blue-50">
            Systém správy zakázek
          </p>
        </div>

        {/* Login Card */}
        <div className="card">
          <div className="card-body">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Přihlášení do systému
              </h2>
              <p className="text-gray-600">
                Zadejte své přihlašovací údaje
              </p>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-3">
                  Uživatelské jméno
                </label>
                <input
                  {...register('username')}
                  type="text"
                  id="username"
                  className="form-input-simple"
                  placeholder="Zadejte uživatelské jméno"
                />
                {errors.username && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-3">
                  Heslo
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="form-input-simple flex-1"
                    placeholder="Zadejte heslo"
                  />
                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-simple w-full"
              >
                {isLoading ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Přihlašování...
                  </>
                ) : (
                  <>
                    Přihlásit se
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Shield className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-700 font-medium mb-1">
                    Demo přihlašovací údaje:
                  </p>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-blue-600 bg-blue-100 px-2 py-1 rounded text-sm">
                      admin
                    </span>
                    <span className="text-gray-400">/</span>
                    <span className="font-mono text-blue-600 bg-blue-100 px-2 py-1 rounded text-sm">
                      admin123
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-blue-100 font-medium">
            © 2025 ZZSÚK
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
