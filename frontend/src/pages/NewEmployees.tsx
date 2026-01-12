import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Users, Eye, Clock, CheckCircle2, Phone, Mail, Calendar } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import userService from '../services/user.service';
import { formatDate, getInitials } from '../lib/utils';

const NewEmployees: React.FC = () => {
  const navigate = useNavigate();

  const { data: newEmployees, isLoading } = useQuery({
    queryKey: ['new-employees'],
    queryFn: () => userService.getNewEmployees(50),
  });

  const getProfileCompletionBadge = (dateCompletProfil: string | null) => {
    if (!dateCompletProfil) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          <Clock className="h-3 w-3 mr-1" />
          En attente
        </span>
      );
    }

    const completionDate = new Date(dateCompletProfil);
    const daysSinceCompletion = Math.floor(
      (new Date().getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceCompletion <= 7) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Nouveau ({daysSinceCompletion}j)
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Complété
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Nouveaux Employés</h1>
            <p className="text-gray-500 mt-1">
              Profils récemment complétés par les employés
            </p>
          </div>
          <Button onClick={() => navigate('/hr-dashboard')}>
            Retour au Dashboard RH
          </Button>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total</p>
                  <p className="text-3xl font-bold text-primary">
                    {newEmployees?.length || 0}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-full">
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Cette semaine</p>
                  <p className="text-3xl font-bold text-green-600">
                    {newEmployees?.filter((emp: any) => {
                      if (!emp.profile?.dateCompletProfil) return false;
                      const days = Math.floor(
                        (new Date().getTime() -
                          new Date(emp.profile.dateCompletProfil).getTime()) /
                          (1000 * 60 * 60 * 24)
                      );
                      return days <= 7;
                    }).length || 0}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">En attente</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {newEmployees?.filter((emp: any) => !emp.profile?.dateCompletProfil)
                      .length || 0}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Liste des employés */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Liste des Employés
            </CardTitle>
            <CardDescription>
              Cliquez sur un employé pour voir tous les détails
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">
                Chargement des employés...
              </div>
            ) : newEmployees && newEmployees.length > 0 ? (
              <div className="space-y-3">
                {newEmployees.map((employee: any) => (
                  <div
                    key={employee.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Avatar */}
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                        {getInitials(employee.prenoms, employee.nom)}
                      </div>

                      {/* Informations */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">
                            {employee.prenoms} {employee.nom}
                          </p>
                          {getProfileCompletionBadge(
                            employee.profile?.dateCompletProfil
                          )}
                        </div>

                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {employee.email}
                          </span>
                          {employee.profile?.telPrincipal && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {employee.profile.telPrincipal}
                            </span>
                          )}
                          {employee.profile?.dateCompletProfil && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Complété le{' '}
                              {formatDate(employee.profile.dateCompletProfil)}
                            </span>
                          )}
                        </div>

                        {/* Poste */}
                        {employee.positions && employee.positions.length > 0 && (
                          <p className="text-xs text-gray-400 mt-1">
                            {employee.positions[0].position.nomPoste} -{' '}
                            {employee.positions[0].position.departement}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Bouton Voir */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/hr/employees/${employee.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>Aucun nouvel employé pour le moment.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default NewEmployees;




