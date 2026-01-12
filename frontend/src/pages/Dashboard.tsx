import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import authService from '../services/auth.service';
import absenceService from '../services/absence.service';
import userService from '../services/user.service';
import { formatDate, getStatusColor, getStatusLabel } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  // Récupérer le solde de congés
  const { data: leaveBalance } = useQuery({
    queryKey: ['leave-balance'],
    queryFn: () => userService.getLeaveBalance(),
  });

  // Récupérer les demandes récentes
  const { data: recentRequests } = useQuery({
    queryKey: ['my-requests-recent'],
    queryFn: () => absenceService.getMyRequests(),
  });

  // Récupérer les validations en attente (si manager/directeur/RH)
  const { data: pendingValidations } = useQuery({
    queryKey: ['pending-validations'],
    queryFn: () => absenceService.getPendingValidations(),
    enabled: authService.hasAnyRole(['MANAGER', 'DIRECTEUR', 'RH']),
  });

  const stats = [
    {
      title: 'Jours Acquis',
      value: leaveBalance?.joursAcquis || 0,
      icon: CalendarDays,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      title: 'Jours Pris',
      value: leaveBalance?.joursPris || 0,
      icon: CheckCircle,
      color: 'text-green-600 bg-green-100',
    },
    {
      title: 'Jours Restants',
      value: leaveBalance?.joursRestants || 0,
      icon: TrendingUp,
      color: 'text-primary bg-primary/10',
    },
    {
      title: 'En Attente',
      value: leaveBalance?.joursEnAttente || 0,
      icon: Clock,
      color: 'text-orange-600 bg-orange-100',
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Bonjour, {currentUser?.prenoms} 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Bienvenue sur votre tableau de bord AGROCI RH
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
            <CardDescription>Accès rapide aux fonctionnalités principales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                className="h-20 flex flex-col items-center justify-center space-y-2"
                onClick={() => navigate('/absences/new')}
              >
                <CalendarDays className="h-6 w-6" />
                <span>Nouvelle Demande</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2"
                onClick={() => navigate('/absences/my-requests')}
              >
                <Clock className="h-6 w-6" />
                <span>Mes Demandes</span>
              </Button>

              {authService.hasAnyRole(['MANAGER', 'DIRECTEUR', 'RH']) && (
                <Button
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center space-y-2"
                  onClick={() => navigate('/validations')}
                >
                  <CheckCircle className="h-6 w-6" />
                  <span>Validations ({pendingValidations?.length || 0})</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Demandes Récentes</CardTitle>
            <CardDescription>Vos dernières demandes d'absence</CardDescription>
          </CardHeader>
          <CardContent>
            {recentRequests && recentRequests.length > 0 ? (
              <div className="space-y-4">
                {recentRequests.slice(0, 5).map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {request.typeAbsence.libelle}
                      </p>
                      <p className="text-sm text-gray-600">
                        Du {formatDate(request.dateDebut)} au {formatDate(request.dateFin)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {request.numeroDemande}
                      </p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-medium text-gray-600">
                        {request.dureeJours} jour(s)
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          request.statutGlobal
                        )}`}
                      >
                        {getStatusLabel(request.statutGlobal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-8 text-gray-500">
                Aucune demande pour le moment
              </p>
            )}
          </CardContent>
        </Card>

        {/* Pending Validations for Managers */}
        {authService.hasAnyRole(['MANAGER', 'DIRECTEUR', 'RH']) &&
          pendingValidations &&
          pendingValidations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Validations en Attente</CardTitle>
                <CardDescription>
                  Demandes nécessitant votre validation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingValidations.slice(0, 5).map((validation) => (
                    <div
                      key={validation.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {validation.demande.user.prenoms} {validation.demande.user.nom}
                        </p>
                        <p className="text-sm text-gray-600">
                          {validation.demande.typeAbsence.libelle} - 
                          {validation.demande.dureeJours} jour(s)
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Niveau {validation.niveauValidation}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => navigate('/validations')}
                      >
                        Valider
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
      </div>
    </MainLayout>
  );
};

export default Dashboard;


