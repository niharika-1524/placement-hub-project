import { Link, Navigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login, loginDemo } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <AuthForm title="Log in" fields={['email', 'password']} submitLabel="Log in"
      onSubmit={({ email }) => login(email)}>
      <button className="btn btn-secondary" onClick={loginDemo}>Try the demo account</button>
      <p><Link className="link" to="/forgot-password">Forgot password?</Link></p>
      <p>New here? <Link className="link" to="/register">Create an account</Link></p>
    </AuthForm>
  );
}