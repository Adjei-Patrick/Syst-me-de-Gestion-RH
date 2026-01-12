import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function RegisterSuccess() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        {/* Icône de succès */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-green-400 opacity-20 rounded-full animate-ping" />
            <div className="relative bg-green-100 rounded-full p-4">
              <CheckCircle className="h-20 w-20 text-green-600" />
            </div>
          </div>
        </div>

        {/* Titre */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Demande envoyée !
        </h1>

        {/* Message principal */}
        <p className="text-gray-600 text-lg mb-6">
          Votre demande d'inscription a été transmise avec succès au service des Ressources Humaines.
        </p>

        {/* Informations sur la suite */}
        <div className="bg-blue-50 rounded-lg p-6 mb-6 text-left">
          <div className="flex items-start gap-3">
            <Mail className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Prochaines étapes :
              </h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Votre demande sera examinée par le service RH</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Vous recevrez un email de confirmation dans les plus brefs délais</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Si votre demande est approuvée, vous recevrez vos identifiants de connexion</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Vous pourrez alors vous connecter et compléter votre profil</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Note */}
        <p className="text-sm text-gray-500 mb-6">
          Pensez à vérifier vos spams si vous ne recevez pas d'email dans les prochains jours.
        </p>

        {/* Bouton de retour */}
        <Link to="/login">
          <Button className="w-full bg-green-600 hover:bg-green-700">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à la page de connexion
          </Button>
        </Link>

        {/* Contact RH */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Une question ?{' '}
            <a href="mailto:rh@agroci.com" className="text-green-600 hover:text-green-700 font-medium">
              Contactez le service RH
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}






