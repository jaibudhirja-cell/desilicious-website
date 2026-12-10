/* ==========================================================================
   DesiLicious — Preview data & configuration
   --------------------------------------------------------------------------
   IMPORTANT: Everything marked "sample" is PROVISIONAL demo content so the
   preview can show working features. Replace with verified menu / prices.
   VERIFIED business rules (from the brief): see CONFIG.rules
   ========================================================================== */
window.DL = window.DL || {};

DL.CONFIG = {
  brand: 'DesiLicious',
  location: 'Solihull, United Kingdom',
  // --- placeholders: replace with real contact details ---
  phoneDisplay: '07700 900123',
  phoneTel: '+447700900123',
  whatsapp: '447700900123',
  email: 'hello@desilicious.uk',
  // --- rules supplied in the brief (verified) ---
  rules: {
    alcMin: 30,            // À la carte minimum order £30
    alcCutoffHour: 19,     // Next-day ordering deadline 7 PM
    frozenMin: 50,         // Frozen minimum order £50
    frozenPrepDays: [2, 3],// 2–3 days preparation
    weeklyDiscount: 0.10,  // Weekly plan saves 10%
    monthlyDiscount: 0.15  // Monthly plan saves 15%
  },
  // --- provisional operational settings (NOT verified – change freely) ---
  sample: {
    deliveryFee: 3.5,            // flat sample fee for non-plan delivery
    tiffinVeg: 7.5,              // per-day sample price
    tiffinNonVeg: 8.5,
    tiffinWeeklyDays: 5,
    tiffinMonthlyDays: 20,
    tiffinCutoff: { day: 6, hour: 19 }, // Saturday 7 PM for the following week
    cateringLeadDays: 5,
    coreZones: ['B90', 'B91', 'B92', 'B93', 'B94', 'B26', 'B27', 'B28', 'B37', 'B36'],
    extendedPrefixes: ['B', 'CV', 'WS', 'WV', 'DY']
  },
  usePhotos: false // set true after dropping photos in /assets/img/<dish-id>.jpg
};

/* ------------------------- Tiffin weekly menu (sample) ------------------------- */
DL.TIFFIN = [
  { d: 'Mon', full: 'Monday', veg: { name: 'Rajma Masala Thali', items: ['Rajma masala', 'Aloo gobi sabzi', 'Jeera rice', '3 fresh rotis', 'Kachumber salad'], art: { k: 'box', c: '#9E2F1B', c2: '#D9A441' } },
    non: { name: 'Home-style Chicken Curry Thali', items: ['Chicken curry', 'Tadka dal', 'Jeera rice', '3 fresh rotis', 'Kachumber salad'], art: { k: 'box', c: '#C2551B', c2: '#D9A441' } } },
  { d: 'Tue', full: 'Tuesday', veg: { name: 'Kadhi Chawal Thali', items: ['Punjabi kadhi & pakora', 'Bhindi masala', 'Steamed rice', '3 fresh rotis', 'Pickle & papad'], art: { k: 'box', c: '#E3B53A', c2: '#7A9A3A' } },
    non: { name: 'Egg Curry Thali', items: ['Egg curry', 'Aloo jeera', 'Steamed rice', '3 fresh rotis', 'Pickle & papad'], art: { k: 'box', c: '#D2771F', c2: '#E3B53A' } } },
  { d: 'Wed', full: 'Wednesday', veg: { name: 'Palak Paneer Thali', items: ['Palak paneer', 'Dal tadka', 'Jeera rice', '3 fresh rotis', 'Onion salad'], art: { k: 'box', c: '#3F6B33', c2: '#E3B53A' } },
    non: { name: 'Keema Matar Thali', items: ['Lamb keema matar', 'Dal tadka', 'Jeera rice', '3 fresh rotis', 'Onion salad'], art: { k: 'box', c: '#8F3B1D', c2: '#3F6B33' } } },
  { d: 'Thu', full: 'Thursday', veg: { name: 'Chole Thali', items: ['Punjabi chole', 'Aloo matar', 'Steamed rice', '3 fresh rotis', 'Boondi raita'], art: { k: 'box', c: '#A5612A', c2: '#D9A441' } },
    non: { name: 'Butter Chicken Thali', items: ['Butter chicken', 'Dal makhani', 'Jeera rice', '3 fresh rotis', 'Boondi raita'], art: { k: 'box', c: '#D2571F', c2: '#E8C27A' } } },
  { d: 'Fri', full: 'Friday', veg: { name: 'Biryani Friday — Veg', items: ['Vegetable dum biryani', 'Mixed veg raita', 'Mirchi ka salan', 'Gulab jamun'], art: { k: 'box', c: '#D9A441', c2: '#8F2713' } },
    non: { name: 'Biryani Friday — Chicken', items: ['Chicken dum biryani', 'Mixed veg raita', 'Mirchi ka salan', 'Gulab jamun'], art: { k: 'box', c: '#C98512', c2: '#8F2713' } } }
];

