import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { PageIntro } from '@/components/circura/shared';
import { TextField } from '@/components/circura/form-field';
import { useDemo } from '@/components/circura/demo-provider';
import { redirectTarget, signInName, validEmail } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => (typeof search['redirect'] === 'string' ? { redirect: search['redirect'] } : {}),
  head: () => pageHead('Log in', 'Log in to CIRCURA with a demo sign-in. Only your name and email are kept, in this browser.'),
  component: Login,
});

function Login() {
  const { redirect } = Route.useSearch();
  const { state, dispatch } = useDemo();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | undefined; password?: string | undefined }>({});
  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { email: validEmail(email) ? undefined : 'Enter your email, for example name@example.com.', password: password.length >= 6 ? undefined : 'Enter a password of at least 6 characters.' };
    setErrors(next);
    const first = next.email ? 'login-email' : next.password ? 'login-password' : '';
    if (first) { document.getElementById(first)?.focus(); return; }
    dispatch({ type: 'sign-in', name: signInName(email, state.profile), email: email.trim() });
    setPassword('');
    router.history.push(redirectTarget(redirect));
  }
  return <><PageIntro eyebrow="YOUR ACCOUNT" title="Log in">Log in to check out, book returns and see your Eco wallet.</PageIntro>
    <div className="container-site page-content"><form className="auth-card" onSubmit={submit} noValidate>
      <TextField id="login-email" label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} error={errors.email} />
      <TextField id="login-password" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} hint="At least 6 characters. It is checked and then discarded, never stored." />
      <button type="submit" className="btn btn--primary">Log in</button>
      <p className="auth-switch">New to CIRCURA? <Link to="/signup" search={redirect ? { redirect } : {}} className="link">Sign up</Link></p>
    </form></div></>;
}
