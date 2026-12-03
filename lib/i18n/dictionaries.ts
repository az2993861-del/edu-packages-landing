import type { Language } from '@/lib/types';

export interface TranslationDictionary {
  nav: {
    home: string;
    services: string;
    pricing: string;
    howItWorks: string;
    courses: string;
    about: string;
    contact: string;
    login: string;
    dashboard: string;
    admin: string;
    cart: string;
    getStarted: string;
    logout: string;
  };
  theme: {
    light: string;
    dark: string;
    toggleLabel: string;
  };
  language: {
    switchLabel: string;
    fa: string;
    en: string;
  };
  hero: {
    kicker: string;
    trustNote: string;
  };
  benefits: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: { title: string; description: string }[];
  };
  audiences: {
    sectionTitle: string;
    sectionSubtitle: string;
    beginner: {
      eyebrow: string;
      title: string;
      description: string;
      points: string[];
      cta: string;
    };
    traditional: {
      eyebrow: string;
      title: string;
      description: string;
      points: string[];
      cta: string;
    };
  };
  packageSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    featuresLabel: string;
    deliverablesLabel: string;
    audienceLabel: string;
    priceLabel: string;
    priceUnconfiguredTitle: string;
    priceUnconfiguredHint: string;
    addToCart: string;
    addedToCart: string;
    viewCart: string;
    checkoutDisabledHint: string;
    adminConfigureLink: string;
  };
  workflow: {
    sectionTitle: string;
    sectionSubtitle: string;
    stepPrefix: string;
  };
  coursesSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    comingSoonBadge: string;
    emptyTitle: string;
    emptyDescription: string;
    capabilities: string[];
    enrollBtn: string;
    enrolledBadge: string;
    lessonsCount: string;
    freePreview: string;
  };
  faqSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    empty: string;
  };
  aboutSection: {
    sectionTitle: string;
    description: string;
    principles: { title: string; text: string }[];
  };
  contactSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    emailLabel: string;
    phoneLabel: string;
    addressLabel: string;
    supportCta: string;
  };
  finalCta: {
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
  };
  footer: {
    navigationTitle: string;
    legalTitle: string;
    contactTitle: string;
    privacy: string;
    terms: string;
    copyright: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    resetTitle: string;
    resetSubtitle: string;
    email: string;
    password: string;
    fullName: string;
    mobile: string;
    mobilePlaceholder: string;
    submitLogin: string;
    submitRegister: string;
    submitResetRequest: string;
    submitResetConfirm: string;
    forgotPassword: string;
    noAccount: string;
    hasAccount: string;
    verifyBannerTitle: string;
    verifyBannerAction: string;
    verifySuccess: string;
    resetSuccess: string;
    errors: Record<string, string>;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDescription: string;
    browsePackage: string;
    remove: string;
    quantity: string;
    subtotal: string;
    proceedCheckout: string;
    unconfiguredItemWarning: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    customerInfoTitle: string;
    fullName: string;
    email: string;
    mobile: string;
    billingCompany: string;
    billingAddress: string;
    orderNotes: string;
    discountLabel: string;
    discountPlaceholder: string;
    applyDiscount: string;
    discountApplied: string;
    termsLabel: string;
    orderSummaryTitle: string;
    subtotal: string;
    discount: string;
    finalTotal: string;
    paymentMethodTitle: string;
    zarinpalTitle: string;
    zarinpalDesc: string;
    gatewayUnconfiguredNotice: string;
    gatewaySandboxNotice: string;
    submitOrder: string;
    processingOrder: string;
    loginRequired: string;
    retryPayment: string;
  };
  paymentResult: {
    verifyingTitle: string;
    paidTitle: string;
    paidDesc: string;
    failedTitle: string;
    failedDesc: string;
    cancelledTitle: string;
    cancelledDesc: string;
    pendingTitle: string;
    pendingDesc: string;
    unconfiguredTitle: string;
    unconfiguredDesc: string;
    orderNumber: string;
    refId: string;
    amount: string;
    goDashboard: string;
    retryCheckout: string;
  };
  dashboard: {
    title: string;
    nav: {
      overview: string;
      orders: string;
      products: string;
      courses: string;
      profile: string;
      support: string;
    };
    welcome: string;
    accountStatus: string;
    verified: string;
    unverified: string;
    recentOrders: string;
    noOrders: string;
    noProducts: string;
    noCoursesTitle: string;
    noCoursesDesc: string;
    saveProfile: string;
    changePasswordTitle: string;
    currentPassword: string;
    newPassword: string;
    updatePassword: string;
    supportTitle: string;
    supportSubject: string;
    supportMessage: string;
    sendSupport: string;
    noSupportRequests: string;
  };
  admin: {
    title: string;
    bootstrapTitle: string;
    bootstrapSubtitle: string;
    bootstrapCta: string;
    nav: {
      overview: string;
      products: string;
      orders: string;
      users: string;
      courses: string;
      discounts: string;
      reports: string;
      settings: string;
      logs: string;
    };
    stats: {
      totalUsers: string;
      totalOrders: string;
      totalRevenue: string;
      paidOrders: string;
      pendingOrders: string;
    };
    saveChanges: string;
    createNew: string;
    delete: string;
    edit: string;
  };
  status: {
    payment: Record<string, string>;
    fulfillment: Record<string, string>;
    support: Record<string, string>;
    user: Record<string, string>;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    close: string;
    search: string;
    all: string;
    toman: string;
    savedSuccess: string;
    errorGeneric: string;
  };
}

