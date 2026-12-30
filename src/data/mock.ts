import type { Card, Tx, Deposit, Service, CashCat, RatePair } from './types';

const h = (n: number) => new Date(Date.now() - n * 3_600_000).toISOString();

export const USER = {
  name: 'Дмитро',
  fullName: 'Дмитро Новак',
  profileName: 'Дмитро Новак',
  initials: 'ДН',
  phone: '+380 67 555 01 23',
  email: 'demo.mono@example.com',
};

export const CARDS: Card[] = [
  {
    id: 'black',
    kind: 'black',
    name: 'Чорна картка',
    number: '5375 •• 4127',
    balance: 128_543.21,
    currency: 'UAH',
    exp: '12/29',
    full: '5375 4127 8812 4127',
    cvv: '314',
    network: 'visa',
  },
  {
    id: 'white',
    kind: 'white',
    name: 'Біла картка',
    number: '4874 •• 0962',
    balance: 19.87,
    currency: 'UAH',
    exp: '03/28',
    full: '4874 6200 7741 0962',
    cvv: '207',
    network: 'visa',
  },
  {
    id: 'eur',
    kind: 'navy',
    name: 'Єврова картка',
    number: '4441 •• 6674',
    balance: 0,
    currency: 'EUR',
    exp: '08/27',
    full: '4441 7702 3319 6674',
    cvv: '942',
    network: 'visa',
  },
  {
    id: 'usd',
    kind: 'usd',
    name: 'Доларова картка',
    number: '4874 •• 4872',
    balance: 0,
    currency: 'USD',
    exp: '02/28',
    full: '4874 9153 2260 4872',
    cvv: '507',
    network: 'visa',
  },
];

export const JAR_GOAL = 25_000;

type TxT = [number, string, string, string, number, string, number?];
const TEMPLATES: TxT[] = [
  [2, '☕', 'Aroma Kava', 'Кафе', -86, 'black', 2.58],
  [1.2, '🤖', 'OpenAI', 'Підписки', -321.03, 'white'],
  [1.3, '🤖', 'OpenAI', 'Підписки', -321.03, 'white'],
  [1.4, '🤖', 'OpenAI', 'Підписки', -321.31, 'white'],
  [5, '🛒', 'Сільпо', 'Продукти', -1247.3, 'black', 12.47],
  [7, '🍦', 'Львівські пляцки', 'Кафе', -120, 'white'],
  [9, '🚕', 'Bolt', 'Таксі', -214.5, 'black', 6.43],
  [26, '💰', 'Зарплата, ТОВ «Ромашка»', 'Надходження', 42500, 'black'],
  [27, '🛍', 'Rozetka', 'Техніка', -4599, 'black', 45.99],
  [28, '📱', 'Київстар', "Зв'язок", -300, 'white'],
  [30, '⛽', 'WOG', 'АЗС', -1350, 'black', 40.5],
  [49, '🍔', 'МакДональдс', 'Кафе', -312, 'black', 9.36],
  [50, '📦', 'Нова Пошта', 'Доставка', -95, 'black'],
  [55, '🛒', 'АТБ', 'Продукти', -534.8, 'white', 5.35],
  [57, '💊', 'АНЦ Аптека', 'Аптека', -289.7, 'black', 8.69],
  [74, '🎁', 'Кешбэк за жовтень', 'Кешбэк', 386.5, 'black'],
  [76, '💡', 'Київенерго', 'Комунальні', -1845.22, 'black'],
  [78, '▶️', 'YouTube Premium', 'Підписки', -13.99, 'white'],
  [80, '🎬', 'Multiplex', 'Кіно', -420, 'black', 12.6],
  [96, '🏋️', 'Sport Life', 'Спорт', -799, 'white'],
  [98, '🛒', 'Сільпо', 'Продукти', -892.15, 'black', 26.76],
  [100, '💌', 'Переказ від Ірина', 'Переказ', 1500, 'black'],
  [122, '🚕', 'Uber', 'Таксі', -186.4, 'black', 5.59],
  [124, '🛒', 'Amazon', 'Покупки', -45.2, 'black'],
  [146, '⛽', 'OKKO', 'АЗС', -1120, 'black', 33.6],
  [147, '🍕', 'Dodo Pizza', 'Кафе', -285, 'black'],
  [170, '🛒', 'Сільпо', 'Продукти', -1530.6, 'black', 45.92],
  [171, '🌐', 'Інтернет Volia', 'Інтернет', -250, 'white'],
  [194, '🏠', 'Оренда квартири', 'Житло', -12000, 'black'],
  [196, '☕', 'Starbucks', 'Кафе', -6.4, 'white'],
  [218, '🧁', 'Мафін', 'Кафе', -145, 'black', 4.35],
  [220, '⬆️', 'Поповнення картки', 'Поповнення', 3000, 'white'],
  [242, '🛒', 'Ашан', 'Продукти', -2244.1, 'white', 22.44],
  [244, '📦', 'Укрпошта', 'Доставка', -68, 'black'],
  [266, '🚕', 'Bolt', 'Таксі', -156.8, 'black', 4.7],
  [290, '🎮', 'PlayStation Store', 'Ігри', -499, 'black'],
];

