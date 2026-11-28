import { validEmail } from './checkout';
import { excludedItems, wasteTypes } from './catalogue';
import { RETURN_POINTS } from './state';

export const contactTopics = ['Ordering', 'Prescriptions', 'Returns and disposal', 'Eco points', 'Something else'];
export type Contact = { name: string; email: string; topic: string; message: string };
export type ContactField = keyof Contact;
export type ContactErrors = Partial<Record<ContactField, string>>;
export const contactFieldOrder: ContactField[] = ['name', 'email', 'topic', 'message'];

export function validateContact(form: Contact): ContactErrors {
  const errors: ContactErrors = {};
  if (form.name.trim().length < 2) errors.name = 'Enter your name, at least 2 letters.';
  if (!validEmail(form.email)) errors.email = 'Enter your email, for example name@example.com.';
  if (!contactTopics.includes(form.topic)) errors.topic = 'Choose what your message is about.';
  if (form.message.trim().length < 10) errors.message = 'Write your message, at least 10 characters.';
  return errors;
}

const askLocal = 'ask your municipal corporation or a local authorised biomedical waste facility.';

export const faqGroups = [
  { title: 'Ordering', items: [
    { question: 'How do I place an order?', answer: 'Find a medicine in the shop, add it to your cart and open your cart. Log in with the demo sign-in, choose a delivery address and a payment method, then place the order.' },
    { question: 'Which payment methods can I choose?', answer: 'UPI, card or cash on delivery. You only choose a method. Circura never asks for a card number, UPI id or bank details, and no payment is taken.' },
    { question: 'What does delivery cost?', answer: 'Delivery is free on orders of ₹499 or more. Below that it is ₹40.' },
    { question: 'Where can I see my orders?', answer: 'Open My account and choose Orders. Orders are kept in this browser only.' },
  ] },
  { title: 'Prescriptions', items: [
    { question: 'When do I need to upload a prescription?', answer: 'When a medicine in your cart is marked Rx, checkout asks for a prescription file before you can place the order.' },
    { question: 'Which files can I upload, and what is kept?', answer: 'A PDF, JPG or PNG file. Only the file name is kept. The contents of the file are never read or stored.' },
    { question: 'Is my prescription reviewed?', answer: 'No. This is a prototype, so no pharmacist or clinician looks at the file.' },
  ] },
  { title: 'Returns and disposal', items: [
    { question: 'What can I return?', answer: `${wasteTypes.join('; ')}.` },
    { question: 'What is not collected?', answer: `${excludedItems.join('; ')}. For these, ${askLocal}` },
    { question: 'How does a return work?', answer: 'Add a waste return at checkout or book one on the Return waste page. Choose the items and a collection slot, pack them in a closed bag, and hand the bag to the rider. A partner then verifies the items.' },
    { question: 'Can I book a return without an order?', answer: 'Yes. Log in and book a standalone return on the Return waste page.' },
  ] },
  { title: 'Eco points', items: [
    { question: 'How do I earn Eco points?', answer: `A verified return earns ${RETURN_POINTS} Eco points. The points stay pending until a partner verifies the return, and they are credited once per return.` },
    { question: 'What are Eco points worth?', answer: '1 point is worth ₹1 off an eligible order. Points have no cash value and nothing is paid out.' },
    { question: 'How many points can I use on one order?', answer: 'You can use at most 100 points on an order, and at most 20% of the order subtotal.' },
    { question: 'Where do I see my points?', answer: 'Open Eco Wallet to see your available, pending and redeemed points and your history.' },
  ] },
];
