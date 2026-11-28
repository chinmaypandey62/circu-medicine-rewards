import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { PageIntro } from '@/components/circura/shared';
import { FieldError, TextField } from '@/components/circura/form-field';
import { contactFieldOrder, contactTopics, faqGroups, validateContact, type Contact, type ContactField } from '@/lib/circura/help';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/help')({ head: () => pageHead('Help and support', 'Answers about ordering, prescriptions, medicine waste returns and Eco points, and a contact form. The form sends nothing.'), component: Help });

const blank: Contact = { name: '', email: '', topic: '', message: '' };
const fieldId = (field: ContactField) => `contact-${field}`;

function Help() {
  const [form, setForm] = useState<Contact>(blank);
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);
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
        {faqGroups.map((group, index) => <section className="faq-group" key={group.title} aria-labelledby={`faq-${index}`}><h2 id={`faq-${index}`}>{group.title}</h2>
          {group.items.map(item => <details className="faq" key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
          {group.title === 'Returns and disposal' && <p className="faq-more">See what is collected and how to pack it on the <Link to="/return-waste" className="link">Return waste page</Link>.</p>}
        </section>)}
      </div>
      <section className="contact-panel" aria-labelledby="contact-title"><h2 id="contact-title">Contact support</h2>
        <p className="section-note">This is a prototype. Your message is not sent anywhere and nobody will reply.</p>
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
        <p className="contact-sent" role="status">{sent ? 'Nothing was sent, because this is a prototype. Your message was not stored and nobody will reply.' : ''}</p>
      </section>
    </div></>;
}
