const trainingDay = {
  opens: '08:00',
  closes: '22:00',
  sessions: [
    { id: 'women', name: 'Women Only', start: '08:00', end: '12:00', description: 'Open training floor reserved for women.' },
    { id: 'men', name: 'Men Only', start: '12:00', end: '17:00', description: 'Open training floor reserved for men.' },
    { id: 'mixed', name: 'Mixed Training', start: '17:00', end: '22:00', description: 'Strength and conditioning for all members.' },
  ],
};

// Index 0 is Sunday. Replace any day's entry to give it its own schedule.
export const schedule = [null, trainingDay, trainingDay, trainingDay, trainingDay, trainingDay, trainingDay];
