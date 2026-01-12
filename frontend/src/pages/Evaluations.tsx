import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle, Clock, FileText, TrendingUp, AlertCircle } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import evaluationService from '../services/evaluation.service';
import { formatDate } from '../lib/utils';

const Evaluations: React.FC = () => {
  const navigate = useNavigate();

  // Récupérer les campagnes actives
  const { data: activeCampaigns, isLoading: loadingActive, error: errorActive } = useQuery({
    queryKey: ['active-campaigns'],
    queryFn: () => evaluationService.getActiveCampaigns(),
    retry: false,
    refetchOnWindowFocus: false,
  });

  // Récupérer mes évaluations
  const { data: myEvaluations, isLoading: loadingMy, error: errorMy } = useQuery({
    queryKey: ['my-evaluations'],
    queryFn: () => evaluationService.getMyEvaluations(),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const completedCount = myEvaluations?.length || 0;
  const pendingCount = activeCampaigns?.length || 0;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Évaluations</h1>
            <p className="text-gray-500 mt-1">Gérez vos évaluations de performance</p>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Campagnes actives</p>
                  <p className="text-3xl font-bold text-blue-600">{pendingCount}</p>
                  <p className="text-xs text-gray-500 mt-1">À compléter</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Évaluations complétées</p>
                  <p className="text-3xl font-bold text-green-600">{completedCount}</p>
                  <p className="text-xs text-gray-500 mt-1">Total soumises</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Taux de participation</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {pendingCount > 0 ? Math.round((completedCount / pendingCount) * 100) : 0}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Cette année</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Campagnes actives */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Campagnes Actives</CardTitle>
                <CardDescription>Complétez vos évaluations avant la date limite</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loadingActive ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : activeCampaigns && activeCampaigns.length > 0 ? (
              <div className="space-y-4">
                {activeCampaigns.map((campaign: any) => {
                  const hasCompleted = myEvaluations?.some(
                    (e: any) => e.campagneId === campaign.id
                  );
                  const daysLeft = Math.ceil(
                    (new Date(campaign.dateFin).getTime() - new Date().getTime()) /
                      (1000 * 60 * 60 * 24)
                  );

                  return (
                    <div
                      key={campaign.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-primary/10 rounded-lg">
                              <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">{campaign.titre}</h3>
                              <p className="text-sm text-gray-500">
                                {campaign.type.replace('_', ' ')} {campaign.annee}
                              </p>
                            </div>
                          </div>
                          {campaign.description && (
                            <p className="text-sm text-gray-600 mb-3">{campaign.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(campaign.dateDebut)} - {formatDate(campaign.dateFin)}
                            </span>
                            <span
                              className={`font-medium ${
                                daysLeft <= 3 ? 'text-red-600' : 'text-orange-600'
                              }`}
                            >
                              {daysLeft > 0 ? `${daysLeft} jours restants` : 'Expire aujourd\'hui'}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          {hasCompleted ? (
                            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm font-medium">Complétée</span>
                            </div>
                          ) : (
                            <Button onClick={() => navigate(`/evaluations/${campaign.id}`)}>
                              Commencer
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Aucune campagne active</p>
                <p className="text-sm mt-1">
                  Aucune évaluation n'est disponible pour le moment
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Historique des évaluations */}
        <Card>
          <CardHeader>
            <CardTitle>Historique de mes Évaluations</CardTitle>
            <CardDescription>Toutes vos évaluations soumises</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingMy ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : myEvaluations && myEvaluations.length > 0 ? (
              <div className="space-y-3">
                {myEvaluations.map((evaluation: any) => (
                  <div
                    key={evaluation.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{evaluation.campagne.titre}</p>
                        <p className="text-sm text-gray-500">
                          Soumise le {formatDate(evaluation.dateSubmission)}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Voir les détails
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>Aucune évaluation complétée</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Evaluations;