/* ------------------------- À la carte menu (sample) ------------------------- */
DL.CATS_ALC = ['All', 'Starters', 'Veg Mains', 'Non-Veg Mains', 'Biryani', 'Breads & Rice', 'Desserts & Drinks'];
DL.ALC = [
  { id: 'a-samosa', n: 'Punjabi Samosa (2)', d: 'Crisp pastry, spiced potato & peas, tamarind chutney.', p: 3.5, c: 'Starters', v: 1, s: 2, pop: 1, art: { k: 'samosa' } },
  { id: 'a-bhaji', n: 'Onion Bhaji (4)', d: 'Gram-flour fritters with sliced onion and fennel.', p: 3.75, c: 'Starters', v: 1, s: 1, art: { k: 'bhaji' } },
  { id: 'a-paneertikka', n: 'Paneer Tikka', d: 'Charred paneer, peppers & onion, mint chutney.', p: 6.5, c: 'Starters', v: 1, s: 2, art: { k: 'tikka', c: '#D9772B' } },
  { id: 'a-chicken65', n: 'Chicken 65', d: 'South-Indian style crisp chicken, curry leaf, chilli.', p: 6.95, c: 'Starters', v: 0, s: 3, art: { k: 'tikka', c: '#B5381F' } },
  { id: 'a-dalmakhani', n: 'Dal Makhani', d: 'Slow-cooked black lentils finished with butter & cream.', p: 7.5, c: 'Veg Mains', v: 1, s: 1, pop: 1, art: { k: 'curry', c: '#5A2A17', p: 'lentil' } },
  { id: 'a-paneerbm', n: 'Paneer Butter Masala', d: 'Soft paneer in a silky tomato-cashew gravy.', p: 8.5, c: 'Veg Mains', v: 1, s: 1, pop: 1, art: { k: 'curry', c: '#D2571F', p: 'paneer' } },
  { id: 'a-chana', n: 'Chana Masala', d: 'Chickpeas simmered with onion, tomato & whole spices.', p: 7, c: 'Veg Mains', v: 1, s: 2, art: { k: 'curry', c: '#A5612A', p: 'beans' } },
  { id: 'a-palak', n: 'Palak Paneer', d: 'Spinach purée with paneer, garlic & a touch of cream.', p: 8.5, c: 'Veg Mains', v: 1, s: 1, art: { k: 'curry', c: '#3F6B33', p: 'paneer' } },
  { id: 'a-baingan', n: 'Baingan Bharta', d: 'Fire-roasted aubergine mashed with onion & tomato.', p: 7.5, c: 'Veg Mains', v: 1, s: 2, art: { k: 'curry', c: '#8A4A1F', p: 'none' } },
  { id: 'a-butterchicken', n: 'Butter Chicken', d: 'Tandoori-style chicken in a mellow tomato-butter sauce.', p: 9.5, c: 'Non-Veg Mains', v: 0, s: 1, pop: 1, art: { k: 'curry', c: '#D2571F', p: 'chicken' } },
  { id: 'a-rogan', n: 'Lamb Rogan Josh', d: 'Slow-braised lamb, Kashmiri chilli, fennel & ginger.', p: 10.95, c: 'Non-Veg Mains', v: 0, s: 2, art: { k: 'curry', c: '#A12A14', p: 'chicken' } },
  { id: 'a-ctm', n: 'Chicken Tikka Masala', d: 'Char-grilled chicken tikka in a rich masala.', p: 9.5, c: 'Non-Veg Mains', v: 0, s: 2, art: { k: 'curry', c: '#C9461A', p: 'chicken' } },
  { id: 'a-fish', n: 'Goan Fish Curry', d: 'White fish in coconut, tamarind & red chilli.', p: 10.5, c: 'Non-Veg Mains', v: 0, s: 3, art: { k: 'curry', c: '#D98A1B', p: 'chicken' } },
  { id: 'a-eggcurry', n: 'Egg Curry', d: 'Boiled eggs in a home-style onion-tomato masala.', p: 7.5, c: 'Non-Veg Mains', v: 0, s: 2, art: { k: 'curry', c: '#B9561E', p: 'egg' } },
  { id: 'a-vegbiryani', n: 'Vegetable Dum Biryani', d: 'Basmati, seasonal vegetables, saffron, sealed & steamed.', p: 8.5, c: 'Biryani', v: 1, s: 2, art: { k: 'biryani', c: '#D9A441' } },
  { id: 'a-chickbiryani', n: 'Chicken Dum Biryani', d: 'Marinated chicken layered with fragrant basmati.', p: 9.95, c: 'Biryani', v: 0, s: 2, pop: 1, art: { k: 'biryani', c: '#C98512' } },
  { id: 'a-lambbiryani', n: 'Lamb Biryani', d: 'Tender lamb, caramelised onion, mint and saffron.', p: 11.5, c: 'Biryani', v: 0, s: 2, art: { k: 'biryani', c: '#B8731A' } },
  { id: 'a-jeera', n: 'Jeera Rice', d: 'Basmati tempered with cumin.', p: 3, c: 'Breads & Rice', v: 1, s: 0, art: { k: 'rice' } },
  { id: 'a-naan', n: 'Butter Naan', d: 'Soft leavened bread, brushed with butter.', p: 2.5, c: 'Breads & Rice', v: 1, s: 0, art: { k: 'naan' } },
  { id: 'a-roti', n: 'Tandoori Roti (2)', d: 'Whole-wheat flatbread with a charred edge.', p: 2.5, c: 'Breads & Rice', v: 1, s: 0, art: { k: 'roti' } },
  { id: 'a-paratha', n: 'Laccha Paratha', d: 'Flaky layered whole-wheat paratha.', p: 2.75, c: 'Breads & Rice', v: 1, s: 0, art: { k: 'roti', layered: 1 } },
  { id: 'a-gulab', n: 'Gulab Jamun (2)', d: 'Warm milk dumplings in rose-cardamom syrup.', p: 3.5, c: 'Desserts & Drinks', v: 1, s: 0, art: { k: 'gulab' } },
  { id: 'a-kheer', n: 'Rice Kheer', d: 'Slow-cooked rice pudding with pistachio.', p: 3.95, c: 'Desserts & Drinks', v: 1, s: 0, art: { k: 'kheer' } },
  { id: 'a-lassi', n: 'Sweet Lassi', d: 'Chilled yoghurt drink, lightly sweet.', p: 3.5, c: 'Desserts & Drinks', v: 1, s: 0, art: { k: 'lassi', c: '#F2E3BF' } },
  { id: 'a-mango', n: 'Mango Lassi', d: 'Yoghurt blended with ripe mango.', p: 3.95, c: 'Desserts & Drinks', v: 1, s: 0, art: { k: 'lassi', c: '#EDA928' } }
];

