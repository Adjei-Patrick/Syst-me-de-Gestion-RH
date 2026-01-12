import React from 'react';
import { useNavigate } from 'react-router-dom';
import CompleteProfileForm from '../components/forms/CompleteProfileForm';

const CompleteProfilePage: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <CompleteProfileForm onSuccess={handleSuccess} />
    </div>
  );
};

export default CompleteProfilePage;


