import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import absenceService from '../services/absence.service';
import { formatDate, getStatusColor, getStatusLabel } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

const MyAbsences: React.FC = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear());

  // Récupérer mes demandes
  const { data: requests, isLoading, refetch } = useQuery({
    queryKey: ['my-absences', statusFilter, yearFilter],
    queryFn: () => absenceService.getMyRequests({
      statut: statusFilter === 'ALL' ? undefined : statusFilter,
      annee: yearFilter,
    }),
  });

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case 'APPROUVEE':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'REJETEE':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'EN_ATTENTE':
      case 'EN_COURS':
        return <Clock className="h-5 w-5 text-orange-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getValidationProgress = (validations: any[]) => {
    const approved = validations.filter(v => v.statut === 'APPROUVE').length;
    const total = validations.length;
    return `${approved}/${total}`;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header avec actions */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mes Demandes d'Absence</h1>
            <p className="text-gray-500 mt-1">Consultez et suivez vos demandes de congés</p>
          </div>
          <Button onClick={() => navigate('/absence-request')}>
            <Calendar className="mr-2 h-4 w-4" />
            Nouvelle Demande
          </Button>
        </div>

        {/* Filtres */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Statut</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tous les statuts</SelectItem>
                    <SelectItem value="EN_ATTENTE">En attente</SelectItem>
                    <SelectItem value="EN_COURS">En cours</SelectItem>
                    <SelectItem value="APPROUVEE">Approuvée</SelectItem>
                    <SelectItem value="REJETEE">Rejetée</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Année</label>
                <Select value={yearFilter.toString()} onValueChange={(v) => setYearFilter(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={(new Date().getFullYear()).toString()}>
                      {new Date().getFullYear()}
                    </SelectItem>
                    <SelectItem value={(new Date().getFullYear() - 1).toString()}>
                      {new Date().getFullYear() - 1}
                    </SelectItem>
                    <SelectItem value={(new Date().getFullYear() + 1).toString()}>
                      {new Date().getFullYear() + 1}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Liste des demandes */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 animate-spin" />
                  <p>Chargement de vos demandes...</p>
                </div>
              </CardContent>
            </Card>
          ) : requests && requests.length > 0 ? (
            requests.map((request: any) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {getStatusIcon(request.statutGlobal)}
                        <div>
                          <h3 className="font-semibold text-lg">{request.typeAbsence.libelle}</h3>
                          <p className="text-sm text-gray-500">Demande N° {request.numeroDemande}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Période</p>
                            <p className="text-sm font-medium">
                              {formatDate(request.dateDebut)} - {formatDate(request.dateFin)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Durée</p>
                            <p className="text-sm font-medium">{request.dureeJours} jour(s)</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Validation</p>
                            <p className="text-sm font-medium">
                              {getValidationProgress(request.validations)} niveaux
                            </p>
                          </div>
                        </div>
                      </div>

                      {request.motif && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <p className="text-xs text-gray-500 mb-1">Motif</p>
                          <p className="text-sm">{request.motif}</p>
                        </div>
                      )}
                    </div>

                    <div className="ml-4 flex flex-col items-end gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.statutGlobal)}`}>
                        {getStatusLabel(request.statutGlobal)}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // TODO: Implémenter la modal de détails
                          console.log('Voir détails:', request.id);
                        }}
                      >
                        Voir Détails
                      </Button>
                    </div>
                  </div>

                  {/* Timeline des validations */}
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs font-semibold text-gray-500 mb-3">PROGRESSION DE LA VALIDATION</p>
                    <div className="flex items-center gap-2">
                      {request.validations.map((validation: any, idx: number) => (
                        <React.Fragment key={validation.id}>
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              validation.statut === 'APPROUVE' ? 'bg-green-500 text-white' :
                              validation.statut === 'REJETE' ? 'bg-red-500 text-white' :
                              'bg-gray-200 text-gray-500'
                            }`}>
                              {validation.statut === 'APPROUVE' ? <CheckCircle className="h-4 w-4" /> :
                               validation.statut === 'REJETE' ? <XCircle className="h-4 w-4" /> :
                               <span className="text-xs">{idx + 1}</span>}
                            </div>
                            <div className="text-xs">
                              <p className="font-medium">{validation.roleValidateur.replace('_', ' ')}</p>
                              {validation.dateValidation && (
                                <p className="text-gray-500">{formatDate(validation.dateValidation)}</p>
                              )}
                            </div>
                          </div>
                          {idx < request.validations.length - 1 && (
                            <div className={`h-0.5 w-12 ${
                              validation.statut === 'APPROUVE' ? 'bg-green-500' : 'bg-gray-200'
                            }`} />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium mb-2">Aucune demande trouvée</p>
                  <p className="text-sm mb-4">Vous n'avez pas encore de demandes d'absence</p>
                  <Button onClick={() => navigate('/absence-request')}>
                    Créer une demande
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default MyAbsences;


