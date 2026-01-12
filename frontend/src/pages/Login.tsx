import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { LogIn, User, Lock } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import authService from '../services/auth.service';

const loginSchema = z.object({
  email: z.string().min(1, 'Email ou nom d\'utilisateur requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const [loginMethod, setLoginMethod] = useState<'normal' | 'ldap'>('normal');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => {
      return loginMethod === 'ldap'
        ? authService.loginLDAP({ username: data.email, password: data.password })
        : authService.login({ email: data.email, password: data.password });
    },
    onSuccess: (data) => {
      toast.success('Connexion réussie!');
      
      // Rediriger vers la complétion du profil si première connexion
      if (data.user.premiereConnexion) {
        navigate('/complete-profile');
      } else {
        navigate('/dashboard');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur de connexion');
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const ldapEnabled = import.meta.env.VITE_LDAP_ENABLED === 'true';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-white to-secondary/20 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="space-y-4 text-center">
            <div className="flex justify-center mb-4">
              <img
                src="/AGROCI_LOGO.jpg"
                alt="AGROCI Logo"
                className="h-20 object-contain"
              />
            </div>
            <CardTitle className="text-3xl font-bold text-primary">
              Bienvenue
            </CardTitle>
            {/*<CardDescription className="text-base">
              Système de Gestion des Ressources Humaines
            </CardDescription>*/}
          </CardHeader>

          <CardContent>
            {ldapEnabled && (
              <div className="flex gap-2 mb-6">
                <Button
                  type="button"
                  variant={loginMethod === 'normal' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setLoginMethod('normal')}
                >
                  Connexion Normale
                </Button>
                <Button
                  type="button"
                  variant={loginMethod === 'ldap' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setLoginMethod('ldap')}
                >
                  Active Directory
                </Button>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">
                  {loginMethod === 'ldap' ? 'Nom d\'utilisateur' : 'Email'}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    id="email"
                    type="text"
                    placeholder={
                      loginMethod === 'ldap'
                        ? 'Votre nom d\'utilisateur AD'
                        : 'votre.email@agroci.com'
                    }
                    className="pl-10 h-12"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10 h-12"
                    {...register('password')}
                  />
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <span className="text-gray-600">Se souvenir de moi</span>
                </label>
                <a href="#" className="text-primary hover:underline">
                  Mot de passe oublié?
                </a>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  'Connexion...'
                ) : (
                  <>
                    <LogIn className="mr-2 h-5 w-5" />
                    Se connecter
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              <p>
                Nouveau chez AGROCI?{' '}
                <Link to="/register" className="text-green-600 font-semibold hover:underline">
                  Créez un compte
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} AGROCI. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;

