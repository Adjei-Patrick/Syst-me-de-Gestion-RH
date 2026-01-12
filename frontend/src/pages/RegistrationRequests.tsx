import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { 
  Users, Clock, CheckCircle, XCircle, Eye, UserPlus, 
  Mail, Phone, Calendar, Briefcase, X, Key 
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import registrationService from '../services/registration.service';
import userService from '../services/user.service';
import { formatDate } from '../lib/utils';

export default function RegistrationRequests() {
  const [filter, setFilter] = useState<string>('EN_ATTENTE');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationData, setValidationData] = useState({
    statut: 'APPROUVEE' as 'APPROUVEE' | 'REJETEE',
    matriculeAttribue: '',
    roleAttribueId: '',
    positionAttribueeId: '',
    responsableServiceId: '',
    superieurDirectId: '',
    directeurDepartementId: '',
    motDePasse: '',
    commentairesRH: '',
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Récupérer les demandes
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['registration-requests', filter],
    queryFn: () => registrationService.getAllRegistrations({ statut: filter }),
  });

  // Récupérer les statistiques
  const { data: stats } = useQuery({
    queryKey: ['registration-stats'],
    queryFn: () => registrationService.getRegistrationStats(),
  });

  // Récupérer les rôles
  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => userService.getRoles(),
  });

  // Récupérer les positions
  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => userService.getPositions(),
  });

  // Récupérer les managers
  const { data: managers = [] } = useQuery({
    queryKey: ['managers'],
    queryFn: () => userService.getManagers(),
  });

  // Mutation pour valider une demande
  const validateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      registrationService.validateRegistration(id, data),
    onSuccess: () => {
      toast.success('Demande traitée avec succès !');
      queryClient.invalidateQueries({ queryKey: ['registration-requests'] });
      queryClient.invalidateQueries({ queryKey: ['registration-stats'] });
      setShowValidationModal(false);
      setSelectedRequest(null);
      resetValidationData();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors du traitement');
    },
  });

  const resetValidationData = () => {
    setValidationData({
      statut: 'APPROUVEE',
      matriculeAttribue: '',
      roleAttribueId: '',
      positionAttribueeId: '',
      responsableServiceId: '',
      superieurDirectId: '',
      directeurDepartementId: '',
      motDePasse: '',
      commentairesRH: '',
    });
  };

  const handleOpenValidation = (request: any) => {
    setSelectedRequest(request);
    setShowValidationModal(true);
    // Générer un mot de passe temporaire
    const tempPassword = `Temp${Math.random().toString(36).slice(-8)}!`;
    setValidationData(prev => ({ ...prev, motDePasse: tempPassword }));
  };

  const handleValidate = () => {
    if (validationData.statut === 'APPROUVEE') {
      if (!validationData.matriculeAttribue || !validationData.roleAttribueId || !validationData.motDePasse) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }
    }

    validateMutation.mutate({
      id: selectedRequest.id,
      data: validationData,
    });
  };

  const getStatutBadge = (statut: string) => {
    const styles: any = {
      EN_ATTENTE: 'bg-yellow-100 text-yellow-800',
      APPROUVEE: 'bg-green-100 text-green-800',
      REJETEE: 'bg-red-100 text-red-800',
      EN_COURS_TRAITEMENT: 'bg-blue-100 text-blue-800',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[statut] || 'bg-gray-100 text-gray-800'}`}>
        {statut.replace('_', ' ')}
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Demandes d'inscription</h1>
          <p className="text-gray-600 mt-1">Gérez les demandes de création de compte</p>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card 
            className={`cursor-pointer transition-all ${filter === 'EN_ATTENTE' ? 'ring-2 ring-yellow-500' : ''}`}
            onClick={() => setFilter('EN_ATTENTE')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">En attente</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats?.enAttente || 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer transition-all ${filter === 'APPROUVEE' ? 'ring-2 ring-green-500' : ''}`}
            onClick={() => setFilter('APPROUVEE')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Approuvées</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.approuvees || 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer transition-all ${filter === 'REJETEE' ? 'ring-2 ring-red-500' : ''}`}
            onClick={() => setFilter('REJETEE')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Rejetées</p>
                  <p className="text-3xl font-bold text-red-600">{stats?.rejetees || 0}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total</p>
                  <p className="text-3xl font-bold text-blue-600">{stats?.total || 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Liste des demandes */}
        <Card>
          <CardHeader>
            <CardTitle>
              Demandes {filter.replace('_', ' ').toLowerCase()} ({requests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune demande {filter.replace('_', ' ').toLowerCase()}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Candidat
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Email / Téléphone
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Poste souhaité
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {requests.map((request: any) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {request.prenoms} {request.nom}
                            </p>
                            {request.genre && (
                              <p className="text-sm text-gray-500">{request.genre}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center text-sm text-gray-900">
                              <Mail className="h-4 w-4 mr-2 text-gray-400" />
                              {request.email}
                            </div>
                            {request.telephone && (
                              <div className="flex items-center text-sm text-gray-500">
                                <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                {request.telephone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div>
                            {request.posteOccupe && (
                              <p className="text-sm text-gray-900">{request.posteOccupe}</p>
                            )}
                            {request.departementSouhaite && (
                              <p className="text-xs text-gray-500">{request.departementSouhaite}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-2" />
                            {formatDate(request.dateCreation)}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {getStatutBadge(request.statut)}
                        </td>
                        <td className="px-4 py-4 text-right space-x-2">
                          {request.statut === 'EN_ATTENTE' && (
                            <Button
                              size="sm"
                              onClick={() => handleOpenValidation(request)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Traiter
                            </Button>
                          )}
                          {request.statut === 'APPROUVEE' && request.userCree && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/hr/employees/${request.userCree.id}`)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Voir profil
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de validation */}
      {showValidationModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Traiter la demande
                </h2>
                <p className="text-gray-600 mt-1">
                  {selectedRequest.prenoms} {selectedRequest.nom}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowValidationModal(false);
                  setSelectedRequest(null);
                  resetValidationData();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Informations du candidat */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Informations du candidat</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <p className="font-medium">{selectedRequest.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Téléphone:</span>
                    <p className="font-medium">{selectedRequest.telephone || '-'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Poste occupé:</span>
                    <p className="font-medium">{selectedRequest.posteOccupe || '-'}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Département souhaité:</span>
                    <p className="font-medium">{selectedRequest.departementSouhaite || '-'}</p>
                  </div>
                </div>
                {selectedRequest.commentairesDemandeur && (
                  <div className="mt-3">
                    <span className="text-gray-500">Commentaires:</span>
                    <p className="text-sm mt-1">{selectedRequest.commentairesDemandeur}</p>
                  </div>
                )}
              </div>

              {/* Décision */}
              <div>
                <Label>Décision <span className="text-red-500">*</span></Label>
                <div className="flex gap-4 mt-2">
                  <button
                    onClick={() => setValidationData(prev => ({ ...prev, statut: 'APPROUVEE' }))}
                    className={`flex-1 p-4 border-2 rounded-lg ${
                      validationData.statut === 'APPROUVEE'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <CheckCircle className="h-6 w-6 mx-auto mb-2 text-green-600" />
                    <p className="font-medium">Approuver</p>
                  </button>
                  <button
                    onClick={() => setValidationData(prev => ({ ...prev, statut: 'REJETEE' }))}
                    className={`flex-1 p-4 border-2 rounded-lg ${
                      validationData.statut === 'REJETEE'
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <XCircle className="h-6 w-6 mx-auto mb-2 text-red-600" />
                    <p className="font-medium">Rejeter</p>
                  </button>
                </div>
              </div>

              {/* Champs si approuvé */}
              {validationData.statut === 'APPROUVEE' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <p className="text-sm text-blue-700">
                      Les informations ci-dessous seront utilisées pour créer le compte utilisateur.
                    </p>
                  </div>

                  {/* Matricule */}
                  <div>
                    <Label htmlFor="matricule">
                      Matricule <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="matricule"
                      value={validationData.matriculeAttribue}
                      onChange={(e) => setValidationData(prev => ({ ...prev, matriculeAttribue: e.target.value }))}
                      placeholder="Ex: EMP2025001"
                    />
                  </div>

                  {/* Rôle */}
                  <div>
                    <Label htmlFor="role">
                      Rôle <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={validationData.roleAttribueId}
                      onValueChange={(value) => setValidationData(prev => ({ ...prev, roleAttribueId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role: any) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.nomRole}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Position */}
                  <div>
                    <Label htmlFor="position">Position (optionnel)</Label>
                    <Select
                      value={validationData.positionAttribueeId}
                      onValueChange={(value) => setValidationData(prev => ({ ...prev, positionAttribueeId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une position" />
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

                  {/* Hiérarchie */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Hiérarchie (optionnel)</h4>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="responsable">Responsable de Service</Label>
                        <Select
                          value={validationData.responsableServiceId}
                          onValueChange={(value) => setValidationData(prev => ({ ...prev, responsableServiceId: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez un responsable" />
                          </SelectTrigger>
                          <SelectContent>
                            {managers
                              .filter((m: any) => m.roles.some((r: any) => ['MANAGER', 'RH'].includes(r.role.nomRole)))
                              .map((manager: any) => (
                                <SelectItem key={manager.id} value={manager.id}>
                                  {manager.nom} {manager.prenoms} ({manager.email})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="superieur">Supérieur Direct</Label>
                        <Select
                          value={validationData.superieurDirectId}
                          onValueChange={(value) => setValidationData(prev => ({ ...prev, superieurDirectId: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez un supérieur" />
                          </SelectTrigger>
                          <SelectContent>
                            {managers.map((manager: any) => (
                              <SelectItem key={manager.id} value={manager.id}>
                                {manager.nom} {manager.prenoms} ({manager.email})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="directeur">Directeur de Département</Label>
                        <Select
                          value={validationData.directeurDepartementId}
                          onValueChange={(value) => setValidationData(prev => ({ ...prev, directeurDepartementId: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez un directeur" />
                          </SelectTrigger>
                          <SelectContent>
                            {managers
                              .filter((m: any) => m.roles.some((r: any) => r.role.nomRole === 'DIRECTEUR'))
                              .map((manager: any) => (
                                <SelectItem key={manager.id} value={manager.id}>
                                  {manager.nom} {manager.prenoms} ({manager.email})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Mot de passe temporaire */}
                  <div>
                    <Label htmlFor="password">
                      Mot de passe temporaire <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="password"
                        type="text"
                        value={validationData.motDePasse}
                        onChange={(e) => setValidationData(prev => ({ ...prev, motDePasse: e.target.value }))}
                        placeholder="Mot de passe temporaire"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const tempPassword = `Temp${Math.random().toString(36).slice(-8)}!`;
                          setValidationData(prev => ({ ...prev, motDePasse: tempPassword }));
                        }}
                      >
                        <Key className="h-4 w-4 mr-1" />
                        Générer
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Ce mot de passe sera envoyé par email à l'utilisateur
                    </p>
                  </div>
                </div>
              )}

              {/* Commentaires RH */}
              <div>
                <Label htmlFor="commentaires">Commentaires RH</Label>
                <textarea
                  id="commentaires"
                  value={validationData.commentairesRH}
                  onChange={(e) => setValidationData(prev => ({ ...prev, commentairesRH: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Ajoutez des commentaires (optionnel)"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowValidationModal(false);
                  setSelectedRequest(null);
                  resetValidationData();
                }}
              >
                Annuler
              </Button>
              <Button
                onClick={handleValidate}
                disabled={validateMutation.isPending}
                className={
                  validationData.statut === 'APPROUVEE'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }
              >
                {validateMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Traitement...
                  </>
                ) : validationData.statut === 'APPROUVEE' ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approuver et Créer le Compte
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 mr-2" />
                    Rejeter la Demande
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}






