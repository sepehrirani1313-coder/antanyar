/* آنتن‌یار — دادهٔ هزینهٔ رجیستری و قیمت بازار. این فایل دستی به‌روز می‌شود. */
window.APP = window.APP || {};
APP.PRICES = {
  updated: '۱۷ آذر ۱۴۰۵',
  marketUpdated: '۵ دی ۱۴۰۵',
  source: {
    label: 'زومیت — هزینهٔ رجیستری آیفون چقدر است؟ (به‌روزرسانی ۱۷ آذر ۱۴۰۵)',
    url: 'https://www.zoomit.ir/mobile-learning/437691-iphone-registry-fee/'
  },
  marketSource: {
    label: 'دیجیاتو — قیمت روز آیفون و آیپد (رجیسترشده، ۵ دی ۱۴۰۵)',
    url: 'https://digiato.com/mobile/iphone-prices-weekly-iran'
  },
  note: 'ارقام «تعرفهٔ مسافری» و تقریبی‌اند؛ ممکن است در سامانهٔ همتا یا گمرک کمی متفاوت باشد. هزینهٔ نهایی = تعرفهٔ گمرک + (در خرید از فروشگاه) هزینهٔ پاسپورت که فروشنده می‌گیرد. قیمت‌های بازار از جدول «آیفون‌های رجیسترشده» است و فعلاً فقط برای مدل‌هایی که منبع معتبر داشتند ثبت شده.',
  stopped: [
    {
      label: 'آیفون ۱۸ / ۱۸ پرو / ۱۸ پرو مکس / دوئو',
      note: 'از آبان ۱۴۰۵ رجیستری مسافری ۱۸ پرو، ۱۸ پرو مکس و دوئو ممنوع شده و هزینه‌اش هنوز اعلام نشده است.'
    }
  ],
  models: [
    { id: 'iphone-17-pro-max', label: 'آیفون ۱۷ پرو مکس', priceLabel: '۱۳۰۰ دلار', family: '۱۷', reg: 172400000, market: 610000000, marketNote: '۲۵۶ گیگابایت' },
    { id: 'iphone-17-pro', label: 'آیفون ۱۷ پرو', priceLabel: '۱۱۵۰ دلار', family: '۱۷', reg: 158750000, market: 550000000, marketNote: '۲۵۶ گیگابایت' },
    { id: 'iphone-air', label: 'آیفون ایر', priceLabel: '۱۱۱۲ دلار', family: '۱۷', reg: 139200000, market: null },
    { id: 'iphone-17', label: 'آیفون ۱۷', priceLabel: '۸۸۵ دلار', family: '۱۷', reg: 110900000, market: 404000000, marketNote: '۲۵۶ گیگابایت' },

    { id: 'iphone-16-pro-max', label: 'آیفون ۱۶ پرو مکس', priceLabel: '۹۰۰ دلار', family: '۱۶', reg: 109400000, market: 520000000, marketNote: '۲۵۶ گیگابایت' },
    { id: 'iphone-16-pro', label: 'آیفون ۱۶ پرو', priceLabel: '۹۳۵ دلار', family: '۱۶', reg: 100400000, market: null },
    { id: 'iphone-16-plus', label: 'آیفون ۱۶ پلاس', priceLabel: '۹۱۰ دلار', family: '۱۶', reg: 107200000, market: null },
    { id: 'iphone-16', label: 'آیفون ۱۶', priceLabel: '۵۹۹ دلار', family: '۱۶', reg: 87350000, market: 381000000, marketNote: '۱۲۸ گیگابایت' },
    { id: 'iphone-16e', label: 'آیفون 16e', priceLabel: '۵۷۰ دلار', family: '۱۶', reg: 75750000, market: null },

    { id: 'iphone-15-pro-max', label: 'آیفون ۱۵ پرو مکس', priceLabel: '۸۰۰ دلار', family: '۱۵', reg: 100450000, market: null },
    { id: 'iphone-15-pro', label: 'آیفون ۱۵ پرو', priceLabel: '۷۰۰ دلار', family: '۱۵', reg: 87850000, market: null },
    { id: 'iphone-15-plus', label: 'آیفون ۱۵ پلاس', priceLabel: '۶۸۰ دلار', family: '۱۵', reg: 85500000, market: null },
    { id: 'iphone-15', label: 'آیفون ۱۵', priceLabel: '۶۵۰ دلار', family: '۱۵', reg: 76800000, market: 305000000, marketNote: '۱۲۸ گیگابایت' },

    { id: 'iphone-14-pro-max', label: 'آیفون ۱۴ پرو مکس', priceLabel: '۵۹۰ دلار', family: '۱۴', reg: 27900000, market: null },
    { id: 'iphone-14-pro', label: 'آیفون ۱۴ پرو', priceLabel: '۵۸۰ دلار', family: '۱۴', reg: 28100000, market: null },
    { id: 'iphone-14-plus', label: 'آیفون ۱۴ پلاس', priceLabel: '۵۷۰ دلار', family: '۱۴', reg: 26150000, market: null },
    { id: 'iphone-14', label: 'آیفون ۱۴', priceLabel: '۵۰۶ یورو', family: '۱۴', reg: 24950000, market: null },

    { id: 'iphone-13-pro-max', label: 'آیفون ۱۳ پرو مکس', priceLabel: '۵۳۰ دلار', family: '۱۳', reg: 22700000, market: null },
    { id: 'iphone-13-pro', label: 'آیفون ۱۳ پرو', priceLabel: '۴۲۲ دلار', family: '۱۳', reg: 21650000, market: null },
    { id: 'iphone-13-mini', label: 'آیفون ۱۳ مینی', priceLabel: '۳۹۹ دلار', family: '۱۳', reg: 22300000, market: null },
    { id: 'iphone-13', label: 'آیفون ۱۳', priceLabel: '۳۱۸ دلار', family: '۱۳', reg: 19350000, market: null }
  ]
};
