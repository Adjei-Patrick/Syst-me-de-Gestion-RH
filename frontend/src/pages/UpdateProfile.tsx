import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import CompleteProfileForm from '../components/forms/CompleteProfileForm';

const UpdateProfile: React.FC = () => {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="container mx-auto py-6 px-4">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au tableau de bord
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Mise à jour du profil</h1>
          <p className="text-gray-600 mt-2">
            Modifiez vos informations personnelles. Une notification sera envoyée aux RH pour validation.
          </p>
        </div>

        <CompleteProfileForm isUpdateMode={true} />
      </div>
    </MainLayout>
  );
};

export default UpdateProfile;