/* ------------------------- Frozen food (sample) ------------------------- */
DL.CATS_FRZ = ['All', 'Curries', 'Biryani & Rice', 'Breads & Snacks'];
DL.FRZ = [
  { id: 'f-dal', n: 'Dal Makhani', d: 'Single-portion tub, reheats in minutes.', p: 4.95, c: 'Curries', v: 1, s: 1, w: '400g', art: { k: 'curry', c: '#5A2A17', p: 'lentil' } },
  { id: 'f-rajma', n: 'Rajma Masala', d: 'Kidney beans in a slow-cooked masala.', p: 4.5, c: 'Curries', v: 1, s: 1, w: '400g', art: { k: 'curry', c: '#9E2F1B', p: 'beans' } },
  { id: 'f-chana', n: 'Chana Masala', d: 'Everyday chickpea curry.', p: 4.5, c: 'Curries', v: 1, s: 2, w: '400g', art: { k: 'curry', c: '#A5612A', p: 'beans' } },
  { id: 'f-paneer', n: 'Paneer Butter Masala', d: 'Paneer in creamy tomato gravy.', p: 5.95, c: 'Curries', v: 1, s: 1, w: '400g', art: { k: 'curry', c: '#D2571F', p: 'paneer' } },
  { id: 'f-butter', n: 'Butter Chicken', d: 'Our best-loved curry, portioned to freeze.', p: 6.5, c: 'Curries', v: 0, s: 1, w: '400g', pop: 1, art: { k: 'curry', c: '#D2571F', p: 'chicken' } },
  { id: 'f-chickcurry', n: 'Home-style Chicken Curry', d: 'Bone-in style, everyday masala.', p: 6.25, c: 'Curries', v: 0, s: 2, w: '400g', art: { k: 'curry', c: '#B9561E', p: 'chicken' } },
  { id: 'f-lamb', n: 'Lamb Curry', d: 'Slow-cooked until tender.', p: 7.5, c: 'Curries', v: 0, s: 2, w: '400g', art: { k: 'curry', c: '#A12A14', p: 'chicken' } },
  { id: 'f-kofta', n: 'Malai Kofta', d: 'Vegetable dumplings in cashew gravy.', p: 5.95, c: 'Curries', v: 1, s: 1, w: '400g', art: { k: 'curry', c: '#E0A150', p: 'paneer' } },
  { id: 'f-vegbir', n: 'Veg Biryani', d: 'Ready-to-reheat saffron rice & vegetables.', p: 5.5, c: 'Biryani & Rice', v: 1, s: 2, w: '450g', art: { k: 'biryani', c: '#D9A441' } },
  { id: 'f-chickbir', n: 'Chicken Biryani', d: 'Dum-style, portioned for one.', p: 6.5, c: 'Biryani & Rice', v: 0, s: 2, w: '450g', pop: 1, art: { k: 'biryani', c: '#C98512' } },
  { id: 'f-jeera', n: 'Jeera Rice', d: 'Basmati with cumin.', p: 2.5, c: 'Biryani & Rice', v: 1, s: 0, w: '300g', art: { k: 'rice' } },
  { id: 'f-samosa', n: 'Samosa Pack (6)', d: 'Ready to bake or air-fry.', p: 4.5, c: 'Breads & Snacks', v: 1, s: 2, w: '6 pcs', art: { k: 'samosa' } },
  { id: 'f-paratha', n: 'Laccha Paratha (5)', d: 'Flaky layers, cook from frozen.', p: 3.95, c: 'Breads & Snacks', v: 1, s: 0, w: '5 pcs', art: { k: 'roti', layered: 1 } },
  { id: 'f-chapati', n: 'Chapati (10)', d: 'Soft everyday flatbread.', p: 3.5, c: 'Breads & Snacks', v: 1, s: 0, w: '10 pcs', art: { k: 'roti' } }
];
DL.BUNDLES = [
  { id: 'b-student', n: 'The Student Stack', who: 'Students', d: '11 meals to power a term of lectures & deadlines.', items: { 'f-dal': 2, 'f-rajma': 2, 'f-chickcurry': 2, 'f-vegbir': 2, 'f-chapati': 2, 'f-samosa': 1 } },
  { id: 'b-family', n: 'The Family Freezer Fill', who: 'Families', d: 'Sunday-sorted dinners for busy weeknights.', items: { 'f-butter': 3, 'f-paneer': 2, 'f-chickbir': 2, 'f-dal': 2, 'f-paratha': 2, 'f-samosa': 1 } },
  { id: 'b-comfort', n: 'The Comfort Collection', who: 'Elderly & easy meals', d: 'Gentle, home-style portions that heat in minutes.', items: { 'f-dal': 3, 'f-chana': 2, 'f-chickcurry': 2, 'f-jeera': 3, 'f-chapati': 2 } }
];
DL.PERSONAS = {
  students: { t: 'For students', h: 'Real food between lectures.', pts: ['Batch-order once and eat well for weeks','Single-portion tubs — no waste, no cooking marathon','Budget-friendly vs. daily takeaways','Reheat from frozen in minutes'], art: { k: 'curry', c: '#D2571F', p: 'paneer' } },
  families: { t: 'For families', h: 'Dinner, sorted for the week.', pts: ['Fill the freezer for hectic school nights','Mix veg and non-veg to keep everyone happy','Plan ahead with 2–3 days preparation','Delivered to your door so there is one less errand'], art: { k: 'biryani', c: '#D9A441' } },
  elderly: { t: 'For elderly customers', h: 'Familiar flavours, zero effort.', pts: ['Home-style meals that need only reheating','Portions sized for one or two','Order by phone or WhatsApp — no app needed','Extended-area delivery enquiries welcome'], art: { k: 'curry', c: '#5A2A17', p: 'lentil' } }
};

