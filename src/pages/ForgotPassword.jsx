import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);

  return (
    <AuthForm title="Reset password" fields={['email']} submitLabel="Request reset"
      onSubmit={() => { setSent(true); return ''; }}>
      {sent && (
        <p role="status">This is a demo, so no email is sent. A real app would send a reset link from its server.</p>
      )}
      <p><Link className="link" to="/login">Back to log in</Link></p>
    </AuthForm>
  );
}