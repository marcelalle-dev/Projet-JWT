import LoginLayout from '@/app/components/LoginLayout';
import ForgotPasswordForm from '@/app/components/ForgotPasswordForm';

export const metadata = {
  title: 'Mot de passe oublié - Pocket Logistics',
  description: 'Réinitialisez votre mot de passe Pocket Logistics',
};

export default function ForgotPasswordPage() {
  return (
    <LoginLayout
      title="Mot de passe oublié"
      description="Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation."
      backgroundImage="/warehouse-login.jpg"
      compact
    >
      <ForgotPasswordForm />
    </LoginLayout>
  );
}
