import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Calendar, Clock, CheckCircle, AlertCircle, 
  TrendingUp, UserCheck, UserX 
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import absenceService from '../services/absence.service';
import { formatDate } from '../lib/utils';

const TeamDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Récupérer les validations en attente pour mon équipe
  const { data: pendingValidations, isLoading } = useQuery({
    queryKey: ['my-team-validations'],
    queryFn: () => absenceService.getPendingValidations(),
  });

  // Récupérer les demandes récentes de mon équipe
  const { data: teamRequests } = useQuery({
    queryKey: ['team-requests'],
    queryFn: () => absenceService.getMyRequests(),
  });

  // Calculer les statistiques
  const totalPending = pendingValidations?.length || 0;
  const uniqueEmployees = new Set(pendingValidations?.map((v: any) => v.demande.userId) || []).size;
  const totalDaysRequested = pendingValidations?.reduce((sum: number, v: any) => sum + v.demande.dureeJours, 0) || 0;

  // Demandes récentes (7 derniers jours)
  const recentRequests = teamRequests?.filter((r: any) => {
    const createdDate = new Date(r.createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return createdDate >= weekAgo;
  }) || [];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Équipe</h1>
            <p className="text-gray-500 mt-1">Gérez les demandes d'absence de votre équipe</p>
          </div>
          <Button onClick={() => navigate('/validations')}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Voir toutes les validations
          </Button>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">En attente</p>
                  <p className="text-3xl font-bold text-orange-600">{totalPending}</p>
                  <p className="text-xs text-gray-500 mt-1">Demandes à valider</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Employés concernés</p>
                  <p className="text-3xl font-bold text-blue-600">{uniqueEmployees}</p>
                  <p className="text-xs text-gray-500 mt-1">Membres d'équipe</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Jours demandés</p>
                  <p className="text-3xl font-bold text-purple-600">{totalDaysRequested}</p>
                  <p className="text-xs text-gray-500 mt-1">Total en attente</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Calendar className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Cette semaine</p>
                  <p className="text-3xl font-bold text-green-600">{recentRequests.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Nouvelles demandes</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Demandes urgentes */}
        {totalPending > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                  <CardTitle className="text-orange-900">Demandes en Attente de Validation</CardTitle>
                </div>
                <Button 
                  variant="default"
                  className="bg-orange-600 hover:bg-orange-700"
                  onClick={() => navigate('/validations')}
                >
                  Valider maintenant
                </Button>
              </div>
              <CardDescription className="text-orange-700">
                {totalPending} demande{totalPending > 1 ? 's' : ''} nécessite{totalPending > 1 ? 'nt' : ''} votre attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingValidations?.slice(0, 3).map((validation: any) => {
                  const request = validation.demande;
                  return (
                    <div
                      key={validation.id}
                      className="flex items-center justify-between p-4 bg-white rounded-lg border border-orange-200"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                          {request.user.prenoms[0]}{request.user.nom[0]}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{request.user.prenoms} {request.user.nom}</p>
                          <p className="text-sm text-gray-600">
                            {request.typeAbsence.libelle} • {request.dureeJours} jour(s)
                          </p>
                          <p className="text-xs text-gray-500">
                            Du {formatDate(request.dateDebut)} au {formatDate(request.dateFin)}
                          </p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => navigate('/validations')}
                      >
                        Examiner
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Vue d'ensemble de l'équipe */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activité récente */}
          <Card>
            <CardHeader>
              <CardTitle>Activité Récente</CardTitle>
              <CardDescription>Demandes des 7 derniers jours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentRequests.length > 0 ? (
                  recentRequests.slice(0, 5).map((request: any) => (
                    <div key={request.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                      <div className={`p-2 rounded-lg ${
                        request.statutGlobal === 'APPROUVEE' ? 'bg-green-100' :
                        request.statutGlobal === 'REJETEE' ? 'bg-red-100' :
                        'bg-orange-100'
                      }`}>
                        {request.statutGlobal === 'APPROUVEE' ? (
                          <UserCheck className="h-4 w-4 text-green-600" />
                        ) : request.statutGlobal === 'REJETEE' ? (
                          <UserX className="h-4 w-4 text-red-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-orange-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {request.user?.prenoms} {request.user?.nom}
                        </p>
                        <p className="text-xs text-gray-500">
                          {request.typeAbsence.libelle} • {request.dureeJours} jour(s)
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                        request.statutGlobal === 'APPROUVEE' ? 'bg-green-100 text-green-800' :
                        request.statutGlobal === 'REJETEE' ? 'bg-red-100 text-red-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {request.statutGlobal.replace('_', ' ')}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Aucune activité récente</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Statistiques par type */}
          <Card>
            <CardHeader>
              <CardTitle>Types d'Absence</CardTitle>
              <CardDescription>Répartition des demandes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamRequests && teamRequests.length > 0 ? (
                  (() => {
                    // Grouper par type d'absence
                    const byType = teamRequests.reduce((acc: any, req: any) => {
                      const type = req.typeAbsence.libelle;
                      if (!acc[type]) {
                        acc[type] = { count: 0, days: 0, color: req.typeAbsence.couleurAffichage };
                      }
                      acc[type].count++;
                      acc[type].days += req.dureeJours;
                      return acc;
                    }, {});

                    return Object.entries(byType).map(([type, data]: [string, any]) => (
                      <div key={type} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: data.color }}
                            />
                            <span className="text-sm font-medium">{type}</span>
                          </div>
                          <span className="text-sm text-gray-500">
                            {data.count} demandes • {data.days} jours
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${(data.count / teamRequests.length) * 100}%`,
                              backgroundColor: data.color,
                            }}
                          />
                        </div>
                      </div>
                    ));
                  })()
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Aucune donnée disponible</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions rapides */}
        <Card>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
            <CardDescription>Gérez votre équipe efficacement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-start gap-2"
                onClick={() => navigate('/validations')}
              >
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold">Valider les demandes</p>
                  <p className="text-xs text-gray-500">{totalPending} en attente</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-start gap-2"
                onClick={() => navigate('/my-absences')}
              >
                <Calendar className="h-5 w-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold">Voir toutes les demandes</p>
                  <p className="text-xs text-gray-500">Historique complet</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col items-start gap-2"
              >
                <Users className="h-5 w-5 text-purple-600" />
                <div className="text-left">
                  <p className="font-semibold">Gérer l'équipe</p>
                  <p className="text-xs text-gray-500">Profils et performances</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default TeamDashboard;


