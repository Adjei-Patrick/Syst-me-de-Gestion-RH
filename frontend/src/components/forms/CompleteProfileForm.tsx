import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Upload, User, Phone, Shirt, FileText, UserPlus } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import userService from '../../services/user.service';

const completeProfileSchema = z.object({
  // Informations personnelles de base
  nom: z.string().optional(),
  prenoms: z.string().optional(),
  genre: z.string().optional(),
  dateNaissance: z.string().optional(),
  lieuNaissance: z.string().optional(),
  nationalite: z.string().optional(),
  situationMatrimoniale: z.string().optional(),
  nombreEnfants: z.number().optional(),
  nombreEnfantsLegal: z.number().optional(),
  
  // Diplômes
  diplomes: z.string().optional(),
  
  // Informations de contact et administratives
  numeroCnps: z.string().optional(),
  adresseMail: z.string().optional(),
  telPrincipal: z.string().optional(),
  telSecondaire: z.string().optional(),
  telOptionnel: z.string().optional(),
  
  // Informations géographiques
  adresseGeographique: z.string().optional(),
  situationGeographique: z.string().optional(),
  quartier: z.string().optional(),
  
  // Informations bancaires
  nomBanque: z.string().optional(),
  numeroCompteBancaire: z.string().optional(),
  
  // Informations vestimentaires
  pointureChaussure: z.string().optional(),
  tailleTeeShirt: z.string().optional(),
  taillePantalon: z.string().optional(),
  
  // Pièce d'identité
  naturePieceIdentite: z.string().optional(),
  numeroPieceIdentite: z.string().optional(),
  dateDelivrance: z.string().optional(),
  dateExpiration: z.string().optional(),
  paysDelivrance: z.string().optional(),
  
  // CMU
  aNumeroCmu: z.boolean().optional(),
  raisonNumeroCmu: z.string().nullable().optional(),
  
  // Contact d'urgence
  nomContactUrgence: z.string().optional(),
  prenomContactUrgence: z.string().optional(),
  lienContactUrgence: z.string().optional(),
  telContactUrgence: z.string().optional(),
}).passthrough();

type CompleteProfileFormData = z.infer<typeof completeProfileSchema>;

interface CompleteProfileFormProps {
  onSuccess?: () => void;
  isUpdateMode?: boolean;
}

