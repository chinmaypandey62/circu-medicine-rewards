import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { PageIntro } from '@/components/circura/shared';
import { TextField } from '@/components/circura/form-field';
import { useDemo } from '@/components/circura/demo-provider';
import { redirectTarget, validEmail } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/signup')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => (typeof search['redirect'] === 'string' ? { redirect: search['redirect'] } : {}),
  head: () => pageHead('Sign up', 'Sign up to CIRCURA with a demo sign-in. Only your name and email are kept, in this browser.'),
  component: Signup,
});

function Signup() {
  const { redirect } = Route.useSearch();
  const { dispatch } = useDemo();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string | undefined; email?: string | undefined; password?: string | undefined }>({});
  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { name: name.trim().length >= 2 ? undefined : 'Enter your name, at least 2 letters.', email: validEmail(email) ? undefined : 'Enter your email, for example name@example.com.', password: password.length >= 6 ? undefined : 'Enter a password of at least 6 characters.' };
    setErrors(next);
    const first = next.name ? 'signup-name' : next.email ? 'signup-email' : next.password ? 'signup-password' : '';
    if (first) { document.getElementById(first)?.focus(); return; }
    dispatch({ type: 'sign-in', name: name.trim(), email: email.trim(), newAccount: true });
    setPassword('');
    router.history.push(redirectTarget(redirect));
  }
  return <><PageIntro eyebrow="YOUR ACCOUNT" title="Create your account">Sign up to check out, book returns and see your Eco wallet.</PageIntro>
    <div className="container-site page-content"><form className="auth-card" onSubmit={submit} noValidate>
      <TextField id="signup-name" label="Name" autoComplete="name" value={name} onChange={setName} error={errors.name} />
      <TextField id="signup-email" label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} error={errors.email} />
      <TextField id="signup-password" label="Password" type="password" autoComplete="new-password" value={password} onChange={setPassword} error={errors.password} hint="At least 6 characters. It is checked and then discarded, never stored." />
      <button type="submit" className="btn btn--primary">Sign up</button>
      <p className="auth-switch">Already have an account? <Link to="/login" search={redirect ? { redirect } : {}} className="link">Log in</Link></p>
    </form></div></>;
}
