import LoginLayout from '@/app/components/LoginLayout';
import RegisterForm from '@/app/components/RegisterForm';

export const metadata = {
  title: 'Inscription - Pocket Logistics',
  description: 'Créez votre compte Pocket Logistics',
};

export default function RegisterPage() {
  return (
    <LoginLayout
      title="Créer votre compte"
      description="Rejoignez Pocket Logistics et optimisez votre gestion logistique."
      backgroundImage="/warehouse-register.jpg"
      compact
    >
      <RegisterForm />
    </LoginLayout>
  );
}
