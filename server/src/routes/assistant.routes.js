const express = require('express');
const router = express.Router();

const KNOWLEDGE_BASE = [
  {
    keywords: ['speed', 'fast', 'maximum speed', 'how fast'],
    response: 'MAHSR bullet trains are built on the Japanese E5 Series Shinkansen platform with a design speed of 350 km/h and an operating speed of 320 km/h. They reduce Mumbai-Ahmedabad travel from 7 hours to just 2 hours and 7 minutes!'
  },
  {
    keywords: ['tunnel', 'undersea', 'sea', 'underwater', 'thane'],
    response: 'The Mumbai-Ahmedabad corridor features India\'s first undersea tunnel! A 21 km long underground tunnel stretch between Bandra Kurla Complex (BKC) and Shilphata, with 7 km submerged under the Thane Creek seabed.'
  },
  {
    keywords: ['luggage', 'baggage', 'bags', 'suitcase', 'weight'],
    response: 'Each passenger is permitted up to 2 checked-in bags up to 30 kg each, plus one cabin bag. Dedicated luggage racks with biometric safety locks are available at each coach entrance.'
  },
  {
    keywords: ['food', 'catering', 'meals', 'snack', 'water', 'breakfast', 'diet'],
    response: 'MAHSR offers gourmet dining in collaboration with top chefs! Options include Gujarati Farsan (Dhokla, Thepla), Mumbai Vada Pav platters, Japanese Bento boxes, Continental breakfasts, and special Jain/vegan meals.'
  },
  {
    keywords: ['wifi', 'internet', 'charging', 'socket', 'amenities', 'features'],
    response: 'Every coach features ultra-fast 5G Wi-Fi, universal 230V & USB-C power sockets at every seat, 180-degree rotating seats, noise-dampened aerodynamic bodies, and baby feeding rooms.'
  },
  {
    keywords: ['refund', 'cancel', 'cancellation', 'money back'],
    response: 'Tickets cancelled more than 4 hours before departure receive an 85% instant refund back to the source payment method within 2 hours. Between 4 hours and 30 minutes, a 50% refund applies.'
  },
  {
    keywords: ['station', 'stations', 'route', 'stops'],
    response: 'The 508 km corridor has 12 modern stations: Mumbai BKC, Thane, Virar, Boisar, Vapi, Bilimora, Surat, Bharuch, Vadodara, Anand, Ahmedabad Junction, and Sabarmati Hub.'
  },
  {
    keywords: ['platform', 'gate', 'boarding', 'security'],
    response: 'Boarding commences 15 minutes prior to departure. Passengers must scan their QR e-ticket at the Smart Turnstile Flap Gates located at Concourse Level.'
  }
];

router.post('/chat', (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message query is required.' });
  }

  const lower = message.toLowerCase();
  let matched = KNOWLEDGE_BASE.find(item =>
    item.keywords.some(k => lower.includes(k))
  );

  let reply;
  if (matched) {
    reply = matched.response;
  } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('namaste')) {
    reply = 'Namaste! I am BulletMitra, your MAHSR AI Travel Companion. How may I assist you with your Mumbai-Ahmedabad bullet train journey today? You can ask about train speeds, luggage limits, undersea tunnel facts, catering menus, or station wayfinding!';
  } else {
    reply = `I'm happy to help with MAHSR high-speed rail inquiries. The Mumbai-Ahmedabad bullet train runs at 320 km/h covering 508 km across 12 stations. You can ask me about tickets, station maps, luggage limits, undersea tunnels, or seat selection!`;
  }

  return res.json({
    reply,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