export const TXS: Tx[] = TEMPLATES.map((t, i) => ({
  id: `tx${i}`,
  cardId: t[5],
  date: h(t[0]),
  emoji: t[1],
  merchant: t[2],
  category: t[3],
  amount: t[4],
  cashback: t[6],
})).sort((a, b) => +new Date(b.date) - +new Date(a.date));

for (const tx of TXS) {
  if (tx.merchant === 'OpenAI') tx.declined = true;
}

export const DEPOSITS: Deposit[] = [
  {
    id: 'dep1',
    name: 'Депозит «Мій скарб»',
    amount: 45_000,
    rate: 13.5,
    opened: '12.05.2026',
    termMonths: 6,
    monthsPassed: 6,
    earned: 3251.4,
  },
];

export const SERVICES: Service[] = [
  { emoji: '📱', name: "Мобільний зв'язок" },
  { emoji: '🏠', name: 'Комунальні' },
  { emoji: '🌐', name: 'Інтернет і ТВ' },
  { emoji: '🚆', name: 'Транспорт' },
  { emoji: '🚨', name: 'Штрафи ПДР' },
  { emoji: '❤️', name: 'Благодійність' },
  { emoji: '🎮', name: 'Ігри' },
  { emoji: '✈️', name: 'Подорожі' },
  { emoji: '🎓', name: 'Освіта' },
  { emoji: '💪', name: 'Фітнес' },
  { emoji: '🐶', name: 'Зоотовари' },
  { emoji: '🎬', name: 'Кіно і музика' },
];

export const CASH_CATS: CashCat[] = [
  { emoji: '☕', name: 'Кафе і ресторани', selected: true },
  { emoji: '⛽', name: 'АЗС', selected: true },
  { emoji: '🛒', name: 'Продукти', selected: true },
  { emoji: '🚕', name: 'Таксі', selected: false },
  { emoji: '🎬', name: 'Кіно', selected: false },
  { emoji: '💊', name: 'Аптеки', selected: false },
  { emoji: '🏋️', name: 'Фітнес', selected: false },
  { emoji: '👕', name: 'Одяг', selected: false },
  { emoji: '📦', name: 'Доставка', selected: false },
];

export const RATES: Record<'USD' | 'EUR', RatePair> = {
  USD: { buy: 42.3, sell: 42.85, nbu: 42.61 },
  EUR: { buy: 46.1, sell: 46.75, nbu: 46.42 },
};

export const CASHBACK_LIMIT = 500;

/** Популярні магазини та сервіси України для швидких операцій ФОП-панелі */
export const UA_MERCHANTS: { name: string; emoji: string; category: string }[] = [
  { name: 'Rozetka', emoji: '🛒', category: 'Техніка' },
  { name: 'Comfy', emoji: '📺', category: 'Техніка' },
  { name: 'Фокстрот', emoji: '📺', category: 'Техніка' },
  { name: 'Сільпо', emoji: '🛒', category: 'Продукти' },
  { name: 'АТБ', emoji: '🛒', category: 'Продукти' },
  { name: 'Novus', emoji: '🛒', category: 'Продукти' },
  { name: 'Varus', emoji: '🛒', category: 'Продукти' },
  { name: 'Ашан', emoji: '🛒', category: 'Продукти' },
  { name: 'Нова Пошта', emoji: '📦', category: 'Доставка' },
  { name: 'Укрпошта', emoji: '📦', category: 'Доставка' },
  { name: 'JustIn', emoji: '📦', category: 'Доставка' },
  { name: 'WOG', emoji: '⛽', category: 'АЗС' },
  { name: 'OKKO', emoji: '⛽', category: 'АЗС' },
  { name: 'SOCAR', emoji: '⛽', category: 'АЗС' },
  { name: 'Uklon', emoji: '🚕', category: 'Таксі' },
  { name: 'Bolt', emoji: '🚕', category: 'Таксі' },
  { name: 'Glovo', emoji: '🛵', category: 'Доставка' },
  { name: 'Rocket', emoji: '🛵', category: 'Доставка' },
  { name: 'МакДональдз', emoji: '🍔', category: 'Кафе' },
  { name: 'KFC', emoji: '🍔', category: 'Кафе' },
  { name: 'Dodo Pizza', emoji: '🍕', category: 'Кафе' },
  { name: 'Мафія', emoji: '🍕', category: 'Кафе' },
  { name: 'Lviv Croissants', emoji: '🥐', category: 'Кафе' },
  { name: 'Aroma Kava', emoji: '☕', category: 'Кафе' },
  { name: 'Київстар', emoji: '📱', category: "Зв'язок" },
  { name: 'Vodafone', emoji: '📱', category: "Зв'язок" },
  { name: 'lifecell', emoji: '📱', category: "Зв'язок" },
  { name: 'Київенерго', emoji: '💡', category: 'Комунальні' },
  { name: 'Нафтогаз', emoji: '🔥', category: 'Комунальні' },
  { name: 'Eva', emoji: '💄', category: 'Косметика' },
  { name: 'Prostor', emoji: '💄', category: 'Косметика' },
  { name: 'Multiplex', emoji: '🎬', category: 'Кіно' },
  { name: 'Sport Life', emoji: '🏋️', category: 'Спорт' },
  { name: 'Книгарня «Є»', emoji: '📚', category: 'Книги' },
];

