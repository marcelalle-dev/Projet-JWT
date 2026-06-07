import LoginLayout from '@/app/components/LoginLayout';
import LoginForm from '@/app/components/LoginForm';

export const metadata = {
  title: 'Connexion - Pocket Logistics',
  description: 'Connectez-vous à votre compte Pocket Logistics',
};

export default function LoginPage() {
  return (
    <LoginLayout
      title="Bon retour parmi nous"
      description="Veuillez saisir vos identifiants pour accéder à l'Assistant Logistique."
      backgroundImage="/warehouse-login.jpg"
    >
      <LoginForm />
    </LoginLayout>
  );
}