export const dictionaries: Record<Language, TranslationDictionary> = {
  fa: {
    nav: {
      home: 'خانه',
      services: 'خدمات',
      pricing: 'پکیج و قیمت',
      howItWorks: 'نحوه کار',
      courses: 'دوره‌ها',
      about: 'درباره ما',
      contact: 'تماس',
      login: 'ورود',
      dashboard: 'پنل کاربری',
      admin: 'مدیریت',
      cart: 'سبد خرید',
      getStarted: 'شروع کسب‌وکار من',
      logout: 'خروج',
    },
    theme: {
      light: 'حالت روشن',
      dark: 'حالت تیره',
      toggleLabel: 'تغییر پوسته ظاهری',
    },
    language: {
      switchLabel: 'تغییر زبان',
      fa: 'فارسی',
      en: 'English',
    },
    hero: {
      kicker: 'زیرساخت تخصصی راه‌اندازی فروشگاه اینترنتی و آموزش تجارت دیجیتال',
      trustNote: 'ساختار شفاف · پنل مدیریت واقعی · آماده اتصال به درگاه پرداخت ایران',
    },
    benefits: {
      sectionTitle: 'چرا راه‌اندازی با پلتفرم طلایابان؟',
      sectionSubtitle:
        'تمرکز ما ساده‌سازی مسیر فنی و اجرایی است تا بدون درگیری با پیچیدگی‌های پراکنده، فروشگاه آنلاین استاندارد خود را راه‌اندازی کنید.',
      items: [
        {
          title: 'شروع سریع‌تر کسب‌وکار',
          description: 'به‌جای هفته‌ها آزمون‌وخطای پراکنده، با یک ساختار آماده و گام‌به‌گام وارد فاز اجرایی شوید.',
        },
        {
          title: 'کاهش پیچیدگی‌های فنی',
          description: 'تنظیمات فنی فروشگاه، سبد خرید، تسویه‌حساب و مدیریت سفارش‌ها از قبل به‌صورت یکپارچه طراحی شده است.',
        },
        {
          title: 'راه‌اندازی فروشگاه آنلاین',
          description: 'محصولات خود را با صفحه‌بندی مدرن، موبایل‌پسند و آماده برای خرید مشتریان عرضه کنید.',
        },
        {
          title: 'مدیریت ساده محصولات و سفارش‌ها',
          description: 'افزودن محصول، تغییر قیمت به تومان، بررسی سفارش‌ها و پیگیری وضعیت پرداخت در یک پنل شفاف.',
        },
        {
          title: 'آموزش و راهنمایی کاربردی',
          description: 'مستندات و راهنمای استفاده به‌گونه‌ای تهیه شده‌اند که بدون دانش برنامه‌نویسی کار را پیش ببرید.',
        },
        {
          title: 'امکان توسعه در آینده',
          description: 'معماری سامانه برای افزودن دوره‌های آموزشی، محصولات دیجیتال و ابزارهای جدید بدون بازنویسی آماده است.',
        },
      ],
    },
    audiences: {
      sectionTitle: 'طراحی‌شده برای دو گروه کلیدی',
      sectionSubtitle: 'چه در نقطه شروع باشید و چه صاحب یک فروشگاه فیزیکی، ساختار طلایابان متناسب با نیاز واقعی شماست.',
      beginner: {
        eyebrow: 'مسیر اول · کارآفرینان تازه‌کار',
        title: 'افرادی که می‌خواهند کسب‌وکار آنلاین را از صفر شروع کنند',
        description:
          'اگر ایده یا محصولی برای فروش دارید اما نمی‌دانید از کجا و با چه زیرساختی شروع کنید، این پکیج مسیر فنی را برای شما هموار می‌کند.',
        points: [
          'بدون نیاز به دانش کدنویسی یا استخدام تیم فنی مجزا',
          'ساختار استاندارد از معرفی محصول تا ثبت سفارش و پرداخت',
          'راهنمای شفاف گام‌به‌گام برای راه‌اندازی و مدیریت روزانه',
        ],
        cta: 'شروع مسیر راه‌اندازی',
      },
      traditional: {
        eyebrow: 'مسیر دوم · کسب‌وکارهای سنتی',
        title: 'صاحبان کسب‌وکارهایی که قصد ورود به فروش اینترنتی دارند',
        description:
          'اگر فروش حضوری یا شبکه‌ای دارید و می‌خواهید کاتالوگ، سفارش‌گیری و دریافت وجه را به یک فروشگاه آنلاین مستقل منتقل کنید.',
        points: [
          'نمایش حرفه‌ای محصولات و قیمت‌گذاری مستقیم به تومان',
          'مدیریت متمرکز سفارش‌ها، اطلاعات مشتری و کدهای تخفیف',
          'آمادگی برای فروش خدمات دیجیتال و دوره‌های تخصصی در آینده',
        ],
        cta: 'بررسی پکیج انتقال آنلاین',
      },
    },
    packageSection: {
      sectionTitle: 'پکیج اصلی راه‌اندازی',
      sectionSubtitle: 'محصول محوری طلایابان با قیمت‌گذاری ثابت و قابل تنظیم توسط مدیر سیستم',
      featuresLabel: 'امکانات کلیدی پکیج',
      deliverablesLabel: 'موارد تحویلی',
      audienceLabel: 'مخاطب هدف',
      priceLabel: 'سرمایه‌گذاری پکیج',
      priceUnconfiguredTitle: 'قیمت در انتظار تنظیم توسط مدیر سیستم',
      priceUnconfiguredHint:
        'برای حفظ شفافیت تجاری، مبلغ نهایی از طریق پنل مدیریت تنظیم می‌شود و تا پیش از ثبت قیمت رسمی امکان ثبت سفارش وجود ندارد.',
      addToCart: 'افزودن به سبد خرید',
      addedToCart: 'به سبد خرید اضافه شد',
      viewCart: 'مشاهده سبد خرید',
      checkoutDisabledHint: 'خرید پس از ثبت قیمت رسمی توسط مدیر فعال می‌شود.',
      adminConfigureLink: 'تنظیم قیمت در پنل مدیریت',
    },
    workflow: {
      sectionTitle: 'فرآیند گام‌به‌گام تا راه‌اندازی',
      sectionSubtitle: 'شش مرحله شفاف از انتخاب پکیج تا شروع بهره‌برداری از کسب‌وکار آنلاین شما',
      stepPrefix: 'گام',
    },
    coursesSection: {
      sectionTitle: 'زیرساخت آموزش آنلاین و دوره‌ها',
      sectionSubtitle:
        'پلتفرم طلایابان از ابتدا برای ارائه دوره‌های تخصصی راه‌اندازی و مدیریت کسب‌وکار دیجیتال طراحی شده است.',
      comingSoonBadge: 'در حال آماده‌سازی',
      emptyTitle: 'کاتالوگ دوره‌های آموزشی به‌زودی منتشر می‌شود',
      emptyDescription:
        'در نسخه اولیه، تمرکز بر پکیج راه‌اندازی سریع است. هیچ دوره غیرواقعی نمایش داده نمی‌شود؛ با انتشار دوره‌های رسمی از سوی مدیر، امکان ثبت‌نام و یادگیری در این بخش فعال خواهد شد.',
      capabilities: [
        'دسته‌بندی موضوعی دوره‌ها و سرفصل‌های ویدئویی',
        'ثبت‌نام یکپارچه پس از تایید پرداخت سفارش',
        'پخش درس‌ها، فایل‌های پیوست و ثبت پیشرفت یادگیری در داشبورد',
      ],
      enrollBtn: 'افزودن دوره به سبد',
      enrolledBadge: 'ثبت‌نام‌شده',
      lessonsCount: 'درس',
      freePreview: 'پیش‌نمایش رایگان',
    },
    faqSection: {
      sectionTitle: 'پرسش‌های متداول',
      sectionSubtitle: 'پاسخ شفاف به سوالات رایج درباره پکیج، پرداخت و نحوه پشتیبانی',
      empty: 'در حال حاضر پرسشی ثبت نشده است.',
    },
    aboutSection: {
      sectionTitle: 'درباره طلایابان',
      description:
        'طلایابان با هدف فراهم‌کردن یک نقطه شروع مطمئن، فنی و قابل اتکا برای ساخت کسب‌وکار اینترنتی ایجاد شده است. ما به جای وعده‌های غیرواقعی، بر زیرساخت شفاف، مهندسی استاندارد و آموزش کاربردی تمرکز داریم.',
      principles: [
        {
          title: 'شفافیت کامل در اطلاعات',
          text: 'بدون آمار ساختگی، نظرات جعلی یا وعده‌های درآمدی غیرمستند.',
        },
        {
          title: 'امنیت سمت سرور',
          text: 'تمام محاسبات قیمت، کدهای تخفیف و تایید پرداخت در سرور و پایگاه‌داده بررسی می‌شوند.',
        },
        {
          title: 'آماده رشد مرحله‌ای',
          text: 'امروز با پکیج راه‌اندازی شروع کنید و در آینده دوره‌ها و خدمات جدید را اضافه نمایید.',
        },
      ],
    },
    contactSection: {
      sectionTitle: 'ارتباط با ما',
      sectionSubtitle: 'اطلاعات تماس زیر از پنل مدیریت قابل تنظیم و به‌روزرسانی است.',
      emailLabel: 'ایمیل ارتباطی',
      phoneLabel: 'تلفن پشتیبانی',
      addressLabel: 'نشانی دفتر',
      supportCta: 'ارسال درخواست در پنل پشتیبانی',
    },
    finalCta: {
      title: 'آماده‌اید زیرساخت فروشگاه اینترنتی خود را اصولی بسازید؟',
      subtitle: 'حساب کاربری خود را بسازید، پکیج راه‌اندازی را بررسی کنید و مسیر دیجیتال کسب‌وکارتان را آغاز نمایید.',
      primary: 'شروع کسب‌وکار من',
      secondary: 'ایجاد حساب کاربری',
    },
    footer: {
      navigationTitle: 'دسترسی سریع',
      legalTitle: 'قوانین و حریم خصوصی',
      contactTitle: 'اطلاعات تماس',
      privacy: 'حریم خصوصی',
      terms: 'شرایط و ضوابط استفاده',
      copyright: '© ۱۴۰۵ طلایابان (Talayaban). تمامی حقوق محفوظ است.',
    },
    auth: {
      loginTitle: 'ورود به حساب طلایابان',
      loginSubtitle: 'برای مشاهده سفارش‌ها، سبد خرید و پنل کاربری وارد شوید.',
      registerTitle: 'ایجاد حساب کاربری جدید',
      registerSubtitle: 'با ایمیل معتبر ثبت‌نام کنید تا دسترسی کامل به سفارش‌ها و خدمات داشته باشید.',
      resetTitle: 'بازیابی رمز عبور',
      resetSubtitle: 'ایمیل حساب خود را وارد کنید تا لینک تغییر رمز عبور صادر شود.',
      email: 'ایمیل',
      password: 'رمز عبور',
      fullName: 'نام و نام خانوادگی',
      mobile: 'شماره موبایل (اختیاری)',
      mobilePlaceholder: '09123456789',
      submitLogin: 'ورود به حساب',
      submitRegister: 'ثبت‌نام و ادامه',
      submitResetRequest: 'درخواست بازیابی رمز',
      submitResetConfirm: 'ثبت رمز عبور جدید',
      forgotPassword: 'رمز عبور را فراموش کرده‌اید؟',
      noAccount: 'هنوز حساب کاربری ندارید؟ ثبت‌نام کنید',
      hasAccount: 'حساب کاربری دارید؟ وارد شوید',
      verifyBannerTitle: 'ایمیل شما هنوز تایید نشده است.',
      verifyBannerAction: 'تایید ایمیل',
      verifySuccess: 'ایمیل شما با موفقیت تایید شد.',
      resetSuccess: 'رمز عبور شما با موفقیت تغییر یافت.',
      errors: {
        INVALID_CREDENTIALS: 'ایمیل یا رمز عبور نادرست است.',
        EMAIL_EXISTS: 'این ایمیل قبلاً ثبت شده است.',
        ACCOUNT_SUSPENDED: 'حساب کاربری شما مسدود شده است.',
        INVALID_INPUT: 'لطفاً فیلدها را با فرمت صحیح تکمیل کنید.',
        INVALID_MOBILE: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.',
        TOKEN_INVALID: 'توکن معتبر نیست یا منقضی شده است.',
        CSRF_CHECK_FAILED: 'درخواست امنیتی نامعتبر است. صفحه را تازه‌سازی کنید.',
      },
    },
    cart: {
      title: 'سبد خرید',
      emptyTitle: 'سبد خرید شما خالی است',
      emptyDescription: 'برای شروع، پکیج راه‌اندازی سریع کسب‌وکار اینترنتی را بررسی و اضافه کنید.',
      browsePackage: 'مشاهده پکیج اصلی',
      remove: 'حذف',
      quantity: 'تعداد',
      subtotal: 'جمع کل موقت',
      proceedCheckout: 'ادامه و تسویه‌حساب',
      unconfiguredItemWarning: 'قیمت این محصول هنوز توسط مدیر تنظیم نشده است و امکان تسویه ندارد.',
    },
    checkout: {
      title: 'تسویه‌حساب و ثبت سفارش',
      subtitle: 'مبلغ نهایی و کد تخفیف به‌صورت قطعی در سرور محاسبه و تایید می‌شوند.',
      customerInfoTitle: 'مشخصات سفارش‌دهنده و صورت‌حساب',
      fullName: 'نام و نام خانوادگی',
      email: 'ایمیل',
      mobile: 'شماره موبایل (الزامی)',
      billingCompany: 'نام کسب‌وکار / شرکت (اختیاری)',
      billingAddress: 'آدرس یا شهر (اختیاری)',
      orderNotes: 'توضیحات سفارش (اختیاری)',
      discountLabel: 'کد تخفیف',
      discountPlaceholder: 'کد تخفیف را وارد کنید',
      applyDiscount: 'اعمال کد',
      discountApplied: 'کد تخفیف اعمال شد',
      termsLabel: 'شرایط و ضوابط استفاده و سیاست حریم خصوصی طلایابان را مطالعه کرده و می‌پذیرم.',
      orderSummaryTitle: 'خلاصه سفارش',
      subtotal: 'جمع مبلغ محصولات',
      discount: 'تخفیف',
      finalTotal: 'مبلغ قابل پرداخت',
      paymentMethodTitle: 'روش پرداخت',
      zarinpalTitle: 'درگاه پرداخت بانکی زرین‌پال (تومان)',
      zarinpalDesc: 'پرداخت امن از طریق شبکه شتاب با تایید سمت سرور و ثبت شناسه تراکنش.',
      gatewayUnconfiguredNotice:
        'تنظیمات تجاری زرین‌پال (ZARINPAL_MERCHANT_ID) در سرور پیکربندی نشده است. سفارش با وضعیت «در انتظار پرداخت» ثبت می‌شود و پرداخت واقعی تا زمان افزودن کلیدهای معتبر انجام نخواهد شد.',
      gatewaySandboxNotice: 'درگاه پرداخت در حالت تست آزمایشگاهی (Sandbox) فعال است.',
      submitOrder: 'ثبت سفارش و انتقال به پرداخت',
      processingOrder: 'در حال پردازش سفارش...',
      loginRequired: 'برای ثبت سفارش و پیگیری آن ابتدا وارد حساب کاربری خود شوید.',
      retryPayment: 'تلاش مجدد برای پرداخت',
    },
    paymentResult: {
      verifyingTitle: 'در حال تایید تراکنش با سرور...',
      paidTitle: 'پرداخت با موفقیت تایید شد',
      paidDesc: 'تراکنش شما به‌صورت رسمی در سرور تایید و سفارش شما ثبت نهایی شد.',
      failedTitle: 'پرداخت ناموفق بود',
      failedDesc: 'تراکنش تایید نشد یا مبلغ با سفارش مطابقت نداشت.',
      cancelledTitle: 'پرداخت توسط کاربر لغو شد',
      cancelledDesc: 'هیچ وجهی کسر نشده یا در صورت کسر ظرف ۷۲ ساعت بازگشت داده می‌شود.',
      pendingTitle: 'سفارش در انتظار تکمیل پرداخت',
      pendingDesc: 'سفارش شما ثبت شده است و پس از تکمیل پرداخت تایید خواهد شد.',
      unconfiguredTitle: 'درگاه پرداخت تجاری پیکربندی نشده است',
      unconfiguredDesc:
        'سفارش شما در پایگاه‌داده ذخیره شد، اما به دلیل نبود شناسه پذیرنده زرین‌پال در تنظیمات سرور، پرداخت شبیه‌سازی نشده است.',
      orderNumber: 'شماره سفارش',
      refId: 'کد رهگیری تراکنش',
      amount: 'مبلغ',
      goDashboard: 'ورود به پنل کاربری',
      retryCheckout: 'بازگشت به تسویه‌حساب',
    },
    dashboard: {
      title: 'داشبورد کاربری',
      nav: {
        overview: 'نمای کلی',
        orders: 'سفارش‌های من',
        products: 'محصولات من',
        courses: 'دوره‌های من',
        profile: 'پروفایل و امنیت',
        support: 'پشتیبانی',
      },
      welcome: 'خوش آمدید',
      accountStatus: 'وضعیت حساب',
      verified: 'ایمیل تاییدشده',
      unverified: 'نیازمند تایید ایمیل',
      recentOrders: 'سفارش‌های اخیر',
      noOrders: 'هنوز سفارشی ثبت نکرده‌اید.',
      noProducts: 'پس از تکمیل و تایید پرداخت، محصولات خریداری‌شده در این بخش نمایش داده می‌شوند.',
      noCoursesTitle: 'هنوز در دوره‌ای ثبت‌نام نکرده‌اید',
      noCoursesDesc:
        'زیرساخت یادگیری و پیگیری پیشرفت دروس برای شما آماده است. به‌محض انتشار و ثبت‌نام در دوره‌ها، لیست درس‌ها اینجا ظاهر می‌شود.',
      saveProfile: 'ذخیره اطلاعات پروفایل',
      changePasswordTitle: 'تغییر رمز عبور',
      currentPassword: 'رمز عبور فعلی',
      newPassword: 'رمز عبور جدید (حداقل ۸ کاراکتر)',
      updatePassword: 'به‌روزرسانی رمز عبور',
      supportTitle: 'ارسال تیکت پشتیبانی',
      supportSubject: 'موضوع درخواست',
      supportMessage: 'متن پیام',
      sendSupport: 'ارسال درخواست',
      noSupportRequests: 'هنوز درخواست پشتیبانی ثبت نکرده‌اید.',
    },
    admin: {
      title: 'پنل مدیریت طلایابان',
      bootstrapTitle: 'راه‌اندازی نخستین حساب مدیر سیستم',
      bootstrapSubtitle:
        'هنوز هیچ حساب مدیری در پایگاه‌داده ثبت نشده است. برای امنیت سامانه، رمز عبور و ایمیل نخستین مدیر را همین‌جا تنظیم کنید؛ پس از ثبت، این فرم به‌طور خودکار قفل می‌شود.',
      bootstrapCta: 'ایجاد حساب مدیر و ورود',
      nav: {
        overview: 'نمای کلی',
        products: 'مدیریت محصولات',
        orders: 'مدیریت سفارش‌ها',
        users: 'کاربران',
        courses: 'مدیریت دوره‌ها',
        discounts: 'کدهای تخفیف',
        reports: 'گزارش‌ها و آمار',
        settings: 'تنظیمات وب‌سایت',
        logs: 'گزارش رویدادها',
      },
      stats: {
        totalUsers: 'کل کاربران',
        totalOrders: 'کل سفارش‌ها',
        totalRevenue: 'درآمد تاییدشده',
        paidOrders: 'سفارش‌های پرداخت‌شده',
        pendingOrders: 'در انتظار پرداخت',
      },
      saveChanges: 'ذخیره تغییرات',
      createNew: 'افزودن مورد جدید',
      delete: 'حذف',
      edit: 'ویرایش',
    },
    status: {
      payment: {
        pending: 'در انتظار پرداخت',
        processing: 'در حال پردازش',
        paid: 'پرداخت‌شده',
        failed: 'ناموفق',
        cancelled: 'لغوشده',
        refunded: 'مستردشده',
      },
      fulfillment: {
        pending: 'در صف بررسی',
        in_progress: 'در حال انجام',
        delivered: 'تحویل‌شده',
        cancelled: 'لغوشده',
      },
      support: {
        open: 'باز',
        in_review: 'در حال بررسی',
        answered: 'پاسخ داده‌شده',
        closed: 'بسته',
      },
      user: {
        active: 'فعال',
        suspended: 'مسدود',
      },
    },
    common: {
      loading: 'در حال بارگذاری...',
      save: 'ذخیره',
      cancel: 'انصراف',
      close: 'بستن',
      search: 'جستجو...',
      all: 'همه',
      toman: 'تومان',
      savedSuccess: 'تغییرات با موفقیت ذخیره شد.',
      errorGeneric: 'خطایی در ارتباط با سرور رخ داد.',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      pricing: 'Pricing',
      howItWorks: 'How It Works',
      courses: 'Courses',
      about: 'About',
      contact: 'Contact',
      login: 'Sign In',
      dashboard: 'Dashboard',
      admin: 'Admin',
      cart: 'Cart',
      getStarted: 'Start My Business',
      logout: 'Sign Out',
    },
    theme: {
      light: 'Light Mode',
      dark: 'Dark Mode',
      toggleLabel: 'Toggle color theme',
    },
    language: {
      switchLabel: 'Switch language',
      fa: 'فارسی',
      en: 'English',
    },
    hero: {
      kicker: 'Online Business Launch Architecture & Digital Commerce Education',
      trustNote: 'Transparent Scope · Real Store Operations · Iranian Payment Gateway Architecture',
    },
    benefits: {
      sectionTitle: 'Why Launch With Talayaban?',
      sectionSubtitle:
        'We remove scattered technical overhead so you can launch a clean, reliable online store and manage day-to-day sales with confidence.',
      items: [
        {
          title: 'Faster Business Launch',
          description: 'Move from planning to a structured storefront workflow without weeks of fragmented setup.',
        },
        {
          title: 'Reduced Technical Complexity',
          description: 'Catalog structure, shopping cart, checkout validation, and order tracking are integrated out of the box.',
        },
        {
          title: 'Dedicated Online Storefront',
          description: 'Present your products with crisp mobile-first typography, bilingual support, and clear purchase paths.',
        },
        {
          title: 'Simple Product & Order Control',
          description: 'Update Toman pricing, track payment verification states, and manage fulfillment from one clear dashboard.',
        },
        {
          title: 'Practical Guidance & Onboarding',
          description: 'Clear operational documentation designed for non-technical founders and growing retail teams.',
        },
        {
          title: 'Built to Scale With Courses',
          description: 'Modular architecture ready to expand into digital products and structured online courses without rewrites.',
        },
      ],
    },
    audiences: {
      sectionTitle: 'Built for Two Core Founders',
      sectionSubtitle: 'Whether launching your first digital venture or bringing an established shop online, Talayaban fits your workflow.',
      beginner: {
        eyebrow: 'Track 01 · First-Time Founders',
        title: 'Beginners Starting an Online Business',
        description:
          'You have a product or business idea and want a reliable, guided way to get your online storefront running without technical guesswork.',
        points: [
          'No programming background or separate engineering team required',
          'Complete purchase flow from product showcase to verified order tracking',
          'Clear step-by-step operational launch guidance',
        ],
        cta: 'Start Launch Path',
      },
      traditional: {
        eyebrow: 'Track 02 · Established Merchants',
        title: 'Traditional Business Owners Moving Online',
        description:
          'You already operate offline and want to bring your catalog, customer orders, and Toman payments onto a dedicated digital channel.',
        points: [
          'Professional product presentation with Toman pricing control',
          'Centralized order fulfillment, customer records, and discount campaigns',
          'Ready for future digital downloads and training courses',
        ],
        cta: 'Explore Transition Package',
      },
    },
    packageSection: {
      sectionTitle: 'Flagship Launch Package',
      sectionSubtitle: 'Our primary offering with administrator-configurable Toman pricing',
      featuresLabel: 'Core Package Capabilities',
      deliverablesLabel: 'Included Deliverables',
      audienceLabel: 'Target Audience',
      priceLabel: 'Package Price',
      priceUnconfiguredTitle: 'Price pending administrator configuration',
      priceUnconfiguredHint:
        'Commercial pricing is set directly by the administrator in the control panel. Ordering opens once an official Toman price is configured.',
      addToCart: 'Add to Cart',
      addedToCart: 'Added to Cart',
      viewCart: 'Open Cart',
      checkoutDisabledHint: 'Purchasing activates once the administrator configures the official price.',
      adminConfigureLink: 'Configure Price in Admin',
    },
    workflow: {
      sectionTitle: 'How the Launch Process Works',
      sectionSubtitle: 'Six clear steps from selecting your package to launching your digital storefront',
      stepPrefix: 'Step',
    },
    coursesSection: {
      sectionTitle: 'Future Online Learning Architecture',
      sectionSubtitle:
        'Talayaban includes a built-in course catalog, lesson delivery, and progress engine ready for upcoming digital commerce courses.',
      comingSoonBadge: 'Coming Soon',
      emptyTitle: 'Official Course Catalog Coming Soon',
      emptyDescription:
        'Our initial release focuses on the Fast Online Business Launch Package. We do not list placeholder courses as purchasable—once courses are published by an administrator, enrollment opens here.',
      capabilities: [
        'Structured course categories and sequential lesson modules',
        'Automatic enrollment unlocked upon server-verified payment',
        'Video playback, downloadable resources, and lesson completion tracking',
      ],
      enrollBtn: 'Add Course to Cart',
      enrolledBadge: 'Enrolled',
      lessonsCount: 'lessons',
      freePreview: 'Free Preview',
    },
    faqSection: {
      sectionTitle: 'Frequently Asked Questions',
      sectionSubtitle: 'Clear answers managed directly from the Talayaban admin console',
      empty: 'No published questions yet.',
    },
    aboutSection: {
      sectionTitle: 'About Talayaban',
      description:
        'Talayaban is built to provide a trustworthy, practical foundation for starting and operating an online business. Instead of exaggerated promises, we focus on clean engineering, transparent scope, and reliable tools.',
      principles: [
        {
          title: 'Honest Commercial Scope',
          text: 'Zero fabricated statistics, invented testimonials, or unrealistic income claims.',
        },
        {
          title: 'Server-Verified Integrity',
          text: 'All pricing, discount validation, order creation, and payment checks run on the server.',
        },
        {
          title: 'Modular Expansion',
          text: 'Start with the core launch package and expand seamlessly into paid digital courses.',
        },
      ],
    },
    contactSection: {
      sectionTitle: 'Contact & Inquiries',
      sectionSubtitle: 'Contact placeholders below are editable from the Administrator Website Settings panel.',
      emailLabel: 'Contact Email',
      phoneLabel: 'Support Line',
      addressLabel: 'Office Location',
      supportCta: 'Open Support Portal',
    },
    finalCta: {
      title: 'Ready to Build Your Online Business Foundation?',
      subtitle: 'Create your account, review the launch package deliverables, and start your digital storefront journey.',
      primary: 'Start My Business',
      secondary: 'Create Account',
    },
    footer: {
      navigationTitle: 'Navigation',
      legalTitle: 'Legal & Policies',
      contactTitle: 'Contact Placeholders',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      copyright: '© 2026 Talayaban. All rights reserved.',
    },
    auth: {
      loginTitle: 'Sign In to Talayaban',
      loginSubtitle: 'Access your orders, saved cart, purchased services, and account settings.',
      registerTitle: 'Create Your Account',
      registerSubtitle: 'Register with a valid email address to place orders and manage your launch workspace.',
      resetTitle: 'Reset Password',
      resetSubtitle: 'Enter your account email to generate a secure password reset token.',
      email: 'Email Address',
      password: 'Password',
      fullName: 'Full Name',
      mobile: 'Mobile Number (Optional)',
      mobilePlaceholder: '09123456789',
      submitLogin: 'Sign In',
      submitRegister: 'Create Account',
      submitResetRequest: 'Request Reset Link',
      submitResetConfirm: 'Save New Password',
      forgotPassword: 'Forgot password?',
      noAccount: 'Need an account? Create one',
      hasAccount: 'Already registered? Sign in',
      verifyBannerTitle: 'Your email address is not verified yet.',
      verifyBannerAction: 'Verify Email',
      verifySuccess: 'Your email has been verified.',
      resetSuccess: 'Your password has been updated.',
      errors: {
        INVALID_CREDENTIALS: 'Invalid email or password.',
        EMAIL_EXISTS: 'An account with this email already exists.',
        ACCOUNT_SUSPENDED: 'This account has been suspended.',
        INVALID_INPUT: 'Please check the highlighted fields and try again.',
        INVALID_MOBILE: 'Mobile number must be 11 digits starting with 09.',
        TOKEN_INVALID: 'Token is invalid or has expired.',
        CSRF_CHECK_FAILED: 'Security check failed. Please refresh the page and retry.',
      },
    },
    cart: {
      title: 'Shopping Cart',
      emptyTitle: 'Your cart is currently empty',
      emptyDescription: 'Explore the Fast Online Business Launch Package to get started.',
      browsePackage: 'View Launch Package',
      remove: 'Remove',
      quantity: 'Qty',
      subtotal: 'Subtotal',
      proceedCheckout: 'Proceed to Checkout',
      unconfiguredItemWarning: 'This item does not have an official price configured yet.',
    },
    checkout: {
      title: 'Checkout & Order Confirmation',
      subtitle: 'Final Toman totals and discount eligibility are verified strictly on the server.',
      customerInfoTitle: 'Customer & Billing Information',
      fullName: 'Full Name',
      email: 'Email Address',
      mobile: 'Mobile Number (Required)',
      billingCompany: 'Business / Company Name (Optional)',
      billingAddress: 'City / Billing Address (Optional)',
      orderNotes: 'Order Notes (Optional)',
      discountLabel: 'Discount Code',
      discountPlaceholder: 'Enter promo code',
      applyDiscount: 'Apply Code',
      discountApplied: 'Discount applied',
      termsLabel: 'I have read and agree to the Talayaban Terms & Conditions and Privacy Policy.',
      orderSummaryTitle: 'Order Summary',
      subtotal: 'Items Subtotal',
      discount: 'Discount',
      finalTotal: 'Final Amount',
      paymentMethodTitle: 'Payment Method',
      zarinpalTitle: 'Zarinpal Iranian Payment Gateway (Toman)',
      zarinpalDesc: 'Server-initiated payment with cryptographic callback verification and transaction logging.',
      gatewayUnconfiguredNotice:
        'Zarinpal merchant credentials (ZARINPAL_MERCHANT_ID) are not configured on the server. Submitting creates a verified pending order without simulating a fake payment.',
      gatewaySandboxNotice: 'Zarinpal gateway is running in Sandbox mode.',
      submitOrder: 'Create Order & Continue to Payment',
      processingOrder: 'Creating order...',
      loginRequired: 'Please sign in or create an account before placing an order.',
      retryPayment: 'Retry Payment',
    },
    paymentResult: {
      verifyingTitle: 'Verifying payment with server...',
      paidTitle: 'Payment Verified & Confirmed',
      paidDesc: 'Your transaction has been verified by the gateway and recorded on your order.',
      failedTitle: 'Payment Verification Failed',
      failedDesc: 'The transaction was not confirmed or did not match the order total.',
      cancelledTitle: 'Payment Cancelled',
      cancelledDesc: 'The payment session was cancelled prior to completion.',
      pendingTitle: 'Order Pending Payment',
      pendingDesc: 'Your order is saved and awaiting verified gateway settlement.',
      unconfiguredTitle: 'Production Payment Gateway Not Configured',
      unconfiguredDesc:
        'Your order has been safely saved in the database, and no fake payment was simulated because ZARINPAL_MERCHANT_ID is not yet configured.',
      orderNumber: 'Order Number',
      refId: 'Gateway Reference ID',
      amount: 'Total Amount',
      goDashboard: 'Go to Customer Dashboard',
      retryCheckout: 'Return to Checkout',
    },
    dashboard: {
      title: 'Customer Dashboard',
      nav: {
        overview: 'Overview',
        orders: 'My Orders',
        products: 'My Products',
        courses: 'My Courses',
        profile: 'Profile & Security',
        support: 'Support',
      },
      welcome: 'Welcome back',
      accountStatus: 'Account Status',
      verified: 'Email Verified',
      unverified: 'Email Pending Verification',
      recentOrders: 'Recent Orders',
      noOrders: 'You have not placed any orders yet.',
      noProducts: 'Purchased packages and digital products appear here once payment is verified.',
      noCoursesTitle: 'No Enrolled Courses Yet',
      noCoursesDesc:
        'Your learning workspace is ready. Once courses are published and purchased, your lessons and progress tracker will appear here.',
      saveProfile: 'Save Profile',
      changePasswordTitle: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password (min 8 chars)',
      updatePassword: 'Update Password',
      supportTitle: 'Submit Support Request',
      supportSubject: 'Subject',
      supportMessage: 'Message',
      sendSupport: 'Submit Request',
      noSupportRequests: 'No support requests submitted yet.',
    },
    admin: {
      title: 'Talayaban Admin Console',
      bootstrapTitle: 'Initialize First Administrator Account',
      bootstrapSubtitle:
        'No administrator exists in the database yet. Set up the primary administrator account below—once created, this bootstrap route locks permanently.',
      bootstrapCta: 'Claim Administrator Account',
      nav: {
        overview: 'Overview',
        products: 'Products',
        orders: 'Orders',
        users: 'Users',
        courses: 'Courses',
        discounts: 'Discounts',
        reports: 'Reports',
        settings: 'Site Settings',
        logs: 'Audit Logs',
      },
      stats: {
        totalUsers: 'Total Users',
        totalOrders: 'Total Orders',
        totalRevenue: 'Verified Revenue',
        paidOrders: 'Paid Orders',
        pendingOrders: 'Pending Orders',
      },
      saveChanges: 'Save Changes',
      createNew: 'Create New',
      delete: 'Delete',
      edit: 'Edit',
    },
    status: {
      payment: {
        pending: 'Pending',
        processing: 'Processing',
        paid: 'Paid',
        failed: 'Failed',
        cancelled: 'Cancelled',
        refunded: 'Refunded',
      },
      fulfillment: {
        pending: 'Pending',
        in_progress: 'In Progress',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      },
      support: {
        open: 'Open',
        in_review: 'In Review',
        answered: 'Answered',
        closed: 'Closed',
      },
      user: {
        active: 'Active',
        suspended: 'Suspended',
      },
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      search: 'Search...',
      all: 'All',
      toman: 'Toman',
      savedSuccess: 'Saved successfully.',
      errorGeneric: 'An unexpected server error occurred.',
    },
  },
};
