import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Calendar, User, FileText, CheckCircle, XCircle, MessageSquare, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import absenceService from '../services/absence.service';
import { formatDate } from '../lib/utils';

interface ValidationModalProps {
  validation: any;
  onClose: () => void;
  onValidate: (statut: 'APPROUVE' | 'REJETE', commentaires?: string) => void;
}

const ValidationModal: React.FC<ValidationModalProps> = ({ validation, onClose, onValidate }) => {
  const [statut, setStatut] = useState<'APPROUVE' | 'REJETE' | null>(null);
  const [commentaires, setCommentaires] = useState('');

  const handleSubmit = () => {
    if (!statut) {
      toast.error('Veuillez choisir une action');
      return;
    }

    if (statut === 'REJETE' && !commentaires.trim()) {
      toast.error('Le commentaire est obligatoire en cas de rejet');
      return;
    }

    onValidate(statut, commentaires);
  };

  const request = validation.demande;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Validation de Demande d'Absence</CardTitle>
              <CardDescription>Demande N° {request.numeroDemande}</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Informations sur l'employé */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center">
                {request.user.prenoms[0]}{request.user.nom[0]}
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  {request.user.prenoms} {request.user.nom}
                </h3>
                <p className="text-sm text-gray-600">{request.user.email}</p>
              </div>
            </div>
          </div>

          {/* Détails de la demande */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-500">Type d'absence</Label>
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: request.typeAbsence.couleurAffichage }}
                />
                <p className="font-medium">{request.typeAbsence.libelle}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500">Durée</Label>
              <p className="font-medium">{request.dureeJours} jour(s)</p>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500">Date de début</Label>
              <p className="font-medium">{formatDate(request.dateDebut)}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500">Date de fin</Label>
              <p className="font-medium">{formatDate(request.dateFin)}</p>
            </div>
          </div>

          {/* Motif */}
          {request.motif && (
            <div className="space-y-2">
              <Label className="text-gray-500">Motif de la demande</Label>
              <div className="p-3 bg-gray-50 rounded-md border">
                <p className="text-sm">{request.motif}</p>
              </div>
            </div>
          )}

          {/* Commentaires de l'employé */}
          {request.commentairesEmploye && (
            <div className="space-y-2">
              <Label className="text-gray-500">Commentaires de l'employé</Label>
              <div className="p-3 bg-gray-50 rounded-md border">
                <p className="text-sm">{request.commentairesEmploye}</p>
              </div>
            </div>
          )}

          {/* Niveau de validation */}
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <p className="font-semibold text-yellow-800">Niveau de validation</p>
            </div>
            <p className="text-sm text-yellow-700">
              Vous validez en tant que: <strong>{validation.roleValidateur.replace('_', ' ')}</strong>
              <br />
              Niveau: <strong>{validation.niveauValidation}/3</strong>
            </p>
          </div>

          {/* Action de validation */}
          <div className="space-y-4 pt-4 border-t">
            <Label className="text-base font-semibold">Votre décision</Label>
            
            <div className="grid grid-cols-2 gap-4">
              <Button
                type="button"
                variant={statut === 'APPROUVE' ? 'default' : 'outline'}
                className={statut === 'APPROUVE' ? 'bg-green-600 hover:bg-green-700' : ''}
                onClick={() => setStatut('APPROUVE')}
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Approuver
              </Button>

              <Button
                type="button"
                variant={statut === 'REJETE' ? 'default' : 'outline'}
                className={statut === 'REJETE' ? 'bg-red-600 hover:bg-red-700' : ''}
                onClick={() => setStatut('REJETE')}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Rejeter
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="commentaires">
                Commentaires {statut === 'REJETE' && <span className="text-red-500">*</span>}
              </Label>
              <Textarea
                id="commentaires"
                value={commentaires}
                onChange={(e) => setCommentaires(e.target.value)}
                placeholder={
                  statut === 'APPROUVE' 
                    ? 'Ajoutez un commentaire (optionnel)...'
                    : 'Expliquez la raison du rejet...'
                }
                className="min-h-[100px]"
              />
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={!statut}>
              Confirmer la validation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const PendingValidations: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedValidation, setSelectedValidation] = useState<any>(null);

  // Récupérer les validations en attente
  const { data: validations, isLoading } = useQuery({
    queryKey: ['pending-validations'],
    queryFn: () => absenceService.getPendingValidations(),
  });

  // Mutation pour valider une demande
  const validateMutation = useMutation({
    mutationFn: ({ requestId, statut, commentaires }: any) =>
      absenceService.validateRequest(requestId, { statut, commentaires }),
    onSuccess: () => {
      toast.success('Validation enregistrée avec succès');
      queryClient.invalidateQueries({ queryKey: ['pending-validations'] });
      setSelectedValidation(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation');
    },
  });

  const handleValidate = (statut: 'APPROUVE' | 'REJETE', commentaires?: string) => {
    validateMutation.mutate({
      requestId: selectedValidation.demande.id,
      statut,
      commentaires,
    });
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Validations en Attente</h1>
          <p className="text-gray-500 mt-1">Demandes d'absence nécessitant votre validation</p>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">En attente</p>
                  <p className="text-2xl font-bold">{validations?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Employés concernés</p>
                  <p className="text-2xl font-bold">
                    {new Set(validations?.map((v: any) => v.demande.userId)).size || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Jours totaux</p>
                  <p className="text-2xl font-bold">
                    {validations?.reduce((sum: number, v: any) => sum + v.demande.dureeJours, 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Liste des validations */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 animate-spin" />
                  <p>Chargement des demandes...</p>
                </div>
              </CardContent>
            </Card>
          ) : validations && validations.length > 0 ? (
            validations.map((validation: any) => {
              const request = validation.demande;
              return (
                <Card key={validation.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        {/* Photo/Avatar */}
                        <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold flex-shrink-0">
                          {request.user.prenoms[0]}{request.user.nom[0]}
                        </div>

                        {/* Informations */}
                        <div className="flex-1">
                          <div className="mb-2">
                            <h3 className="font-semibold text-lg">
                              {request.user.prenoms} {request.user.nom}
                            </h3>
                            <p className="text-sm text-gray-500">{request.user.email}</p>
                          </div>

                          <div className="flex items-center gap-2 mb-3">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: request.typeAbsence.couleurAffichage }}
                            />
                            <span className="font-medium">{request.typeAbsence.libelle}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm text-gray-600">{request.dureeJours} jour(s)</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span>Du {formatDate(request.dateDebut)} au {formatDate(request.dateFin)}</span>
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                              <FileText className="h-4 w-4 text-gray-400" />
                              <span>Demande N° {request.numeroDemande}</span>
                            </div>
                          </div>

                          {request.motif && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-md">
                              <p className="text-xs text-gray-500 mb-1">Motif</p>
                              <p className="text-sm">{request.motif}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="ml-4">
                        <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs font-semibold mb-3 whitespace-nowrap">
                          Niveau {validation.niveauValidation}/3
                        </div>
                        <Button
                          onClick={() => setSelectedValidation(validation)}
                          className="w-full"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Valider
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-gray-500">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium mb-2">Aucune validation en attente</p>
                  <p className="text-sm">Toutes les demandes ont été traitées</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modal de validation */}
      {selectedValidation && (
        <ValidationModal
          validation={selectedValidation}
          onClose={() => setSelectedValidation(null)}
          onValidate={handleValidate}
        />
      )}
    </MainLayout>
  );
};

export default PendingValidations;


