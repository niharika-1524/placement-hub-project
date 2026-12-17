import { Link, Navigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { user, register } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <AuthForm title="Create account" fields={['name', 'email', 'password']} submitLabel="Register"
      onSubmit={({ name, email }) => register(name, email)}>
      <p>Already registered? <Link className="link" to="/login">Log in</Link></p>
    </AuthForm>
  );
}