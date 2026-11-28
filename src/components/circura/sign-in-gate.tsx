import { Link, useLocation } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';

/** The panel a signed-out visitor sees in place of a page that needs the demo sign-in. */
export function SignInGate({ title = 'Log in to continue', children = 'Log in or create an account to continue.' }: { title?: string; children?: string }) {
  const { pathname, searchStr } = useLocation();
  const redirect = pathname + searchStr;
  return <div className="empty-state sign-in-gate"><LockKeyhole/><h2>{title}</h2><p>{children}</p><div className="btn-row"><Link to="/login" search={{ redirect }} className="btn btn--primary">Log in</Link><Link to="/signup" search={{ redirect }} className="btn btn--secondary">Sign up</Link></div></div>;
}
