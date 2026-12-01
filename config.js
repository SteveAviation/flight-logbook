// Rank ladder, licences and Finnair Plus tiers. Later these can come from the database.
window.FVA = {
  demoReview: true, // shows Approve / Reject in the Logbook until staff review exists; set to false then
  points: { // Aurora Points are earned in Career mode only; bonus = flat on-time filing bonus
    haul: [
      { name: 'Short', range: '<2h', max: 2, ap: 300, bonus: 0 },
      { name: 'Medium', range: '2–6h', max: 6, ap: 900, bonus: 50 },
      { name: 'Long', range: '6–15h', max: 15, ap: 1700, bonus: 100 },
      { name: 'Ultra-long', range: '15h+', max: Infinity, ap: 2500, bonus: 150 }
    ],
    spotlight: [] // sectors that pay 2×, written like 'EFHK-KJFK'; comes from the database later
  },
  routes: [ // sample routes; the real route list comes from the database later
    { dep: 'EFHK', arr: 'EETN', from: 'Helsinki', to: 'Tallinn', mins: 35 },
    { dep: 'EFHK', arr: 'ESSA', from: 'Helsinki', to: 'Stockholm', mins: 65 },
    { dep: 'EFHK', arr: 'EDDF', from: 'Helsinki', to: 'Frankfurt', mins: 155 },
    { dep: 'EFHK', arr: 'EGLL', from: 'Helsinki', to: 'London', mins: 185 },
    { dep: 'EFHK', arr: 'LEMD', from: 'Helsinki', to: 'Madrid', mins: 260 },
    { dep: 'EFHK', arr: 'VIDP', from: 'Helsinki', to: 'Delhi', mins: 355 },
    { dep: 'EFHK', arr: 'KJFK', from: 'Helsinki', to: 'New York', mins: 525 },
    { dep: 'EFHK', arr: 'RJTT', from: 'Helsinki', to: 'Tokyo', mins: 570 },
    { dep: 'EFHK', arr: 'VHHH', from: 'Helsinki', to: 'Hong Kong', mins: 585 }
  ],
  fleet: ['Embraer E190', 'Airbus A319', 'Airbus A320', 'Airbus A320neo', 'Airbus A321', 'Airbus A321neo', 'Dash 8-Q400', 'Airbus A330', 'Airbus A350', 'Boeing 737', 'Boeing 787', 'Boeing 777', 'Boeing 747', 'Airbus A380'],
  ranks: [
    { name: 'Aurora', hours: 0, blurb: 'Welcome aboard. Your career begins here.', perks: ['E190 · A319 · A320 · A321 · Dash 8-Q400', 'Casual Mode'] },
    { name: 'Polaris', hours: 75, blurb: 'Finding your bearings on the northern routes.', perks: ['Boeing 737 family'] },
    { name: 'Elysian', hours: 150, blurb: 'Widebody command and the start of Career Mode.', perks: ['A330 · A350', 'Career Mode unlocked'] },
    { name: 'Solstice', hours: 300, blurb: 'A seasoned hand across the long-haul network.', perks: ['Boeing 787 Dreamliner family', 'Boeing 777 family'] },
    { name: 'Zenith', hours: 600, blurb: 'The peak of the core ladder.', perks: ['Boeing 747 family · A380', 'Cargo — apply'] },
    { name: 'Astralis', hours: 1000, blurb: 'Master of the full fleet.', perks: ['All aircraft'] },
    { name: 'Celestia', hours: 2000, exclusive: true, blurb: 'An elite aviator. Special Operations clearance granted.', perks: ['Callsign range 86–100', 'Special Ops access', 'Celestia Discord badge'] },
    { name: 'Sovereign', hours: 3500, exclusive: true, mult: 1.2, blurb: 'Sovereign of the skies.', perks: ['Callsign range 66–85', '1.2× AP multiplier', 'oneworld Discover', 'Sovereign Discord badge'] },
    { name: 'Luminary', hours: 5000, exclusive: true, mult: 1.5, blurb: 'A living legend of Finnair Virtual.', perks: ['Callsign range 45–65', '1.5× AP multiplier', 'Luminary Discord badge'] }
  ],
  licences: [
    { name: 'Private Pilot License', ap: 2000, note: 'Max flight time ≤2h' },
    { name: 'Commercial Pilot License', ap: 20000, note: 'Max flight time ≤6h' },
    { name: 'Command License', ap: 80000, note: 'Max flight time ≤99h' }
  ],
  tiers: [
    { name: 'Classic', ap: 0, color: '#b0b0b0' },
    { name: 'Signature', ap: 2500, color: '#8a2fb4' },
    { name: 'Imperial', ap: 50000, color: '#0b1a52' },
    { name: 'Prestige', ap: 150000, color: '#1d1073' },
    { name: 'Centurion', ap: 500000, color: '#000000' }
  ]
};
