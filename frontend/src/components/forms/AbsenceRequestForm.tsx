import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Calendar, Upload, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import absenceService from '../../services/absence.service';

const absenceRequestSchema = z.object({
  typeAbsenceId: z.string().min(1, 'Le type d\'absence est requis'),
  dateDebut: z.string().min(1, 'La date de début est requise'),
  dateFin: z.string().min(1, 'La date de fin est requise'),
  heureDebut: z.string().optional(),
  heureFin: z.string().optional(),
  motif: z.string().optional(),
  commentairesEmploye: z.string().optional(),
}).refine(data => {
  if (data.dateDebut && data.dateFin) {
    return new Date(data.dateFin) >= new Date(data.dateDebut);
  }
  return true;
}, {
  message: 'La date de fin doit être supérieure ou égale à la date de début',
  path: ['dateFin'],
});

type AbsenceRequestFormData = z.infer<typeof absenceRequestSchema>;

interface AbsenceRequestFormProps {
  onSuccess?: () => void;
}

export const AbsenceRequestForm: React.FC<AbsenceRequestFormProps> = ({ onSuccess }) => {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AbsenceRequestFormData>({
    resolver: zodResolver(absenceRequestSchema),
  });

  // Récupérer les types d'absence
  const { data: absenceTypes, isLoading: loadingTypes } = useQuery({
    queryKey: ['absence-types'],
    queryFn: () => absenceService.getAbsenceTypes(),
  });

  // Mutation pour créer la demande
  const createRequestMutation = useMutation({
    mutationFn: absenceService.createRequest,
    onSuccess: () => {
      toast.success('Demande d\'absence créée avec succès');
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création de la demande');
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: AbsenceRequestFormData) => {
    // Pour le moment, on ne gère pas l'upload de fichiers dans ce formulaire simple
    // TODO: Implémenter l'upload de fichiers
    createRequestMutation.mutate({
      ...data,
      dateDebut: new Date(data.dateDebut).toISOString(),
      dateFin: new Date(data.dateFin).toISOString(),
    });
  };

  const selectedTypeId = watch('typeAbsenceId');
  const selectedType = absenceTypes?.find(t => t.id === selectedTypeId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-primary">
          Demande d'Absence / Congé
        </CardTitle>
        <CardDescription>
          Remplissez ce formulaire pour soumettre votre demande d'absence
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Type d'absence */}
          <div className="space-y-2">
            <Label htmlFor="typeAbsenceId" className="text-base font-semibold">
              Type d'Absence <span className="text-red-500">*</span>
            </Label>
            <Select
              value={selectedTypeId}
              onValueChange={(value) => setValue('typeAbsenceId', value)}
            >
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Veuillez sélectionner" />
              </SelectTrigger>
              <SelectContent>
                {loadingTypes ? (
                  <SelectItem value="loading">Chargement...</SelectItem>
                ) : (
                  absenceTypes?.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.libelle}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.typeAbsenceId && (
              <p className="text-sm text-red-500">{errors.typeAbsenceId.message}</p>
            )}
            {selectedType && (
              <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Description:</strong> {selectedType.description}
                </p>
                {selectedType.nombreJoursMax && (
                  <p className="text-sm text-blue-800 mt-1">
                    <strong>Maximum:</strong> {selectedType.nombreJoursMax} jours
                  </p>
                )}
                {selectedType.necessiteJustificatif && (
                  <p className="text-sm text-orange-600 mt-1">
                    ⚠️ Justificatif requis
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateDebut" className="text-base font-semibold">
                Date de Début <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="dateDebut"
                  type="date"
                  className="h-12"
                  {...register('dateDebut')}
                />
                <Calendar className="absolute right-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
              {errors.dateDebut && (
                <p className="text-sm text-red-500">{errors.dateDebut.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateFin" className="text-base font-semibold">
                Date de Fin <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="dateFin"
                  type="date"
                  className="h-12"
                  {...register('dateFin')}
                />
                <Calendar className="absolute right-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
              {errors.dateFin && (
                <p className="text-sm text-red-500">{errors.dateFin.message}</p>
              )}
            </div>
          </div>

          {/* Heures (optionnel) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="heureDebut" className="text-base">
                Heure de Début (optionnel)
              </Label>
              <Input
                id="heureDebut"
                type="time"
                className="h-12"
                {...register('heureDebut')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="heureFin" className="text-base">
                Heure de Fin (optionnel)
              </Label>
              <Input
                id="heureFin"
                type="time"
                className="h-12"
                {...register('heureFin')}
              />
            </div>
          </div>

          {/* Motif */}
          <div className="space-y-2">
            <Label htmlFor="motif" className="text-base font-semibold">
              Motif
            </Label>
            <Textarea
              id="motif"
              placeholder="Décrivez le motif de votre absence..."
              className="min-h-[100px]"
              {...register('motif')}
            />
            {errors.motif && (
              <p className="text-sm text-red-500">{errors.motif.message}</p>
            )}
          </div>

          {/* Commentaires */}
          <div className="space-y-2">
            <Label htmlFor="commentairesEmploye" className="text-base">
              Commentaires Additionnels
            </Label>
            <Textarea
              id="commentairesEmploye"
              placeholder="Ajoutez des commentaires si nécessaire..."
              className="min-h-[80px]"
              {...register('commentairesEmploye')}
            />
          </div>

          {/* Upload de fichiers */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              Pièces Jointes
            </Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                Glissez-déposez des fichiers ici
              </p>
              <p className="text-xs text-gray-500 mt-1">
                ou
              </p>
              <label className="mt-2 inline-flex cursor-pointer">
                <span className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">
                  Parcourir les fichiers
                </span>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-md border"
                  >
                    <span className="text-sm truncate flex-1">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Note importante */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note importante :</strong> Merci d'informer la Direction des Ressources 
              Humaines au moins deux (02) jours à l'avance, en joignant le formulaire d'absence 
              dûment renseigné, validé par vos supérieurs hiérarchiques, ainsi que les pièces 
              justificatives correspondantes.
            </p>
          </div>

          {/* Boutons d'action */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={createRequestMutation.isPending}
              className="min-w-[150px]"
            >
              {createRequestMutation.isPending ? 'Envoi...' : 'Soumettre la Demande'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AbsenceRequestForm;


