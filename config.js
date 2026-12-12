// Paste your Supabase project details here. Use the public anon key only.
window.APP_CONFIG = {
  SUPABASE_URL: 'https://zzshirxerjioejvbdnsx.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_LxqSFNVv3V8iXbfkiINBTQ_-dU7A9SY',
  // Shop rules used in the "Copy for AI" text. Change these if your numbers change.
  SHOP: {
    float: 10000, rate_tx: 30, rate_other: 150,
    // Show the owner a red alert if the day's entry is still missing after this time (Mon–Sat; Sunday is off).
    remind_after: '21:30', off_days: [0],
    // Monthly target for the shop (sum of day profits). 0 = automatic: last month + 10%.
    monthly_target: 0,
    // Costs that must be logged every month (Expenses tab). A red alert stays until they are added.
    required_costs: ['Rent', 'Salary', 'Electricity'],
    // One-tap buttons on the worker's entry for things customers asked for that the shop doesn't do.
    missed_options: ['Colour print', 'PAN card', 'Passport photo', 'Aadhaar update'],
    // Shop profile used in the monthly / yearly Business review prompt. Edit freely.
    profile: {
      location: 'Small shop near the tehsil office, the court and the market.',
      staff: 'Run by one worker only; the owner is not at the shop day to day. Open 11 AM to 9 PM, Monday to Saturday; Sunday off.',
      services: [
        'Photocopy (about ₹2 per page), printing, lamination (about ₹20)',
        'MP Online forms and applications (about ₹50–100 each, plus MP Online commission)',
        'Train / bus ticket booking (about ₹50)',
        'Cash withdrawal / AEPS and money transfer through SBI and Fino (about ₹10–20 per ₹1,000)',
        'Recharges and bill payments (small commission)',
        'Court / tehsil related typing, forms and documents'
      ],
      goals: 'Grow profit, cut unnecessary costs, decide whether to add services or machines (e.g. colour printer), and decide on staffing.',
      seasons: 'Not known yet (owner will ask the worker).'
    },
    // How to read lines in the pasted histories. Edit/add as you learn more.
    patterns: [
      'IMPS ... FIN-XX909-Anjana = money moved from the shop Fino account to SBI (internal, not a customer).',
      'ATM CASH ... (e.g. CHANDRA COMPLEX) = cash withdrawn from SBI into the shop cash drawer (internal).',
      'MPOnline / YESB / paytm-3146 = SBI money added to the MP Online wallet (internal).',
      'ARCHIT / architg160 and Mrs ANJA... / Anjana = the owners\' own money in or out (top-up or profit taken, not a customer).',
      'EXCESS DB ATM, ATM DECLINE CHARGE = bank charges (shop expense, not a customer).',
      'PANDIT S / BRCO941.SB / INTEN, SPECTRA RESEARCH SERVICES, Railway / sbiepay, Euronet / gpayrechar and Indrapal / fino.70891 are WORK transactions done for customers (confirmed by owner). Count them as customer work: ticket bookings, applications and similar services as "other work", small payments/recharges as customer transactions.'
    ]
  }
};
