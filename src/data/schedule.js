const trainingDay = {
  opens: '08:00',
  closes: '22:00',
  sessions: [
    { id: 'women', name: { en: 'Women Only', ar: 'للسيدات فقط' }, start: '08:00', end: '12:00', description: { en: 'Open training floor reserved for women.', ar: 'صالة التدريب مخصّصة للسيدات.' } },
    { id: 'men', name: { en: 'Men Only', ar: 'للرجال فقط' }, start: '12:00', end: '17:00', description: { en: 'Open training floor reserved for men.', ar: 'صالة التدريب مخصّصة للرجال.' } },
    { id: 'mixed', name: { en: 'Mixed Training', ar: 'تدريب مختلط' }, start: '17:00', end: '22:00', description: { en: 'Strength and conditioning for all members.', ar: 'تمارين القوة واللياقة لجميع الأعضاء.' } },
  ],
};

// Index 0 is Sunday. Replace any day's entry to give it its own schedule.
export const schedule = [null, trainingDay, trainingDay, trainingDay, trainingDay, trainingDay, trainingDay];
