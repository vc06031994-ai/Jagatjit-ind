// Local-only profiles. Uploaded filenames establish the image-to-name mapping.
// Kept separate from Contentful and the existing Team / Team-New records.
export const localTeamMembers = [
  { id: 'ravi-manchanda', name: 'RAVI MANCHANDA', designation: 'Managing Director' },
  { id: 'devender-gulia', name: 'DEVENDER GULIA', designation: 'Director Sales' },
  { id: 'roopak-chaturvedi', name: 'ROOPAK CHATURVEDI', designation: 'Chief Executive Officer' },
  { id: 'parshant-giare', name: 'PARSHANT GIARE', designation: 'Chief of Commodity & Manufacturing Officer' },
  { id: 'eiti-singhal', name: 'EITI SINGHAL', designation: 'Chief Marketing Officer' },
  { id: 'abhishek-kumar-singh', name: 'ABHISHEK KUMAR SINGH', designation: 'Chief Information Officer' },
].map((member) => ({ ...member, image: `/images/team-local/${member.id}.webp` }));

// Corporate Members details transcribed from the supplied section screenshot.
export const localCorporateMembers = [
  {
    id: 'ajeet-singh', name: 'AJEET SINGH',
    designation: 'Associate Director - Institutional Sales',
    experience: '21+', time: '5+', contactMail: 'ajeetsingh@jagatjit.com',
  },
  {
    id: 'prince-garg', name: 'PRINCE GARG',
    designation: 'Executive Vice President - International Business',
    experience: '22+', time: '5+', contactMail: 'princegarg@jagatjit.com',
  },
];
