import { LoginForm } from '../features/auth/LoginForm';

export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-klara-hero px-4">
      <div className="w-full max-w-sm bg-white shadow-login rounded-card p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-box bg-primary-bg flex items-center justify-center mb-3">
            <span className="text-heading text-primary">K</span>
          </div>
          <h1 className="text-hero text-slate-950">
            Kla<span className="text-primary">ra</span>
          </h1>
          <p className="text-body text-slate-500 mt-1">Sistema de gestión para lavanderías</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
