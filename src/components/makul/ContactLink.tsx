import { CONTACT_EMAIL } from '@/lib/contact';

export const ContactLink = () => <a className="t" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
