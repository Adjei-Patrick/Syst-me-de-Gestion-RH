import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, UserPlus, Upload, X } from 'lucide-react';
import registrationService from '../services/registration.service';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const registerSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  prenoms: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  telephone: z.string().optional(),
  dateNaissance: z.string().optional(),
  genre: z.enum(['HOMME', 'FEMME', 'AUTRE']).optional(),
  posteOccupe: z.string().optional(),
  departementSouhaite: z.string().optional(),
  commentairesDemandeur: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterForm) => registrationService.createRegistration(data),
    onSuccess: () => {
      toast.success('Demande envoyée avec succès !');
      navigate('/register/success');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi de la demande');
    },
  });

  const onSubmit = (data: RegisterForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header avec logo */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 text-white">
          <div className="flex items-center justify-center mb-4">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
              <img 
                src="/AGROCI_LOGO.jpg" 
                alt="AGROCI" 
                className="w-20 h-20 object-contain"
              />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center mb-2">Créer un compte</h1>
          <p className="text-green-100 text-center">
            Rejoignez AGROCI en quelques minutes
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
          {/* Informations personnelles */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserPlus className="h-5 w-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                Informations personnelles
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nom */}
              <div>
                <Label htmlFor="nom">
                  Nom <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nom"
                  {...register('nom')}
                  placeholder="Votre nom de famille"
                  className={errors.nom ? 'border-red-500' : ''}
                />
                {errors.nom && (
                  <p className="text-red-500 text-sm mt-1">{errors.nom.message}</p>
                )}
              </div>

              {/* Prénoms */}
              <div>
                <Label htmlFor="prenoms">
                  Prénom(s) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="prenoms"
                  {...register('prenoms')}
                  placeholder="Votre(vos) prénom(s)"
                  className={errors.prenoms ? 'border-red-500' : ''}
                />
                {errors.prenoms && (
                  <p className="text-red-500 text-sm mt-1">{errors.prenoms.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email">
                  Adresse email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="votre.email@example.com"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  type="tel"
                  {...register('telephone')}
                  placeholder="+225 XX XX XX XX XX"
                />
              </div>

              {/* Date de naissance */}
              <div>
                <Label htmlFor="dateNaissance">Date de naissance</Label>
                <Input
                  id="dateNaissance"
                  type="date"
                  {...register('dateNaissance')}
                />
              </div>

              {/* Genre */}
              <div>
                <Label htmlFor="genre">Genre</Label>
                <Select
                  value={selectedGenre}
                  onValueChange={(value) => {
                    setSelectedGenre(value);
                    setValue('genre', value as 'HOMME' | 'FEMME' | 'AUTRE');
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez votre genre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HOMME">Homme</SelectItem>
                    <SelectItem value="FEMME">Femme</SelectItem>
                    <SelectItem value="AUTRE">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Informations professionnelles */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Upload className="h-5 w-5 text-blue-600" />
              </div>
              Informations professionnelles (optionnel)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Poste occupé */}
              <div>
                <Label htmlFor="posteOccupe">Poste occupé actuellement</Label>
                <Input
                  id="posteOccupe"
                  {...register('posteOccupe')}
                  placeholder="Ex: Comptable, Développeur..."
                />
              </div>

              {/* Département souhaité */}
              <div>
                <Label htmlFor="departementSouhaite">Département souhaité</Label>
                <Input
                  id="departementSouhaite"
                  {...register('departementSouhaite')}
                  placeholder="Ex: Finance, IT, RH..."
                />
              </div>
            </div>
          </div>

          {/* Commentaires */}
          <div className="space-y-2">
            <Label htmlFor="commentaires">Message ou commentaires</Label>
            <textarea
              id="commentaires"
              {...register('commentairesDemandeur')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Parlez-nous de vous, de vos compétences, de vos motivations..."
            />
          </div>

          {/* Note importante */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <strong className="font-medium">Note importante :</strong> Votre demande sera examinée par le service des Ressources Humaines. Vous recevrez un email de confirmation une fois votre demande traitée avec vos identifiants de connexion.
                </p>
              </div>
            </div>
          </div>

          {/* Boutons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link to="/login" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour à la connexion
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {mutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Soumettre ma demande
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}