/* ------------------------- Catering (sample) ------------------------- */
DL.PKGS = [
  { id: 'p-gather', n: 'The Gathering', g: '10–25 guests', from: 12.5, pts: ['2 starters','2 mains (1 veg, 1 non-veg)','Rice & fresh breads','Raita & chutneys','1 dessert'] },
  { id: 'p-celebrate', n: 'The Celebration', g: '25–60 guests', from: 15.95, pts: ['3 starters','3 mains + dal','Biryani or pulao','Breads, salad & raita','2 desserts'], hot: 1 },
  { id: 'p-grand', n: 'The Grand Feast', g: '60+ guests', from: 19.5, pts: ['Live-style starter selection','4 mains + dal','Biryani & pulao','Breads, salads, raita','Desserts & chai'] }
];
DL.BOXES = [
  { id: 'cb-veg', n: 'Veg Meal Box', d: 'Paneer main, dal, rice, 2 rotis, salad & dessert.', p: 11.5, art: { k: 'box', c: '#D2571F', c2: '#3F6B33' } },
  { id: 'cb-non', n: 'Non-Veg Meal Box', d: 'Chicken curry, dal, rice, 2 rotis, salad & dessert.', p: 12.5, art: { k: 'box', c: '#B9561E', c2: '#D9A441' } },
  { id: 'cb-bir', n: 'Biryani Box', d: 'Dum biryani, raita, salan & dessert.', p: 12.95, art: { k: 'box', c: '#D9A441', c2: '#8F2713' } }
];
DL.EVENTS = [['Birthday','Family & friends'],['Wedding','Mehndi, sangeet, reception'],['Corporate','Office lunches & launches'],['Festival','Diwali, Eid, Navratri…'],['House party','Housewarming & get-togethers'],['Other','Tell us more']];
DL.FOODPREF = ['North Indian','South Indian','Street food / chaat','Biryani focus','Indo-Chinese','Mild & family friendly','Extra spicy','Live counters'];
DL.DIETS = ['Vegetarian','Vegan','Jain','Halal','Gluten-free','Nut allergy','Dairy-free','No onion/garlic'];

