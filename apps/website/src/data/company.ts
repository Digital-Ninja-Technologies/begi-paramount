// Leadership: add name, role and bio as the client supplies them. Entries without a name only show in draft.
export const leaders: { name: string; role: string; bio: string }[] = [
  { name: '', role: 'Managing Director', bio: '' },
  { name: '', role: 'Head of Procurement', bio: '' },
  { name: '', role: 'Head of Projects', bio: '' },
];

// Registrations buyers usually ask for in federal tenders.
// Set held to true only when the client has sent the document. Others only show in draft.
export const registrations: { name: string; issuer: string; held: boolean }[] = [
  { name: 'Certificate of Incorporation', issuer: 'Corporate Affairs Commission (CAC)', held: false },
  { name: 'Tax Clearance Certificate', issuer: 'Tax authority', held: false },
  { name: 'Pension Clearance Certificate', issuer: 'National Pension Commission (PenCom)', held: false },
  { name: 'Training contribution compliance', issuer: 'Industrial Training Fund (ITF)', held: false },
  { name: 'Social insurance clearance', issuer: 'Nigeria Social Insurance Trust Fund (NSITF)', held: false },
  { name: 'Federal contractor registration', issuer: 'Bureau of Public Procurement (BPP)', held: false },
];

// Completed projects: the section stays hidden until at least one approved project is listed here.
export const completedProjects: { title: string; client: string; division: string; year: string; summary: string }[] = [];
