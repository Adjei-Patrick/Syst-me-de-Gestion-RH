import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, UserPlus, Eye, EyeOff } from 'lucide-react';
import userService from '@/services/user.service';

const createUserSchema = z.object({
  matricule: z.string().min(1, 'Le matricule est requis'),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  confirmPassword: z.string(),
  nom: z.string().min(1, 'Le nom est requis'),
  prenoms: z.string().min(1, 'Le prénom est requis'),
  roleId: z.string().min(1, 'Le rôle est requis'),
  positionId: z.string().optional(),
  responsableServiceId: z.string().optional(),
  superieurDirectId: z.string().optional(),
  directeurDepartementId: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

type CreateUserForm = z.infer<typeof createUserSchema>;

export default function CreateUser() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
  });

  // Récupérer les données pour les dropdowns
  const { data: roles = [], isLoading: loadingRoles, error: errorRoles } = useQuery({
    queryKey: ['roles'],
    queryFn: () => userService.getRoles(),
    onSuccess: (data) => {
      console.log('Rôles chargés:', data);
    },
    onError: (error) => {
      console.error('Erreur chargement rôles:', error);
    },
  });

  const { data: positions = [], isLoading: loadingPositions, error: errorPositions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => userService.getPositions(),
    onSuccess: (data) => {
      console.log('Positions chargées:', data);
    },
    onError: (error) => {
      console.error('Erreur chargement positions:', error);
    },
  });

  const { data: managers = [], isLoading: loadingManagers, error: errorManagers } = useQuery({
    queryKey: ['managers'],
    queryFn: () => userService.getManagers(),
    onSuccess: (data) => {
      console.log('Managers chargés:', data);
    },
    onError: (error) => {
      console.error('Erreur chargement managers:', error);
    },
  });

  // Mutation pour créer l'utilisateur
  const createUserMutation = useMutation({
    mutationFn: (data: Omit<CreateUserForm, 'confirmPassword'>) =>
      userService.createUser(data),
    onSuccess: (user) => {
      toast.success(`Utilisateur ${user.nom} ${user.prenoms} créé avec succès !`);
      navigate('/hr/new-employees');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Erreur lors de la création';
      toast.error(message);
    },
  });

  const onSubmit = (data: CreateUserForm) => {
    const { confirmPassword, ...userData } = data;
    createUserMutation.mutate(userData);
  };

  const selectedRoleId = watch('roleId');
  const selectedPositionId = watch('positionId');

  // Afficher un loader si les données de base ne sont pas chargées
  const isLoadingData = loadingRoles || loadingPositions || loadingManagers;

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/hr/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour au dashboard RH
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Créer un nouvel utilisateur</h1>
        <p className="text-gray-600 mt-2">
          L'utilisateur recevra une notification et devra compléter son profil à la première connexion.
        </p>
      </div>

      {isLoadingData ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
              <p className="text-gray-600">Chargement des données...</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
        {(errorRoles || errorPositions || errorManagers) && (
          <div className="mb-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700">
            <p className="font-medium">⚠️ Attention</p>
            <p className="text-sm mt-1">
              Certaines données n'ont pas pu être chargées. Vérifiez que le backend est démarré et que la migration Prisma a été exécutée.
            </p>
          </div>
        )}
        <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Informations de l'utilisateur
          </CardTitle>
          <CardDescription>
            Tous les champs marqués d'un astérisque (*) sont obligatoires
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Section Informations de base */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Informations de base</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="matricule">
                    Matricule <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="matricule"
                    {...register('matricule')}
                    placeholder="Ex: EMP001"
                    className={errors.matricule ? 'border-red-500' : ''}
                  />
                  {errors.matricule && (
                    <p className="text-sm text-red-500 mt-1">{errors.matricule.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    placeholder="email@example.com"
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="nom">
                    Nom <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nom"
                    {...register('nom')}
                    placeholder="Nom de famille"
                    className={errors.nom ? 'border-red-500' : ''}
                  />
                  {errors.nom && (
                    <p className="text-sm text-red-500 mt-1">{errors.nom.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="prenoms">
                    Prénom(s) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prenoms"
                    {...register('prenoms')}
                    placeholder="Prénom(s)"
                    className={errors.prenoms ? 'border-red-500' : ''}
                  />
                  {errors.prenoms && (
                    <p className="text-sm text-red-500 mt-1">{errors.prenoms.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Section Mot de passe */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Mot de passe temporaire</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="password">
                    Mot de passe <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      {...register('password')}
                      placeholder="Minimum 6 caractères"
                      className={errors.password ? 'border-red-500' : ''}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">
                    Confirmer le mot de passe <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      {...register('confirmPassword')}
                      placeholder="Ressaisir le mot de passe"
                      className={errors.confirmPassword ? 'border-red-500' : ''}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-500 mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Section Rôle et Position */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Rôle et Position</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="roleId">
                    Rôle <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={selectedRoleId}
                    onValueChange={(value) => setValue('roleId', value)}
                  >
                    <SelectTrigger className={errors.roleId ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Sélectionner un rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role: any) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.nomRole}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.roleId && (
                    <p className="text-sm text-red-500 mt-1">{errors.roleId.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="positionId">Position (optionnel)</Label>
                  <Select
                    value={selectedPositionId}
                    onValueChange={(value) => setValue('positionId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une position" />
                    </SelectTrigger>
                    <SelectContent>
                      {positions.map((position: any) => (
                        <SelectItem key={position.id} value={position.id}>
                          {position.nomPoste} - {position.departement}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section Hiérarchie */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Hiérarchie (optionnel)</h3>
              <p className="text-sm text-gray-600 mb-4">
                💡 <strong>Responsable de Service</strong> : Si défini, il sera le validateur de niveau 1 pour les demandes d'absence.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="responsableServiceId">Responsable de Service</Label>
                  <Select
                    value={watch('responsableServiceId')}
                    onValueChange={(value) => setValue('responsableServiceId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un responsable" />
                    </SelectTrigger>
                    <SelectContent>
                      {managers
                        .filter((m: any) =>
                          m.roles.some((r: any) => ['MANAGER', 'RH'].includes(r.role.nomRole))
                        )
                        .map((manager: any) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.nom} {manager.prenoms} ({manager.email})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">Validation niveau 1</p>
                </div>

                <div>
                  <Label htmlFor="superieurDirectId">Supérieur Direct</Label>
                  <Select
                    value={watch('superieurDirectId')}
                    onValueChange={(value) => setValue('superieurDirectId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {managers.map((manager: any) => (
                        <SelectItem key={manager.id} value={manager.id}>
                          {manager.nom} {manager.prenoms} ({manager.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">Fallback si pas de responsable</p>
                </div>

                <div>
                  <Label htmlFor="directeurDepartementId">Directeur de Département</Label>
                  <Select
                    value={watch('directeurDepartementId')}
                    onValueChange={(value) => setValue('directeurDepartementId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un directeur" />
                    </SelectTrigger>
                    <SelectContent>
                      {managers
                        .filter((m: any) =>
                          m.roles.some((r: any) => r.role.nomRole === 'DIRECTEUR')
                        )
                        .map((manager: any) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.nom} {manager.prenoms} ({manager.email})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">Validation niveau 2</p>
                </div>
              </div>
            </div>

            {/* Boutons d'action */}
            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/hr/dashboard')}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={createUserMutation.isPending}>
                {createUserMutation.isPending ? (
                  <>
                    <span className="mr-2">⏳</span>
                    Création en cours...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Créer l'utilisateur
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      </>
      )}
    </div>
  );
}

