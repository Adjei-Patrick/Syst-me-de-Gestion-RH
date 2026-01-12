import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Users, Calendar, CheckCircle, Clock, XCircle, TrendingUp, 
  AlertCircle, FileText, BarChart3, PieChart, UserPlus, UserCheck 
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import absenceService from '../services/absence.service';
import userService from '../services/user.service';
import { formatDate } from '../lib/utils';

const HRDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());

  // Récupérer les statistiques
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['absence-stats', yearFilter],
    queryFn: () => absenceService.getStats({ annee: yearFilter }),
  });

  // Récupérer les demandes en attente
  const { data: pendingValidations } = useQuery({
    queryKey: ['pending-validations-rh'],
    queryFn: () => absenceService.getPendingValidations(),
  });

  // Récupérer toutes les demandes récentes
  const { data: recentRequests } = useQuery({
    queryKey: ['recent-requests', yearFilter],
    queryFn: () => absenceService.getMyRequests({ annee: yearFilter }),
  });

  // Calculer les statistiques locales
  const totalPending = pendingValidations?.length || 0;
  const totalRequests = recentRequests?.length || 0;
  const approvedRequests = recentRequests?.filter((r: any) => r.statutGlobal === 'APPROUVEE').length || 0;
  const rejectedRequests = recentRequests?.filter((r: any) => r.statutGlobal === 'REJETEE').length || 0;
  const totalDays = stats?.totalJours || 0;

  // Taux d'approbation
  const approvalRate = totalRequests > 0 ? ((approvedRequests / totalRequests) * 100).toFixed(1) : 0;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard RH</h1>
            <p className="text-gray-500 mt-1">Vue d'ensemble des ressources humaines</p>
          </div>
          <div className="flex gap-3">
            <Select value={yearFilter.toString()} onValueChange={(v) => setYearFilter(parseInt(v))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={(new Date().getFullYear()).toString()}>
                  {new Date().getFullYear()}
                </SelectItem>
                <SelectItem value={(new Date().getFullYear() - 1).toString()}>
                  {new Date().getFullYear() - 1}
                </SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              Exporter
            </Button>
          </div>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Demandes en attente</p>
                  <p className="text-3xl font-bold text-orange-600">{totalPending}</p>
                  <p className="text-xs text-gray-500 mt-1">Nécessitent validation</p>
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
                  <p className="text-sm font-medium text-gray-500">Demandes approuvées</p>
                  <p className="text-3xl font-bold text-green-600">{approvedRequests}</p>
                  <p className="text-xs text-gray-500 mt-1">Cette année</p>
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
                  <p className="text-sm font-medium text-gray-500">Total jours d'absence</p>
                  <p className="text-3xl font-bold text-blue-600">{totalDays}</p>
                  <p className="text-xs text-gray-500 mt-1">Jours approuvés</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Taux d'approbation</p>
                  <p className="text-3xl font-bold text-purple-600">{approvalRate}%</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {approvedRequests}/{totalRequests} demandes
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistiques détaillées */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Par statut */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Répartition par Statut
              </CardTitle>
              <CardDescription>Distribution des demandes selon leur statut</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.byStatus?.map((stat: any) => (
                  <div key={stat.statutGlobal} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {stat.statutGlobal === 'APPROUVEE' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {stat.statutGlobal === 'REJETEE' && <XCircle className="h-5 w-5 text-red-500" />}
                      {stat.statutGlobal === 'EN_ATTENTE' && <Clock className="h-5 w-5 text-orange-500" />}
                      {stat.statutGlobal === 'EN_COURS' && <AlertCircle className="h-5 w-5 text-blue-500" />}
                      <span className="font-medium">{stat.statutGlobal.replace('_', ' ')}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{stat._count}</p>
                      <p className="text-xs text-gray-500">
                        {totalRequests > 0 ? ((stat._count / totalRequests) * 100).toFixed(1) : 0}%
                      </p>
                    </div>
                  </div>
                ))}
                {(!stats?.byStatus || stats.byStatus.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Aucune donnée disponible</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Par type d'absence */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Répartition par Type
              </CardTitle>
              <CardDescription>Distribution selon le type d'absence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.byType?.slice(0, 5).map((stat: any) => (
                  <div key={stat.typeAbsenceId} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Type {stat.typeAbsenceId.slice(0, 8)}...</span>
                      <span className="text-gray-500">
                        {stat._count} demandes • {stat._sum?.dureeJours || 0} jours
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{
                          width: `${totalRequests > 0 ? (stat._count / totalRequests) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                {(!stats?.byType || stats.byType.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Aucune donnée disponible</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Demandes récentes */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Demandes Récentes</CardTitle>
                <CardDescription>Dernières demandes d'absence soumises</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                Voir tout
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentRequests?.slice(0, 5).map((request: any) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                      {request.user?.prenoms?.[0] || 'U'}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{request.typeAbsence.libelle}</p>
                      <p className="text-sm text-gray-500">
                        {request.user?.prenoms} {request.user?.nom} • {request.dureeJours} jour(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatDate(request.dateDebut)} - {formatDate(request.dateFin)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(request.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="ml-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        request.statutGlobal === 'APPROUVEE'
                          ? 'bg-green-100 text-green-800'
                          : request.statutGlobal === 'REJETEE'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {request.statutGlobal.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
              {(!recentRequests || recentRequests.length === 0) && (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Aucune demande récente</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/hr/registration-requests')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <UserCheck className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="font-semibold">Demandes d'inscription</p>
                  <p className="text-sm text-gray-500">Gérer les comptes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/hr/new-employees')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold">Nouveaux Employés</p>
                  <p className="text-sm text-gray-500">Profils complétés</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate('/validations')}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold">Validations en Attente</p>
                  <p className="text-sm text-gray-500">{totalPending} demandes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold">Rapports Détaillés</p>
                  <p className="text-sm text-gray-500">Analyses approfondies</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};

export default HRDashboard;


