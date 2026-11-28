import { createFileRoute, Link } from '@tanstack/react-router';
import { FileText, Recycle, Truck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { PageIntro } from '@/components/circura/shared';
import { FieldError, TextField } from '@/components/circura/form-field';
import { contactFieldOrder, contactTopics, faqGroupId, faqGroups, filterFaqGroups, validateContact, type Contact, type ContactField } from '@/lib/circura/help';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/help')({ head: () => pageHead('Help and support', 'Answers about ordering, prescriptions, medicine waste returns and Eco points, and a contact form.'), component: Help });

const blank: Contact = { name: '', email: '', topic: '', message: '' };
const fieldId = (field: ContactField) => `contact-${field}`;

function Help() {
  const [form, setForm] = useState<Contact>(blank);
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);
  const [query, setQuery] = useState('');
  const [jump, setJump] = useState('');
  const groups = filterFaqGroups(faqGroups, query);
  const matches = groups.reduce((sum, group) => sum + group.items.length, 0);
  // A quick card clears the search first; the jump runs once the hidden group is back on the page.
  useEffect(() => { if (jump) { document.getElementById(jump)?.scrollIntoView(); setJump(''); } }, [jump]);
  const errors = submitted && !sent ? validateContact(form) : {};
  const set = (field: ContactField) => (value: string) => { setSent(false); setForm(f => ({ ...f, [field]: value })); };

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateContact(form);
    const first = contactFieldOrder.find(field => found[field]);
    if (first) { document.getElementById(fieldId(first))?.focus(); return; }
    setSent(true);
    setSubmitted(false);
    setForm(blank);
  }

  return <><PageIntro eyebrow="HELP AND SUPPORT" title="Help and support">Answers about ordering, prescriptions, returns and Eco points.</PageIntro>
    <div className="container-site page-content help-layout">
      <div>
        <ul className="quick-help" aria-label="Quick help">
          <li><Link to="/account" search={{ tab: 'orders' }} className="quick-card"><Truck size={22} aria-hidden="true"/><strong>Track an order</strong><span>See where your order is.</span></Link></li>
          <li><Link to="/return-waste" className="quick-card"><Recycle size={22} aria-hidden="true"/><strong>Book a return</strong><span>Hand back empty packs and expired tablets.</span></Link></li>
          <li><a href="#faq-prescriptions" className="quick-card" onClick={event => { event.preventDefault(); setQuery(''); setJump('faq-prescriptions'); }}><FileText size={22} aria-hidden="true"/><strong>Prescriptions</strong><span>What to upload and who checks it.</span></a></li>
        </ul>
        <div className="faq-search">
          <label className="field-label" htmlFor="faq-search">Search the questions</label>
          <input id="faq-search" className="field" type="search" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}/>
          <p className="section-note" role="status">{query.trim() ? (matches ? `${matches} ${matches === 1 ? 'question matches' : 'questions match'} ${query.trim()}.` : `No questions match ${query.trim()}.`) : ''}</p>
        </div>
        {groups.length === 0 && <div className="faq-empty"><button type="button" className="btn btn--secondary" onClick={() => { setQuery(''); document.getElementById('faq-search')?.focus(); }}>Clear search</button></div>}
        {groups.map(group => <section className="faq-group" key={group.title} id={faqGroupId(group)} aria-labelledby={`${faqGroupId(group)}-title`}><h2 id={`${faqGroupId(group)}-title`}>{group.title}</h2>
          {group.items.map(item => <details className="faq" key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
          {group.title === 'Returns and disposal' && <p className="faq-more">See what is collected and how to pack it on the <Link to="/return-waste" className="link">Return waste page</Link>.</p>}
        </section>)}
      </div>
      <section className="contact-panel" aria-labelledby="contact-title"><h2 id="contact-title">Contact support</h2>
        <form className="contact-form" onSubmit={submit} noValidate>
          <TextField id={fieldId('name')} label="Your name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name}/>
          <TextField id={fieldId('email')} label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email}/>
          <div>
            <label className="field-label" htmlFor={fieldId('topic')}>Topic</label>
            <select id={fieldId('topic')} className="field" value={form.topic} onChange={e => set('topic')(e.target.value)} aria-invalid={errors.topic ? true : undefined} aria-describedby={errors.topic ? `${fieldId('topic')}-error` : undefined}>
              <option value="">Choose a topic</option>
              {contactTopics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
            </select>
            {errors.topic && <FieldError id={fieldId('topic')}>{errors.topic}</FieldError>}
          </div>
          <div>
            <label className="field-label" htmlFor={fieldId('message')}>Message</label>
            <textarea id={fieldId('message')} className="field" rows={5} value={form.message} onChange={e => set('message')(e.target.value)} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? `${fieldId('message')}-error` : undefined}/>
            {errors.message && <FieldError id={fieldId('message')}>{errors.message}</FieldError>}
          </div>
          <button type="submit" className="btn btn--primary">Send message</button>
        </form>
        <p className="contact-sent" role="status">{sent ? 'Thanks, your message has been received.' : ''}</p>
      </section>
    </div></>;
}
