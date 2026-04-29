// Mock data for CivicAI India hackathon demo

export const LOCALITIES = [
  { id: 1, name: 'Indiranagar', ward: 'Ward 76', zone: 'East Zone', city: 'Bengaluru', lat: 12.9716, lng: 77.6412 },
  { id: 2, name: 'Koramangala', ward: 'Ward 68', zone: 'South Zone', city: 'Bengaluru', lat: 12.9279, lng: 77.6271 },
  { id: 3, name: 'Jayanagar', ward: 'Ward 55', zone: 'South Zone', city: 'Bengaluru', lat: 12.9299, lng: 77.5824 },
  { id: 4, name: 'Whitefield', ward: 'Ward 84', zone: 'East Zone', city: 'Bengaluru', lat: 12.9698, lng: 77.7499 },
];

export const AUTHORITIES = {
  BBMP: { name: 'BBMP', full: 'Bruhat Bengaluru Mahanagara Palike', color: 'blue', categories: ['Pothole', 'Footpath', 'Garbage', 'Drain'] },
  BESCOM: { name: 'BESCOM', full: 'Bangalore Electricity Supply Company', color: 'yellow', categories: ['Street Light', 'Power Outage', 'Electric Pole'] },
  BWSSB: { name: 'BWSSB', full: 'Bangalore Water Supply & Sewerage Board', color: 'cyan', categories: ['Water Pipe', 'Sewage', 'Water Supply'] },
  PWD: { name: 'PWD', full: 'Public Works Department', color: 'orange', categories: ['Road Damage', 'Bridge', 'Flyover'] },
  Traffic: { name: 'Traffic Police', full: 'Bengaluru City Traffic Police', color: 'red', categories: ['Signal', 'Traffic', 'Parking'] },
  BSNL: { name: 'BSNL', full: 'Bharat Sanchar Nigam Limited', color: 'green', categories: ['Cable', 'Network Tower'] },
};

export const MOCK_ISSUES = [
  {
    id: 1, title: 'Deep Pothole Near Junction',
    description: 'A large pothole near the 100ft road junction is causing accidents. Multiple two-wheelers have fallen.',
    category: 'Community', authority: 'BBMP', issueType: 'Pothole',
    location: 'Indiranagar 100ft Rd', locality: 'Indiranagar', ward: 'Ward 76',
    lat: 12.9716, lng: 77.6412,
    upvotes: 147, downvotes: 12, status: 'Verified', aiVerified: true,
    time: '2 hours ago', reportedBy: 'Rahul M.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&auto=format',
  },
  {
    id: 2, title: 'Street Light Outage — 3rd Cross',
    description: 'Entire 3rd cross has no street lights since 3 days. Very unsafe at night.',
    category: 'Community', authority: 'BESCOM', issueType: 'Street Light',
    location: '3rd Cross, Indiranagar', locality: 'Indiranagar', ward: 'Ward 76',
    lat: 12.9718, lng: 77.6408,
    upvotes: 38, downvotes: 2, status: 'Pending', aiVerified: true,
    time: '5 hours ago', reportedBy: 'Ananya S.',
    image: null,
    beforeImg: 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?w=400&auto=format',
    afterImg: 'https://images.unsplash.com/photo-1542475475-b3eb27e3ba93?w=400&auto=format',
  },
  {
    id: 3, title: 'Garbage Overflowing — Private Lane',
    description: 'Garbage bin near my house has not been cleared for 5 days.',
    category: 'Personal', authority: 'BBMP', issueType: 'Garbage',
    location: 'Lane 4, Indiranagar', locality: 'Indiranagar', ward: 'Ward 76',
    lat: 12.9721, lng: 77.6415,
    upvotes: 4, downvotes: 0, status: 'Pending', aiVerified: false,
    time: '1 day ago', reportedBy: 'You',
    image: null,
  },
  {
    id: 4, title: 'Sewage Water on Main Road',
    description: 'Sewage line broken near the park. Foul smell and health risk for children.',
    category: 'Community', authority: 'BWSSB', issueType: 'Sewage',
    location: 'Park Rd, Indiranagar', locality: 'Indiranagar', ward: 'Ward 76',
    lat: 12.9714, lng: 77.6416,
    upvotes: 92, downvotes: 8, status: 'Solved', aiVerified: true,
    time: '3 days ago', reportedBy: 'Priya K.',
    image: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400&auto=format',
    beforeImg: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400&auto=format',
    afterImg: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&auto=format',
  },
  {
    id: 5, title: 'Traffic Signal Not Working',
    description: 'Signal at the main junction has been blinking red since morning rush hour.',
    category: 'Community', authority: 'Traffic', issueType: 'Signal',
    location: '100ft & CMH Rd Junction', locality: 'Indiranagar', ward: 'Ward 76',
    lat: 12.9720, lng: 77.6410,
    upvotes: 201, downvotes: 34, status: 'Verified', aiVerified: true,
    time: '30 minutes ago', reportedBy: 'Vikram N.',
    image: null,
  },
];

export const AI_ANALYSIS_RESULTS = {
  pothole: { issue: 'Pothole / Road Damage Detected', authority: 'PWD / BBMP', scope: 'General Neighborhood', severity: 'High', confidence: 94 },
  light: { issue: 'Street Light Malfunction', authority: 'BESCOM', scope: 'General Neighborhood', severity: 'Medium', confidence: 91 },
  garbage: { issue: 'Solid Waste Accumulation', authority: 'BBMP Solid Waste', scope: 'Personal / Residential', severity: 'Medium', confidence: 87 },
  water: { issue: 'Water Pipe Leakage / Sewage', authority: 'BWSSB', scope: 'General Neighborhood', severity: 'High', confidence: 96 },
  default: { issue: 'Civic Infrastructure Issue', authority: 'BBMP', scope: 'General Neighborhood', severity: 'Medium', confidence: 82 },
};
