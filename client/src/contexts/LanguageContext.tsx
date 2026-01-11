import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'ru';

interface Translations {
  [key: string]: {
    en: string;
    ru: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.home': { en: 'Home', ru: 'Главная' },
  'nav.listings': { en: 'Listings', ru: 'Объявления' },
  'nav.jobs': { en: 'Jobs', ru: 'Работа' },
  'nav.housing': { en: 'Housing', ru: 'Жилье' },
  'nav.lawyers': { en: 'Lawyers', ru: 'Адвокаты' },
  'nav.insurance': { en: 'Insurance', ru: 'Страхование' },
  'nav.healthcare': { en: 'Healthcare', ru: 'Медицина' },
  'nav.profile': { en: 'Profile', ru: 'Профиль' },
  'nav.addListing': { en: 'Add Listing', ru: 'Добавить' },
  'nav.login': { en: 'Sign In', ru: 'Войти' },
  'nav.logout': { en: 'Sign Out', ru: 'Выйти' },
  'nav.myListings': { en: 'My Listings', ru: 'Мои объявления' },
  'nav.favorites': { en: 'Favorites', ru: 'Избранное' },
  'nav.messages': { en: 'Messages', ru: 'Сообщения' },
  'nav.admin': { en: 'Admin Panel', ru: 'Админ панель' },
  
  // Hero Section
  'hero.title': { en: 'USA Business Directory', ru: 'Бизнес Каталог США' },
  'hero.subtitle': { en: 'Find businesses, services, and opportunities across all 50 states', ru: 'Найдите бизнес, услуги и возможности во всех 50 штатах' },
  'hero.searchPlaceholder': { en: 'What are you looking for?', ru: 'Что вы ищете?' },
  'hero.allCategories': { en: 'All Categories', ru: 'Все категории' },
  'hero.selectState': { en: 'Select State', ru: 'Выберите штат' },
  'hero.allCities': { en: 'All Cities', ru: 'Все города' },
  'hero.search': { en: 'Search', ru: 'Искать' },
  
  // Categories
  'categories.title': { en: 'Popular Categories', ru: 'Популярные категории' },
  'categories.viewAll': { en: 'View All', ru: 'Смотреть все' },
  
  // Listings
  'listings.featured': { en: 'Featured Listings', ru: 'ТОП объявления' },
  'listings.recent': { en: 'Recent Listings', ru: 'Новые объявления' },
  'listings.viewAll': { en: 'View All Listings', ru: 'Все объявления' },
  'listings.noResults': { en: 'No listings found', ru: 'Объявления не найдены' },
  'listings.negotiable': { en: 'Negotiable', ru: 'Договорная' },
  'listings.free': { en: 'Free', ru: 'Бесплатно' },
  'listings.contact': { en: 'Contact for price', ru: 'Цена по запросу' },
  'listings.save': { en: 'Save', ru: 'Сохранить' },
  'listings.saved': { en: 'Saved', ru: 'Сохранено' },
  'listings.share': { en: 'Share', ru: 'Поделиться' },
  'listings.promote': { en: 'Promote', ru: 'Продвинуть' },
  'listings.views': { en: 'views', ru: 'просмотров' },
  'listings.premium': { en: 'Premium', ru: 'Премиум' },
  'listings.priority': { en: 'Priority', ru: 'Приоритет' },
  'listings.standard': { en: 'Standard', ru: 'Обычное' },
  
  // Listing Detail
  'listing.description': { en: 'Description', ru: 'Описание' },
  'listing.contact': { en: 'Contact Information', ru: 'Контактная информация' },
  'listing.location': { en: 'Location', ru: 'Местоположение' },
  'listing.sendMessage': { en: 'Send Message', ru: 'Отправить сообщение' },
  'listing.callNow': { en: 'Call Now', ru: 'Позвонить' },
  'listing.visitWebsite': { en: 'Visit Website', ru: 'Посетить сайт' },
  'listing.reviews': { en: 'Reviews', ru: 'Отзывы' },
  'listing.writeReview': { en: 'Write a Review', ru: 'Написать отзыв' },
  'listing.similarListings': { en: 'Similar Listings', ru: 'Похожие объявления' },
  
  // Contact Form
  'contact.title': { en: 'Contact the Owner', ru: 'Связаться с владельцем' },
  'contact.name': { en: 'Your Name', ru: 'Ваше имя' },
  'contact.email': { en: 'Your Email', ru: 'Ваш Email' },
  'contact.phone': { en: 'Your Phone', ru: 'Ваш телефон' },
  'contact.message': { en: 'Your Message', ru: 'Ваше сообщение' },
  'contact.send': { en: 'Send Message', ru: 'Отправить' },
  'contact.success': { en: 'Message sent successfully!', ru: 'Сообщение отправлено!' },
  
  // Create/Edit Listing
  'create.title': { en: 'Create New Listing', ru: 'Создать объявление' },
  'create.edit': { en: 'Edit Listing', ru: 'Редактировать объявление' },
  'create.basicInfo': { en: 'Basic Information', ru: 'Основная информация' },
  'create.listingTitle': { en: 'Title', ru: 'Заголовок' },
  'create.category': { en: 'Category', ru: 'Категория' },
  'create.description': { en: 'Description', ru: 'Описание' },
  'create.pricing': { en: 'Pricing', ru: 'Цена' },
  'create.price': { en: 'Price', ru: 'Цена' },
  'create.priceType': { en: 'Price Type', ru: 'Тип цены' },
  'create.location': { en: 'Location', ru: 'Местоположение' },
  'create.state': { en: 'State', ru: 'Штат' },
  'create.city': { en: 'City', ru: 'Город' },
  'create.address': { en: 'Address', ru: 'Адрес' },
  'create.zipCode': { en: 'ZIP Code', ru: 'Почтовый индекс' },
  'create.contactInfo': { en: 'Contact Information', ru: 'Контактная информация' },
  'create.phone': { en: 'Phone', ru: 'Телефон' },
  'create.email': { en: 'Email', ru: 'Email' },
  'create.website': { en: 'Website', ru: 'Веб-сайт' },
  'create.images': { en: 'Images', ru: 'Изображения' },
  'create.uploadImages': { en: 'Upload Images', ru: 'Загрузить изображения' },
  'create.saveDraft': { en: 'Save as Draft', ru: 'Сохранить черновик' },
  'create.publish': { en: 'Publish Listing', ru: 'Опубликовать' },
  'create.update': { en: 'Update Listing', ru: 'Обновить' },
  
  // User Dashboard
  'dashboard.title': { en: 'My Dashboard', ru: 'Мой кабинет' },
  'dashboard.myListings': { en: 'My Listings', ru: 'Мои объявления' },
  'dashboard.favorites': { en: 'Saved Listings', ru: 'Сохраненные' },
  'dashboard.messages': { en: 'Messages', ru: 'Сообщения' },
  'dashboard.settings': { en: 'Settings', ru: 'Настройки' },
  'dashboard.noListings': { en: 'You have no listings yet', ru: 'У вас пока нет объявлений' },
  'dashboard.createFirst': { en: 'Create your first listing', ru: 'Создайте первое объявление' },
  
  // Admin
  'admin.title': { en: 'Admin Dashboard', ru: 'Панель администратора' },
  'admin.overview': { en: 'Overview', ru: 'Обзор' },
  'admin.listings': { en: 'Manage Listings', ru: 'Управление объявлениями' },
  'admin.categories': { en: 'Categories', ru: 'Категории' },
  'admin.users': { en: 'Users', ru: 'Пользователи' },
  'admin.pending': { en: 'Pending Approval', ru: 'На модерации' },
  'admin.approve': { en: 'Approve', ru: 'Одобрить' },
  'admin.reject': { en: 'Reject', ru: 'Отклонить' },
  
  // Footer
  'footer.about': { en: 'About Us', ru: 'О нас' },
  'footer.terms': { en: 'Terms of Service', ru: 'Условия использования' },
  'footer.privacy': { en: 'Privacy Policy', ru: 'Политика конфиденциальности' },
  'footer.contact': { en: 'Contact Us', ru: 'Связаться с нами' },
  'footer.copyright': { en: '© 2026 USA Business Directory. All rights reserved.', ru: '© 2026 Бизнес Каталог США. Все права защищены.' },
  
  // Common
  'common.loading': { en: 'Loading...', ru: 'Загрузка...' },
  'common.error': { en: 'An error occurred', ru: 'Произошла ошибка' },
  'common.retry': { en: 'Try Again', ru: 'Попробовать снова' },
  'common.cancel': { en: 'Cancel', ru: 'Отмена' },
  'common.save': { en: 'Save', ru: 'Сохранить' },
  'common.delete': { en: 'Delete', ru: 'Удалить' },
  'common.edit': { en: 'Edit', ru: 'Редактировать' },
  'common.view': { en: 'View', ru: 'Просмотр' },
  'common.back': { en: 'Back', ru: 'Назад' },
  'common.next': { en: 'Next', ru: 'Далее' },
  'common.previous': { en: 'Previous', ru: 'Назад' },
  'common.all': { en: 'All', ru: 'Все' },
  'common.filter': { en: 'Filter', ru: 'Фильтр' },
  'common.sort': { en: 'Sort', ru: 'Сортировка' },
  'common.newest': { en: 'Newest First', ru: 'Сначала новые' },
  'common.oldest': { en: 'Oldest First', ru: 'Сначала старые' },
  'common.priceAsc': { en: 'Price: Low to High', ru: 'Цена: по возрастанию' },
  'common.priceDesc': { en: 'Price: High to Low', ru: 'Цена: по убыванию' },
  
  // Benefits
  'benefits.title': { en: 'Why Choose Us', ru: 'Почему мы' },
  'benefits.free': { en: 'Free Listings', ru: 'Бесплатные объявления' },
  'benefits.freeDesc': { en: 'Post your business listing for free', ru: 'Размещайте объявления бесплатно' },
  'benefits.promote': { en: 'Promotion Options', ru: 'Возможности продвижения' },
  'benefits.promoteDesc': { en: 'Boost your listing visibility', ru: 'Повысьте видимость объявления' },
  'benefits.audience': { en: 'Target Audience', ru: 'Целевая аудитория' },
  'benefits.audienceDesc': { en: 'Reach your ideal customers', ru: 'Найдите своих клиентов' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('language');
      if (saved === 'en' || saved === 'ru') return saved;
    }
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