/* ------------------------- FAQ ------------------------- */
DL.FAQ = [
  { s: 'general', q: 'Where is DesiLicious based and where do you deliver?', a: 'We cook in Solihull, UK. Use the postcode checker to see whether your address is inside our delivery area. If you are outside it, collection or an extended-delivery enquiry may be possible. (Demo postcode zones are provisional.)' },
  { s: 'tiffin', q: 'How do the Weekly and Monthly tiffin plans work?', a: 'Choose your days, pick veg or non-veg for each, then choose a plan. Weekly plans save 10% and Monthly plans save 15% compared with ordering day by day. Delivery or pickup can be selected at checkout.' },
  { s: 'tiffin', q: 'What is the tiffin ordering deadline?', a: 'Plans are ordered ahead of the week they start. The preview uses Saturday 7 PM (UK time) as a sample cut-off — the real deadline will be confirmed by the business.' },
  { s: 'alacarte', q: 'What is the minimum order for À La Carte?', a: 'À La Carte orders have a £30 minimum. Orders for next-day delivery must be placed by 7 PM.' },
  { s: 'alacarte', q: 'I missed the 7 PM deadline — what happens?', a: 'Orders placed after 7 PM can no longer be delivered the next day, so the earliest available date moves one day later.' },
  { s: 'frozen', q: 'What is the minimum order for Frozen Food?', a: 'Frozen Food orders have a £50 minimum, designed for batch ordering so you can stock your freezer.' },
  { s: 'frozen', q: 'How long does frozen food take to prepare?', a: 'Please allow 2–3 days of preparation. If you live outside our regular delivery area, send an extended delivery enquiry and we will see what is possible.' },
  { s: 'catering', q: 'How do I get a catering quote?', a: 'Use the enquiry builder: choose your event, date and guest count, tell us your food preferences and dietary needs, then leave your contact details. We will reply with a tailored proposal.' },
  { s: 'catering', q: 'Can I order individual boxes instead of a full package?', a: 'Yes — individual meal boxes are available for offices, parties and gatherings. Add them to your basket from the Catering page.' },
  { s: 'general', q: 'Is this a live website?', a: 'No. This is Interactive Preview V1 — a working front-end demonstration. No payments are taken, no orders are sent and no personal data leaves your browser.' }
];