export const CompleteProfileForm: React.FC<CompleteProfileFormProps> = ({ onSuccess, isUpdateMode = false }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedIdFile, setUploadedIdFile] = useState<File | null>(null);
  const [uploadedResidenceFile, setUploadedResidenceFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CompleteProfileFormData>({
    resolver: zodResolver(completeProfileSchema),
    mode: 'onSubmit',
  });

  const mutation = useMutation({
    mutationFn: userService.completeProfile,
    onSuccess: () => {
      if (isUpdateMode) {
        toast.success('Profil mis à jour avec succès ! Les RH ont été notifiés.');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        toast.success('Profil complété avec succès ! Envoyé au service RH...');
        setTimeout(() => {
          if (onSuccess) {
            onSuccess();
          } else {
            window.location.href = '/dashboard';
          }
        }, 1500);
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la complétion du profil');
    },
  });

  const onSubmit = (data: CompleteProfileFormData) => {
    console.log('🚀 Soumission du formulaire - Envoi au service RH:', data);
    console.log('📊 Erreurs de validation:', errors);
    
    // Validation manuelle finale
    if (!data.nom || !data.prenoms) {
      toast.error('⚠️ Veuillez renseigner votre nom et prénoms');
      setCurrentStep(1);
      return;
    }
    
    if (!data.telPrincipal) {
      toast.error('⚠️ Veuillez renseigner votre numéro de téléphone principal');
      setCurrentStep(3);
      return;
    }
    
    // Nettoyer les données avant envoi
    const cleanData = {
      ...data,
      // Supprimer raisonNumeroCmu si CMU = true (Oui)
      raisonNumeroCmu: data.aNumeroCmu ? undefined : data.raisonNumeroCmu,
    };
    
    console.log('✅ Validation OK - Envoi des données nettoyées...');
    console.log('📦 Données nettoyées:', cleanData);
    toast.success('Envoi des données au service RH...');
    mutation.mutate(cleanData as any);
  };
  
  const onError = (errors: any) => {
    console.error('❌ Erreurs de validation du formulaire:', errors);
    toast.error('Veuillez vérifier tous les champs requis');
    
    // Trouver la première erreur et rediriger vers l'étape
    if (errors.nom || errors.prenoms || errors.genre || errors.dateNaissance) {
      setCurrentStep(1);
    } else if (errors.naturePieceIdentite || errors.numeroPieceIdentite) {
      setCurrentStep(2);
    } else if (errors.telPrincipal || errors.adresseMail) {
      setCurrentStep(3);
    } else if (errors.pointureChaussure || errors.tailleTeeShirt) {
      setCurrentStep(4);
    } else {
      setCurrentStep(5);
    }
  };

  const aNumeroCmu = watch('aNumeroCmu');
  const lienContactUrgence = watch('lienContactUrgence');

  const steps = [
    { id: 1, title: 'Informations Personnelles', icon: User },
    { id: 2, title: 'Pièce d\'Identité', icon: FileText },
    { id: 3, title: 'Contact et Administratif', icon: Phone },
    { id: 4, title: 'Informations Vestimentaires', icon: Shirt },
    { id: 5, title: 'Contact d\'Urgence', icon: UserPlus },
  ];

  return (
    <Card className="max-w-5xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-primary to-secondary text-white">
        <div className="flex items-center justify-center mb-4">
          <img
            src="/AGROCI_LOGO.jpg"
            alt="AGROCI Logo"
            className="h-16 object-contain bg-white px-0 py-0 rounded"
          />
        </div>
        <CardTitle className="text-center text-2xl font-bold">
          Fiche de renseignement - Nouvelle recrue
        </CardTitle>
        <CardDescription className="text-center text-white/90">
          Bienvenue chez AGROCI ! Ce formulaire marque la première étape nécessaire pour votre 
          intégration au sein des équipes. Veuillez le renseigner avec le plus grand soin.
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-6">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      currentStep >= step.id
                        ? 'bg-primary text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs mt-2 text-center max-w-[100px]">
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      currentStep > step.id ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-8">
          {/* Step 1: Informations Personnelles */}
          {currentStep === 1 && (
            <div className="space-y-6 bg-white p-6 rounded-lg border">
              <h3 className="text-xl font-semibold text-primary">
                Informations Personnelles
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">
                    Nom <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nom"
                    placeholder="Nom de Famille"
                    {...register('nom')}
                    className="h-12"
                  />
                  {errors.nom && (
                    <p className="text-sm text-red-500">{errors.nom.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prenoms">
                    Prénoms <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prenoms"
                    placeholder="Prénoms"
                    {...register('prenoms')}
                    className="h-12"
                  />
                  {errors.prenoms && (
                    <p className="text-sm text-red-500">{errors.prenoms.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="genre">
                    Genre <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={watch('genre')}
                    onValueChange={(value) => setValue('genre', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HOMME">Homme</SelectItem>
                      <SelectItem value="FEMME">Femme</SelectItem>
                      <SelectItem value="AUTRE">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateNaissance">
                    Date de Naissance <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="dateNaissance"
                    type="date"
                    {...register('dateNaissance')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lieuNaissance">Lieu de Naissance</Label>
                  <Select
                    value={watch('lieuNaissance')}
                    onValueChange={(value) => setValue('lieuNaissance', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Abidjan">Abidjan</SelectItem>
                      <SelectItem value="Yamoussoukro">Yamoussoukro</SelectItem>
                      <SelectItem value="Bouake">Bouaké</SelectItem>
                      <SelectItem value="Daloa">Daloa</SelectItem>
                      <SelectItem value="Korhogo">Korhogo</SelectItem>
                      <SelectItem value="Man">Man</SelectItem>
                      <SelectItem value="San Pedro">San Pedro</SelectItem>
                      <SelectItem value="Abengourou">Abengourou</SelectItem>
                      <SelectItem value="Autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Âge</Label>
                  <Input
                    id="age"
                    type="number"
                    min="18"
                    max="100"
                   // {...register('nombreEnfants', { valueAsNumber: true })}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nationalite">Nationalité</Label>
                  <Select
                    value={watch('nationalite')}
                    onValueChange={(value) => setValue('nationalite', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ivoirienne">Ivoirienne</SelectItem>
                      <SelectItem value="Autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adresseGeographique">
                    Adresse Géographique Actuelle <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="adresseGeographique"
                    {...register('adresseGeographique')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="diplomes">
                  Diplômes Obtenu(s) <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={watch('diplomes')}
                  onValueChange={(value) => setValue('diplomes', value)}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Veuillez sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BAC">Baccalauréat</SelectItem>
                    <SelectItem value="LICENCE">Licence</SelectItem>
                    <SelectItem value="MASTER">Master</SelectItem>
                    <SelectItem value="DOCTORAT">Doctorat</SelectItem>
                    <SelectItem value="AUTRE">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="situationMatrimoniale">Situation Matrimoniale</Label>
                  <Select
                    value={watch('situationMatrimoniale')}
                    onValueChange={(value) => setValue('situationMatrimoniale', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CELIBATAIRE">Célibataire</SelectItem>
                      <SelectItem value="MARIE">Marié(e)</SelectItem>
                      <SelectItem value="DIVORCE">Divorcé(e)</SelectItem>
                      <SelectItem value="VEUF">Veuf/Veuve</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nombreEnfantsLegal">
                    Nombre d'enfants du mariage légal
                  </Label>
                  <Input
                    id="nombreEnfantsLegal"
                    type="number"
                    min="0"
                    {...register('nombreEnfantsLegal', { valueAsNumber: true })}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nombreEnfants">Nombres d'enfants</Label>
                <Select
                  value={watch('nombreEnfants')?.toString()}
                  onValueChange={(value) => setValue('nombreEnfants', parseInt(value))}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Veuillez sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Pièce d'Identité */}
          {currentStep === 2 && (
            <div className="space-y-6 bg-white p-6 rounded-lg border">
              <h3 className="text-xl font-semibold text-primary">
                Pièce d'Identité
              </h3>

              <div className="space-y-4">
                <Label className="text-base font-semibold">
                  Nature de la Pièce d'identité <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['CNI', 'ATTESTATION', 'CARTE_RESIDENT', 'PASSEPORT'].map((type) => (
                    <label
                      key={type}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        value={type}
                        {...register('naturePieceIdentite')}
                        className="h-4 w-4"
                      />
                      <span className="text-sm">
                        {type === 'CNI' ? 'CNI' : 
                         type === 'ATTESTATION' ? 'Attestation d\'identité' :
                         type === 'CARTE_RESIDENT' ? 'Carte de Résident' :
                         'Passeport'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateDelivrance">
                    Date de délivrance <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="dateDelivrance"
                    type="date"
                    placeholder="jj/mm/aaaa"
                    {...register('dateDelivrance')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateExpiration">
                    Date d'expiration <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="dateExpiration"
                    type="date"
                    placeholder="jj/mm/aaaa"
                    {...register('dateExpiration')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paysDelivrance">
                  Pays délivrance <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="paysDelivrance"
                  {...register('paysDelivrance')}
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Insérer Pièce jointe <span className="text-red-500">*</span>
                </Label>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => document.getElementById('id-file-input')?.click()}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600 font-medium">Parcourir les fichiers</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Glissez-déposez des fichiers ici
                  </p>
                  {uploadedIdFile && (
                    <p className="mt-2 text-sm text-primary font-semibold">✓ {uploadedIdFile.name}</p>
                  )}
                  <input
                    id="id-file-input"
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setUploadedIdFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-semibold">
                  Disposez-vous d'un numéro CMU ? <span className="text-red-500">*</span>
                </Label>
                <div className="flex gap-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="cmu-radio"
                      value="true"
                      checked={aNumeroCmu === true}
                      onChange={() => setValue('aNumeroCmu', true)}
                      className="h-4 w-4"
                    />
                    <span>Oui</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="cmu-radio"
                      value="false"
                      checked={aNumeroCmu === false}
                      onChange={() => setValue('aNumeroCmu', false)}
                      className="h-4 w-4"
                    />
                    <span>Non</span>
                  </label>
                </div>
              </div>

              {!aNumeroCmu && (
                <div className="space-y-4">
                  <Label className="text-base">Pourquoi ?</Label>
                  <div className="flex flex-col gap-3">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="ABSENCE_ENROLEMENT"
                        {...register('raisonNumeroCmu')}
                        className="h-4 w-4"
                      />
                      <span className="text-sm">Absence d'enrolement</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="EN_COURS_ENROLEMENT"
                        {...register('raisonNumeroCmu')}
                        className="h-4 w-4"
                      />
                      <span className="text-sm">En cours d'enrolement</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>
                  Pièce Jointe certificat de résidence <span className="text-red-500">*</span>
                </Label>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => document.getElementById('residence-file-input')?.click()}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600 font-medium">Parcourir les fichiers</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Glissez-déposez des fichiers ici
                  </p>
                  {uploadedResidenceFile && (
                    <p className="mt-2 text-sm text-primary font-semibold">✓ {uploadedResidenceFile.name}</p>
                  )}
                  <input
                    id="residence-file-input"
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setUploadedResidenceFile(e.target.files?.[0] || null)}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Veuillez insérer le certificat de résidence en pièce jointe, datant de moins de 6 mois.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Contact et Administratif */}
          {currentStep === 3 && (
            <div className="space-y-6 bg-white p-6 rounded-lg border">
              <h3 className="text-xl font-semibold text-primary">
                Informations Contact et Administratif
              </h3>

              <div className="space-y-2">
                <Label htmlFor="numeroCnps">Numéro CNPS</Label>
                <Input
                  id="numeroCnps"
                  {...register('numeroCnps')}
                  className="h-12"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="situationGeographique">
                    Situation Géographique <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="situationGeographique"
                    {...register('situationGeographique')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telPrincipal">
                    Numéro de téléphone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="telPrincipal"
                    type="tel"
                    placeholder="(+225) 0102030405"
                    {...register('telPrincipal')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quartier">Quartier</Label>
                <Input
                  id="quartier"
                  {...register('quartier')}
                  className="h-12"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adresseMail">
                    Adresse Mail <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="adresseMail"
                    type="email"
                    placeholder="exemple@mail.com"
                    {...register('adresseMail')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telSecondaire">
                    Numéro de téléphone secondaire (facultatif)
                  </Label>
                  <Input
                    id="telSecondaire"
                    type="tel"
                    placeholder="(+225) Ex : 0708091011"
                    {...register('telSecondaire')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="telOptionnel">
                  Numéro de téléphone optionnel
                </Label>
                <Input
                  id="telOptionnel"
                  type="tel"
                  placeholder="(+225) Ex : 0304050607"
                  {...register('telOptionnel')}
                  className="h-12"
                />
                <p className="text-xs text-gray-500">
                  À remplir uniquement en cas de 3e numéro.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nomBanque">
                    Nom de la Banque <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={watch('nomBanque')}
                    onValueChange={(value) => setValue('nomBanque', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SGBCI">SGBCI</SelectItem>
                      <SelectItem value="NSIA">NSIA</SelectItem>
                      <SelectItem value="BNI">BNI</SelectItem>
                      <SelectItem value="UBA">UBA</SelectItem>
                      <SelectItem value="ECOBANK">ECOBANK</SelectItem>
                      <SelectItem value="BOA">BOA</SelectItem>
                      <SelectItem value="BRIDGE_BANK">BRIDGE BANK</SelectItem>
                      <SelectItem value="BICICI">BICICI</SelectItem>
                      <SelectItem value="AUTRE">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="numeroCompteBancaire">
                    Numéro du Compte Bancaire <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="numeroCompteBancaire"
                    {...register('numeroCompteBancaire')}
                    className="h-12"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Informations Vestimentaires */}
          {currentStep === 4 && (
            <div className="space-y-6 bg-white p-6 rounded-lg border">
              <h3 className="text-xl font-semibold text-primary">
                Informations Vestimentaires
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pointureChaussure">
                    Pointure de Chaussure <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="pointureChaussure"
                    {...register('pointureChaussure')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tailleTeeShirt">
                    Taille de Tee-shirt <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={watch('tailleTeeShirt')}
                    onValueChange={(value) => setValue('tailleTeeShirt', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Veuillez sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="XS">XS</SelectItem>
                      <SelectItem value="S">S</SelectItem>
                      <SelectItem value="M">M</SelectItem>
                      <SelectItem value="L">L</SelectItem>
                      <SelectItem value="XL">XL</SelectItem>
                      <SelectItem value="XXL">XXL</SelectItem>
                      <SelectItem value="XXXL">XXXL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="taillePantalon">
                  Taille de Pantalon <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="taillePantalon"
                  placeholder="Ex: 38, 40, S, M"
                  {...register('taillePantalon')}
                  className="h-12"
                />
              </div>
            </div>
          )}

          {/* Step 5: Contact d'Urgence */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                <p className="text-sm text-blue-700">
                  <strong>Contact d'Urgence :</strong> Personne à contacter en cas d'urgence.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nomContactUrgence">
                    Nom du Contact d'Urgence <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nomContactUrgence"
                    placeholder="Nom de famille"
                    {...register('nomContactUrgence')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prenomContactUrgence">
                    Prénom(s) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prenomContactUrgence"
                    placeholder="Prénom(s)"
                    {...register('prenomContactUrgence')}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lienContactUrgence">
                    Lien de Parenté <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={lienContactUrgence}
                    onValueChange={(value) => setValue('lienContactUrgence', value)}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Sélectionnez le lien" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERE">Père</SelectItem>
                      <SelectItem value="MERE">Mère</SelectItem>
                      <SelectItem value="CONJOINT">Conjoint(e)</SelectItem>
                      <SelectItem value="FRERE">Frère</SelectItem>
                      <SelectItem value="SOEUR">Sœur</SelectItem>
                      <SelectItem value="ENFANT">Enfant</SelectItem>
                      <SelectItem value="AMI">Ami(e)</SelectItem>
                      <SelectItem value="AUTRE">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telContactUrgence">
                    Téléphone Contact d'Urgence <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="telContactUrgence"
                    type="tel"
                    placeholder="+225 XX XX XX XX XX"
                    {...register('telContactUrgence')}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="bg-green-50 border-l-4 border-green-500 p-4 mt-6">
                <p className="text-sm text-green-700">
                  {isUpdateMode 
                    ? '✓ Vos modifications seront envoyées aux RH pour validation.' 
                    : '✓ Vous êtes à la dernière étape ! Cliquez sur "Terminer" pour finaliser votre inscription.'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
            >
              Précédent
            </Button>

            {currentStep < 5 ? (
              <Button
                type="button"
                onClick={() => setCurrentStep(Math.min(5, currentStep + 1))}
                className="min-w-[150px]"
              >
                Suivant
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="min-w-[200px] bg-green-600 hover:bg-green-700"
                onClick={() => {
                  console.log('🔘 Clic sur le bouton Terminer');
                  // Le formulaire sera soumis automatiquement car type="submit"
                }}
              >
                {mutation.isPending 
                  ? (isUpdateMode ? 'Mise à jour...' : 'Finalisation...') 
                  : (isUpdateMode ? 'Enregistrer les modifications' : 'Terminer et Accéder à l\'Application')
                }
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CompleteProfileForm;


