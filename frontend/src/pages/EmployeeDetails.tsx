import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Briefcase,
  CreditCard,
  Shield,
  AlertCircle,
  ArrowLeft,
  FileText,
  Users,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import userService from '../services/user.service';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

const EmployeeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: employee, isLoading, error } = useQuery({
    queryKey: ['employee-details', id],
    queryFn: () => userService.getEmployeeDetails(id!),
    enabled: !!id,
    onError: () => {
      toast.error('Impossible de charger les détails de l\'employé');
    },
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-500">Chargement des détails...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !employee) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-64">
          <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
          <p className="text-xl text-gray-700">Employé non trouvé</p>
          <Button onClick={() => navigate('/hr/new-employees')} className="mt-4">
            Retour à la liste
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </div>

        {/* Informations principales */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-3xl">
                {employee.prenoms?.charAt(0)}
                {employee.nom?.charAt(0)}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900">
                  {employee.prenoms} {employee.nom}
                </h1>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {employee.email}
                  </span>
                  {employee.profile?.telPrincipal && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {employee.profile.telPrincipal}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Profil complété le{' '}
                    {employee.profile?.dateCompletProfil
                      ? formatDate(employee.profile.dateCompletProfil)
                      : 'Non complété'}
                  </span>
                </div>
                {employee.positions && employee.positions.length > 0 && (
                  <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
                    <Briefcase className="h-4 w-4 mr-2" />
                    {employee.positions[0].position.nomPoste} -{' '}
                    {employee.positions[0].position.departement}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Informations personnelles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations Personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Matricule" value={employee.matricule} />
              <InfoRow label="Genre" value={employee.genre || 'Non renseigné'} />
              <InfoRow
                label="Date de naissance"
                value={employee.dateNaissance ? formatDate(employee.dateNaissance) : 'Non renseigné'}
              />
              <InfoRow label="Lieu de naissance" value={employee.lieuNaissance || 'Non renseigné'} />
              <InfoRow label="Nationalité" value={employee.nationalite || 'Non renseigné'} />
              <InfoRow
                label="Situation matrimoniale"
                value={employee.situationMatrimoniale || 'Non renseigné'}
              />
              <InfoRow
                label="Nombre d'enfants"
                value={employee.nombreEnfants?.toString() || '0'}
              />
            </CardContent>
          </Card>

          {/* Coordonnées */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Coordonnées
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Email" value={employee.email} />
              <InfoRow
                label="Téléphone principal"
                value={employee.profile?.telPrincipal || 'Non renseigné'}
              />
              <InfoRow
                label="Téléphone secondaire"
                value={employee.profile?.telSecondaire || 'Non renseigné'}
              />
              <InfoRow
                label="Adresse"
                value={employee.adresseGeographique || 'Non renseigné'}
              />
            </CardContent>
          </Card>

          {/* Pièce d'identité */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Pièce d'Identité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow
                label="Type"
                value={employee.profile?.naturePieceIdentite || 'Non renseigné'}
              />
              <InfoRow
                label="Numéro"
                value={employee.profile?.numeroPieceIdentite || 'Non renseigné'}
              />
              <InfoRow
                label="Date de délivrance"
                value={
                  employee.profile?.dateDelivrance
                    ? formatDate(employee.profile.dateDelivrance)
                    : 'Non renseigné'
                }
              />
              <InfoRow
                label="Date d'expiration"
                value={
                  employee.profile?.dateExpiration
                    ? formatDate(employee.profile.dateExpiration)
                    : 'Non renseigné'
                }
              />
              <InfoRow
                label="Pays de délivrance"
                value={employee.profile?.paysDelivrance || 'Non renseigné'}
              />
            </CardContent>
          </Card>

          {/* Informations professionnelles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Informations Professionnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Numéro CNPS" value={employee.profile?.numeroCnps || 'Non renseigné'} />
              <InfoRow label="Diplômes" value={employee.profile?.diplomes || 'Non renseigné'} />
              <InfoRow label="Banque" value={employee.profile?.nomBanque || 'Non renseigné'} />
              <InfoRow
                label="Compte bancaire"
                value={employee.profile?.numeroCompteBancaire || 'Non renseigné'}
              />
              <div className="pt-3 border-t">
                <p className="text-sm font-medium text-gray-700 mb-2">Tailles</p>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-gray-500">Chaussures</p>
                    <p className="font-medium">{employee.profile?.pointureChaussure || '-'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">T-shirt</p>
                    <p className="font-medium">{employee.profile?.tailleTeeShirt || '-'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Pantalon</p>
                    <p className="font-medium">{employee.profile?.taillePantalon || '-'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CMU */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                CMU (Couverture Maladie Universelle)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow
                label="Possède un numéro CMU"
                value={employee.profile?.aNumeroCmu ? 'Oui' : 'Non'}
              />
              {!employee.profile?.aNumeroCmu && employee.profile?.raisonNumeroCmu && (
                <InfoRow label="Raison" value={employee.profile.raisonNumeroCmu} />
              )}
            </CardContent>
          </Card>

          {/* Contact d'urgence */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Contact d'Urgence
              </CardTitle>
            </CardHeader>
            <CardContent>
              {employee.contactsUrgence && employee.contactsUrgence.length > 0 ? (
                <div className="space-y-4">
                  {employee.contactsUrgence.map((contact: any) => (
                    <div key={contact.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold">
                          {contact.prenom} {contact.nom}
                        </p>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Priorité {contact.ordrePriorite}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>Lien: {contact.lienFiliation}</p>
                        <p>Téléphone: {contact.numeroTelephone}</p>
                        <p>Localisation: {contact.situationGeographique}</p>
                        {contact.quartier && <p>Quartier: {contact.quartier}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Aucun contact d'urgence enregistré</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Hiérarchie */}
        {employee.hierarchieEmploye && employee.hierarchieEmploye.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Hiérarchie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {employee.hierarchieEmploye[0].superieurDirect && (
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Supérieur Direct</p>
                    <p className="font-semibold">
                      {employee.hierarchieEmploye[0].superieurDirect.prenoms}{' '}
                      {employee.hierarchieEmploye[0].superieurDirect.nom}
                    </p>
                    <p className="text-sm text-gray-600">
                      {employee.hierarchieEmploye[0].superieurDirect.email}
                    </p>
                  </div>
                )}
                {employee.hierarchieEmploye[0].directeurDepartement && (
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Directeur de Département</p>
                    <p className="font-semibold">
                      {employee.hierarchieEmploye[0].directeurDepartement.prenoms}{' '}
                      {employee.hierarchieEmploye[0].directeurDepartement.nom}
                    </p>
                    <p className="text-sm text-gray-600">
                      {employee.hierarchieEmploye[0].directeurDepartement.email}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

// Composant réutilisable pour afficher une ligne d'information
const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
    <span className="text-sm font-medium text-gray-500">{label}</span>
    <span className="text-sm text-gray-900 text-right max-w-[60%]">{value}</span>
  </div>
);

export default EmployeeDetails;




