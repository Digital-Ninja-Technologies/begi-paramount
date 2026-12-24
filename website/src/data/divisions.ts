import type { ImageMetadata } from 'astro';
import procurement from '../assets/procurement.jpg';
import government from '../assets/government.jpg';
import projects from '../assets/projects.jpg';
import oem from '../assets/oem.jpg';
import fleet from '../assets/fleet.jpg';

export interface Division {
  slug: string;
  name: string;
  image: ImageMetadata;
  alt: string;
  headline: string;
  summary: string;
  intro: string;
  covers: { title: string; text: string }[];
  serves: string[];
  /** What helps us answer an enquiry quickly. */
  brief: string[];
  cta: { label: string; href: string };
}

const quote = (slug: string, label = 'Request a quote') => ({ label, href: `/request-a-quote?division=${slug}` });

// Names and scope follow the client's written direction of 24 December 2026.
export const divisions: Division[] = [
  {
    slug: 'procurement-general-supply',
    name: 'Procurement & General Supply',
    image: procurement,
    alt: 'Warehouse aisle with racks of boxed goods and equipment',
    headline: 'Equipment, materials and goods, sourced and supplied.',
    summary: 'Sourcing and supplying equipment, materials, products and other goods.',
    intro:
      'Send us a specification or a shopping list. We find the goods, agree the price and terms with you, and deliver to your site.',
    covers: [
      { title: 'Equipment', text: 'Machinery, plant and working equipment, sourced to the specification you give us.' },
      { title: 'Materials', text: 'Materials for operations, maintenance and construction.' },
      { title: 'Products and general goods', text: 'Everyday supplies and finished products for offices, facilities and field teams.' },
    ],
    serves: ['Corporate organisations', 'Government agencies', 'Institutions'],
    brief: ['Item descriptions or a specification', 'Quantity of each item', 'Delivery location', 'The date you need it'],
    cta: quote('procurement-general-supply'),
  },
  {
    slug: 'government-institutional-contracts',
    name: 'Government & Institutional Contracts',
    image: government,
    alt: 'Modern public office building with palm trees in front',
    headline: 'A contractor for public-sector and institutional work.',
    summary: 'Government tenders, institutional procurement and public-sector supply contracts.',
    intro:
      'We take part in government tenders and institutional procurement, and carry out the supply contracts that follow.',
    covers: [
      { title: 'Government tenders', text: 'Bids for goods and services advertised by ministries, departments and agencies.' },
      { title: 'Institutional procurement', text: 'Supply for institutions that buy through a formal procurement process.' },
      { title: 'Public-sector supply contracts', text: 'Delivery of awarded contracts to the terms and quantities in the award.' },
      { title: 'Other approved opportunities', text: 'Contracting opportunities outside an open tender, where the buyer has approved the route.' },
    ],
    serves: ['Ministries, departments and agencies', 'State and local government', 'Public institutions'],
    brief: ['The tender or invitation document', 'Lot or reference number', 'Submission deadline', 'Any eligibility requirements'],
    cta: quote('government-institutional-contracts', 'Send a tender enquiry'),
  },
  {
    slug: 'project-contracting-delivery',
    name: 'Project Contracting & Delivery',
    image: projects,
    alt: 'Mobile crane lowering a crated machine at a construction site',
    headline: 'One contractor, from purchase order to handover.',
    summary: 'Managing and executing corporate and government projects from start to finish.',
    intro:
      'When a project needs goods, transport and people to arrive in the right order, we manage the whole contract instead of one part of it.',
    covers: [
      { title: 'Project management', text: 'One team responsible for scope, schedule and reporting.' },
      { title: 'Procurement and supply', text: 'Buying what the project needs and getting it ready for site.' },
      { title: 'Logistics coordination', text: 'Transport, clearing and deliveries planned around the work on site.' },
      { title: 'Contract delivery', text: 'Seeing the contract through to completion and handover.' },
    ],
    serves: ['Corporate organisations', 'Government bodies', 'Main contractors that need a delivery partner'],
    brief: ['Scope of work or bill of quantities', 'Project location', 'Start and completion dates', 'Who else is already appointed'],
    cta: quote('project-contracting-delivery', 'Discuss a project'),
  },
  {
    slug: 'oem-partnerships-distribution',
    name: 'OEM Partnerships & Distribution',
    image: oem,
    alt: 'Row of new industrial pumps on a factory bench',
    headline: 'A route into Nigeria for manufacturers.',
    summary: 'Product sourcing, authorised distribution and market development with manufacturers.',
    intro:
      'We build relationships with local and international manufacturers (OEMs), so their products reach Nigerian buyers through a company that also supplies and delivers.',
    covers: [
      { title: 'Product sourcing', text: 'Buying directly from manufacturers for corporate and government orders.' },
      { title: 'Authorised distribution', text: 'Representing a manufacturer’s products in Nigeria under an agreed distribution arrangement.' },
      { title: 'Supply', text: 'Getting manufacturer stock to buyers across our other divisions.' },
      { title: 'Market development', text: 'Introducing products to new sectors and buyers in Nigeria.' },
    ],
    serves: ['Local manufacturers', 'International manufacturers', 'Buyers who need goods direct from the maker'],
    brief: ['Your product range', 'Where you sell today', 'Whether you already have a Nigerian distributor', 'The arrangement you have in mind'],
    cta: { label: 'Propose a partnership', href: '/partner-with-us?type=oem#enquiry' },
  },
  {
    slug: 'fleet-management-mobility',
    name: 'Fleet Management & Mobility Solutions',
    image: fleet,
    alt: 'Row of white pickup trucks and SUVs parked in a yard',
    headline: 'Vehicles your organisation can count on.',
    summary: 'Fleet management, vehicle procurement, outsourcing, leasing and monitoring.',
    intro:
      'Whether you want to buy vehicles, lease them or hand the whole fleet over, we arrange it and keep it on the road.',
    covers: [
      { title: 'Corporate fleet management', text: 'Day-to-day running of the vehicles your organisation depends on.' },
      { title: 'Vehicle procurement', text: 'Sourcing cars, pickups, buses and trucks to your specification.' },
      { title: 'Fleet outsourcing', text: 'Your transport run by us under contract, so you don’t manage it in-house.' },
      { title: 'Leasing solutions', text: 'Vehicle leasing arranged through approved partners.' },
      { title: 'Maintenance coordination', text: 'Servicing and repairs scheduled and followed up for you.' },
      { title: 'Fleet monitoring', text: 'Oversight of where vehicles are and how they are used.' },
    ],
    serves: ['Corporate organisations', 'Government agencies', 'Institutions with field teams'],
    brief: ['Number and type of vehicles', 'Buy, lease or outsource', 'Where they will operate', 'How long you need them'],
    cta: quote('fleet-management-mobility'),
  },
];

export const bySlug = (slug: string) => divisions.find((d) => d.slug === slug)!;
