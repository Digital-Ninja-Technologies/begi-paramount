// Site-wide settings.
export const site = {
  name: 'Begi Paramount',
  legalName: 'Begi Paramount Investment Ltd',
  tagline: 'Corporate and government contracting',
  description:
    'Begi Paramount Investment Ltd supplies equipment and goods, delivers government and corporate contracts, distributes for manufacturers and manages vehicle fleets in Nigeria.',
  // Placeholders until the client sends the real details. Replace them, then set confirmed to true.
  contact: {
    confirmed: false,
    address: 'Head office address, Nigeria',
    phone: '+234 000 000 0000',
    email: 'info@begiparamount.com',
    hours: 'Monday to Friday, 8am to 5pm',
  },
  // The agent dashboard (../referral). Until it is live both links open the
  // "opening soon" page in src/pages/referral.astro. See README, "Agent dashboard".
  referral: { dashboard: '/referral', signUp: '/referral' },
  formsEndpoint: import.meta.env.PUBLIC_FORMS_ENDPOINT ?? '',
  showDraftMarkers: import.meta.env.PUBLIC_DRAFT_MARKERS !== 'false',
};

// A launch build must never publish placeholder contact details.
if (!site.showDraftMarkers && !site.contact.confirmed) {
  throw new Error('Launch build stopped: contact details in src/data/site.ts are still placeholders.');
}

export const nav = [
  { label: 'Company profile', href: '/company-profile' },
  { label: 'Divisions', href: '/divisions', menu: true },
  { label: 'Industries', href: '/industries' },
  { label: 'Projects', href: '/projects' },
  { label: 'Partner with us', href: '/partner-with-us' },
  { label: 'Contact', href: '/contact' },
];

export const sisterCompanies = [
  { name: 'BFM (Begi Facility Management)', text: 'Facility management for corporate and industrial buildings.', url: '' },
  { name: 'Begi Clean', text: 'Professional cleaning teams for offices, factories and estates.', url: '' },
  { name: 'Gavikina Energy', text: 'Solar power for homes and businesses.', url: 'https://gavikina-website.vercel.app' },
];