/** Логотипи мерчантів (завантажені з Вікіпедії), ключ — точна назва операції */
export const MERCHANT_LOGO: Record<string, string> = {
  Rozetka: 'img/mono/m/rozetka.png',
  Comfy: 'img/mono/m/comfy.png',
  Фокстрот: 'img/mono/m/foxtrot.png',
  Сільпо: 'img/mono/m/silpo.png',
  Novus: 'img/mono/m/novus.png',
  Ашан: 'img/mono/m/ashan.png',
  'Нова Пошта': 'img/mono/m/novaposta.png',
  Укрпошта: 'img/mono/m/ukrposhta.png',
  JustIn: 'img/mono/m/justin.png',
  WOG: 'img/mono/m/wog.png',
  OKKO: 'img/mono/m/okko.png',
  SOCAR: 'img/mono/m/socar.png',
  Uklon: 'img/mono/m/uklon.png',
  Bolt: 'img/mono/m/bolt.png',
  Glovo: 'img/mono/m/glovo.png',
  МакДональдз: 'img/mono/m/mcdonalds.png',
  KFC: 'img/mono/m/kfc.png',
  'Dodo Pizza': 'img/mono/m/dodo.png',
  Київстар: 'img/mono/m/kyivstar.png',
  Vodafone: 'img/mono/m/vodafone.png',
  lifecell: 'img/mono/m/lifecell.png',
  Eva: 'img/mono/m/eva.png',
  Prostor: 'img/mono/m/prostor.png',
  Multiplex: 'img/mono/m/multiplex.png',
  'Книгарня «Є»': 'img/mono/m/ye.png',
};

/** Іконки-гліфи (стиль «переводів»: чорне коло + лавандовий знак) для мерчантів без логотипа */
export const MERCHANT_GLYPH: Record<string, string> = {
  'АТБ': 'img/mono/ic-m-cart.webp',
  Varus: 'img/mono/ic-m-cart.webp',
  Rocket: 'img/mono/ic-m-scooter.webp',
  'Lviv Croissants': 'img/mono/ic-m-croissant.webp',
  'Aroma Kava': 'img/mono/ic-q-coffee.webp',
  Київенерго: 'img/mono/ic-m-bulb.webp',
  Нафтогаз: 'img/mono/ic-m-flame.webp',
  'Sport Life': 'img/mono/ic-m-dumbbell.webp',
};

export const CASHBACK_HISTORY = [
  { month: 'Жовтень', amount: 386.5 },
  { month: 'Вересень', amount: 412.1 },
  { month: 'Серпень', amount: 355.0 },
];

export const TG_BADGE = 16;

export const MARKET_CATS: Service[] = [
  { emoji: '📱', name: 'Смартфони' },
  { emoji: '🧺', name: 'Техніка' },
  { emoji: '🔋', name: 'Електроживлення' },
  { emoji: '🏃', name: 'Спорт' },
  { emoji: '💻', name: 'Ноутбуки' },
  { emoji: '📺', name: 'ТВ і аудіо' },
  { emoji: '🚗', name: 'Автотовари' },
  { emoji: '🔎', name: 'Усі категорії' },
];

export const MARKET_PRODUCTS = [
  { emoji: '📱', name: 'Смартфон Apple iPhone 18 Pro 512 GB', price: 90_999, per10: 9_100 },
  { emoji: '💻', name: 'Ноутбук MacBook Air 13" M5 256 GB', price: 49_999, per10: 5_000 },
  { emoji: '🧊', name: 'Холодильник Hansa 350L', price: 21_499, per10: 2_150 },
  { emoji: '🛴', name: 'Електросамокат Xiaomi Pro 5', price: 14_999, per10: 1_500 },
];

/** Контакти для «Переказ на картку» — вигадані, кольори кружків різні */
export const CONTACTS: { name: string; color: string }[] = [
  { name: 'Альвіна', color: '#a03ee6' },
  { name: 'Альфред М.', color: '#d8a648' },
  { name: 'Андрій М.', color: '#3f6fd8' },
  { name: 'Аня Обшага', color: '#4a54c8' },
  { name: 'Братець', color: '#8a52d8' },
  { name: 'Валерій Ш.', color: '#3b4fd0' },
  { name: 'Данило Р.', color: '#c85a9e' },
  { name: 'Єгор Т.', color: '#4d9be8' },
  { name: 'Ірина П.', color: '#b04ee0' },
  { name: 'Катруся', color: '#e0789a' },
  { name: 'Марʼяна', color: '#6a52d8' },
  { name: 'Олесь В.', color: '#38a89d' },
  { name: 'Тарас К.', color: '#5a68d8' },
  { name: 'Юлія Д.', color: '#d8527e' },
];
