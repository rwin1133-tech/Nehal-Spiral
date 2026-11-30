// All visitor-facing Persian content. POEM and LETTER are immutable source-of-truth strings
// copied verbatim from the project brief (outer « » are the brief's quotation delimiters).

export const SLOGAN = 'در باغ خودت قدم بزن.';
export const SUBSLOGAN = 'هر گوشه، یک کشف تازه از توست.';

// Poem: 7 couplets, line breaks exactly as supplied.
export const POEM_COUPLETS = [
  ['امیدی بر جماعت نیست، می‌خواهم رها باشم', 'اگر بی انتها هم نیستم، می‌خواهم بی ابتدا باشم'],
  ['چه می‌شد بین مردم رد شوی آرام و نامریی', 'که مدت‌هاست می‌خواهم فقط یک شب خدا باشم'],
  ['اگر یک بار دیگر فرصتی باشد که تا دنیا -', 'بیایم، دوست دارم تا قیامت در کُما باشم'],
  ['خیابان‌ها پر از دلدار و معشوقان سردرگم', 'ولی کو آن که پیشش می‌توانم بی ریا باشم؟'],
  ['کسی باید بیاید مثل من باشد، خودم باشد', 'که با او جای لفظ مضحک من یا تو، «ما» باشم'],
  ['یکی باشد که بعد از سال‌ها نزدیک او بودن', 'به غاف‌لگیر کردن‌های نابش آشنا باشم'],
  ['دلم یک دوست می‌خواهد که اوقاتی که دلتنگم', 'بگوید خانه را ول کن، بگو من کی، کجا باشم؟'],
];
// Notebook pages: how couplets are grouped per page (grouping only; text untouched).
export const POEM_PAGES = [[0, 1], [2, 3], [4, 5], [6]];

export const LETTER =
  'اینم جایزه من به تو، از همون موقع که ایده‌ت رو دیدم تو فکرم بود برات یه تجربه ازش درست کنم، درسته نمیتونم اون تجربه واقعی رو بهت بدم، ولی الان این تنها کاری بود که میتونستم بکنم، امیدوارم ازش لذت برده باشی《: .';

// Fifi's lines. The first three are from the brief; the rest are short, original.
export const FIFI = {
  welcome: 'خوش اومدی به نهال... اینجا عجله‌ای نیست.',
  counter: 'چیزی میل داری؟ می‌تونم برات آماده کنم.',
  explore: 'تا سفارشت آماده می‌شه، می‌تونی یه نگاهی به اطراف بندازی. اینجا چیزهای کوچیکی برای کشف کردن هست.',
  ordered: (name) => `${name}... خوبه. حدود یک دقیقه طول می‌کشه.`,
  ready: 'سفارشت آماده‌ست. هر وقت خواستی بیا.',
  waiting: 'هنوز داره آماده می‌شه. عجله‌ای نیست.',
  collected: 'نوش جان.',
  purr: '...',
};

export const MENU = [
  { id: 'espresso', name: 'اسپرسو', note: 'کوتاه و پررنگ', kind: 'drink', cup: 'small', color: '#5a3a25' },
  { id: 'cappuccino', name: 'کاپوچینو', note: 'با کف نرم', kind: 'drink', cup: 'wide', color: '#a77b57' },
  { id: 'latte', name: 'لاته', note: 'ملایم و شیری', kind: 'drink', cup: 'tall', color: '#c2a07c' },
  { id: 'hotchoc', name: 'هات چاکلت', note: 'غلیظ و گرم', kind: 'drink', cup: 'wide', color: '#4a2c20' },
  { id: 'tea', name: 'چای', note: 'دم‌کرده، با عطر گیاهی', kind: 'drink', cup: 'glass', color: '#b5651d' },
  { id: 'cake', name: 'کیک هویج', note: 'کوچک', kind: 'dessert', color: '#d0894f' },
  { id: 'cookie', name: 'کوکی شکلاتی', note: 'کوچک', kind: 'dessert', color: '#7a4b32' },
];

export const AREAS = {
  entrance: 'ورودی',
  hall: 'سالن نهال',
  counter: 'پیشخوان',
  reading: 'کنج کتاب',
  garden: 'باغ داخلی',
  art: 'گوشه‌ی نقاشی',
  photo: 'گوشه‌ی عکاسی',
  personal: 'میز کنار پنجره',
  shop: 'گلخانه‌ی کوچک',
  hidden: 'باغ پنهان',
};

export const ALCHEMIST = {
  title: 'کیمیاگر',
  // Original text; not a passage from the book.
  pages: [
    'گاهی راه از جایی شروع می‌شود که هیچ‌کس نمی‌بیند؛ از یک دلتنگی کوچک، از رؤیایی که پشت سر هم برمی‌گردد.',
    'سفر همیشه به جایی دور نمی‌رسد. گاهی آن‌قدر می‌روی که به خودت برمی‌گردی.',
    'و آنچه دنبالش بودی، آرام‌آرام در خود مسیر شکل می‌گیرد؛ مثل نهالی که هر روز کمی بالاتر می‌رود.',
  ],
};

export const OTHER_BOOKS = [
  'کتابی که نیمه‌کاره ماند، هنوز منتظر توست.',
  'بعضی جمله‌ها را باید دوباره خواند؛ نه چون سخت‌اند، چون آدم هر بار جور دیگری می‌شود.',
  'زیر یک جمله خط کشیدن، یعنی به خودت یادآوری کنی که اینجا بودی.',
  'بین دو صفحه، همیشه جایی برای نفس کشیدن هست.',
];

export const GARDEN_MESSAGES = [
  'کوتاه بایست. گوش بده. باغ هم نفس می‌کشد.',
  'رشد همیشه دیده نمی‌شود؛ ولی همیشه اتفاق می‌افتد.',
  'لازم نیست امروز به همه‌چیز برسی.',
];

export const SYMBOLIC_PLANTS = [
  { id: 'patience', name: 'صبر', text: 'ریشه‌ها در تاریکی کار می‌کنند. صبر یعنی به همین کار پنهان اعتماد کنی.', color: '#6f8a4a', kind: 'fern' },
  { id: 'hope', name: 'امید', text: 'برگ تازه بی‌صدا از دل شاخه‌ی خشک بیرون می‌آید.', color: '#9bb561', kind: 'sprout' },
  { id: 'courage', name: 'شجاعت', text: 'گاهی شجاعت فقط همین است: یک بار دیگر رو به نور برگردی.', color: '#5f7c3c', kind: 'ficus' },
  { id: 'self', name: 'خودشناسی', text: 'هر برگ، یک گوشه‌ی تازه از توست. نگاه کن و بشناس.', color: '#7d9a52', kind: 'pothos' },
  { id: 'begin', name: 'آغازی تازه', text: 'همه‌چیز از یک دانه‌ی کوچک شروع می‌شود؛ حتی بزرگ‌ترین باغ‌ها.', color: '#a6bf6a', kind: 'seed' },
  { id: 'resilience', name: 'ایستادگی', text: 'طوفان شاخه را می‌شکند، ریشه را نه. هنوز می‌شود دوباره سبز شد.', color: '#587a43', kind: 'sapling' },
];
