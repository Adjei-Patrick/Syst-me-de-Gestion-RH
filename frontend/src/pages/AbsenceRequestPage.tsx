import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import AbsenceRequestForm from '../components/forms/AbsenceRequestForm';

const AbsenceRequestPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/absences/my-requests');
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <AbsenceRequestForm onSuccess={handleSuccess} />
      </div>
    </MainLayout>
  );
};

export default AbsenceRequestPage;







