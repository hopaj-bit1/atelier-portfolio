export type ThemeId = 'obsidian' | 'amber' | 'ivory';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  swatch: string;
  isDark: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'obsidian', label: 'Тёмный', swatch: '#14110F', isDark: true },
  { id: 'amber', label: 'Янтарь', swatch: '#2B1D14', isDark: true },
  { id: 'ivory', label: 'Светлый', swatch: '#F5EFE6', isDark: false },
];

export interface WatchFinish {
  id: string;
  name: string;
  swatch: string;
  alloyColor: string;
  alloyRoughness: number;
  alloyMetalness: number;
  dialColor: string;
  dialAccent: string;
  strapColor: string;
  strapStitch: string;
  strapRoughness: number;
}

export const WATCH_FINISHES: WatchFinish[] = [
  {
    id: 'champagne',
    name: 'Шампанское золото',
    swatch: '#D8B77C',
    alloyColor: '#DAB980',
    alloyRoughness: 0.20,
    alloyMetalness: 0.97,
    dialColor: '#F4EDE0',
    dialAccent: '#9A763F',
    strapColor: '#8B4D2B',
    strapStitch: '#EFE0C6',
    strapRoughness: 0.58,
  },
  {
    id: 'amber-gold',
    name: 'Тёплый янтарь',
    swatch: '#C97B44',
    alloyColor: '#CF8754',
    alloyRoughness: 0.18,
    alloyMetalness: 0.97,
    dialColor: '#E8C6A5',
    dialAccent: '#7D4B26',
    strapColor: '#4E3122',
    strapStitch: '#DBB884',
    strapRoughness: 0.54,
  },
  {
    id: 'white-gold',
    name: 'Белое золото',
    swatch: '#E4DDD3',
    alloyColor: '#E6E0D6',
    alloyRoughness: 0.16,
    alloyMetalness: 0.98,
    dialColor: '#F7F3EC',
    dialAccent: '#7A6C5E',
    strapColor: '#B89773',
    strapStitch: '#FBF7F0',
    strapRoughness: 0.78,
  },
];

export interface ShowcaseSlide {
  id: 'watches' | 'yachts' | 'villas' | 'coffee' | 'auto';
  num: string;
  navLabel: string;
  brand: string;
  title: string;
  description: string;
  highlights: { label: string; value: string }[];
  image?: string;
  secondaryImage?: string;
  imageAlt?: string;
}

export const PORTFOLIO_SLIDES: ShowcaseSlide[] = [
  {
    id: 'watches',
    num: '01',
    navLabel: 'Часы',
    brand: 'SOLARIS · Часовой дом',
    title: 'Высокое часовое искусство в живом 3D',
    description:
      'Интерактивный парящий турбийон на Three.js с вращением на 360°, послойным раскрытием калибра и мгновенной сменой благородных сплавов прямо в браузере.',
    highlights: [
      { label: 'Интерактив', value: '3D-обзор 360° и разборка слоёв' },
      { label: 'Технологии', value: 'Three.js PBR · Motion' },
      { label: 'Формат', value: 'Флагманский шоурум бренда' },
    ],
  },
  {
    id: 'yachts',
    num: '02',
    navLabel: 'Яхты',
    brand: 'AUREA MARINE · Верфь',
    title: 'Суперъяхты и закрытые морские верфи',
    description:
      'Кинематографичная подача яхт класса 75 м: глубокая вечерняя палитра, тёплое золотое освещение палуб и спокойная редакционная презентация архитектуры корпуса.',
    highlights: [
      { label: 'Силуэт', value: '75 метров · Перламутр и золото' },
      { label: 'Атмосфера', value: 'Тёмный обсидиан и тёплый янтарь' },
      { label: 'Подача', value: 'Постраничный редакционный формат' },
    ],
    image: './images/yacht-luxury.jpg',
    imageAlt: 'Минималистичная 75-метровая суперъяхта на спокойной тёмной воде в тёплом золотом свете',
  },
  {
    id: 'villas',
    num: '03',
    navLabel: 'Дома',
    brand: 'SOLSTICE · Архитектура',
    title: 'Частные виллы и клубные резиденции',
    description:
      'Спокойная архитектурная типографика, натуральный травертин, тёплый интерьерный свет и акцент на масштаб пространства — без визуального шума и шаблонных блоков.',
    highlights: [
      { label: 'Материалы', value: 'Травертин, бронза и панорамное стекло' },
      { label: 'Сценарий', value: 'Переключение экстерьера и интерьеров' },
      { label: 'Эффект', value: 'Ощущение галереи архитектуры' },
    ],
    image: './images/villa-luxury.jpg',
    secondaryImage: './images/villa-interior.jpg',
    imageAlt: 'Минималистичная вилла из травертина и стекла с тёплым золотым освещением у бассейна в сумерках',
  },
  {
    id: 'coffee',
    num: '04',
    navLabel: 'Кофейни',
    brand: 'AMBRE · Кофейня и обжарка',
    title: 'Спешелти-кофейни с характером бутика',
    description:
      'Камерная эстетика тёмного камня, латуни и янтарного луча света: живой выбор авторских лотов с собственной подачей в чашке и профилем вкуса.',
    highlights: [
      { label: 'Настроение', value: 'Вулканический камень, золото и янтарь' },
      { label: 'Интерактив', value: 'Карта вкусов и профилей обжарки' },
      { label: 'Формат', value: 'Имиджевый сайт кофейни и ростерии' },
    ],
    image: './images/coffee-luxury.jpg',
    imageAlt: 'Камерная спешелти-кофейня с тёмной каменной стойкой и золотой кофемашиной в тёплом луче света',
  },
  {
    id: 'auto',
    num: '05',
    navLabel: 'Авто',
    brand: 'MERCEDES-AMG · Детейлинг и шоурум',
    title: 'Премиальные авто и студии детейлинга',
    description:
      'Контурный студийный свет на тёмном бетоне, зеркальный глянец кузова Mercedes-AMG GT и выверенная тёмно-золотая эстетика для автосалонов и тюнинг-ателье.',
    highlights: [
      { label: 'Модель', value: 'Mercedes-AMG GT · Студийный свет' },
      { label: 'Покрытие', value: 'Чёрный обсидиан · Керамика' },
      { label: 'Формат', value: 'Шоурум и детейлинг-ателье' },
    ],
    image: './images/mercedes-obsidian.jpg',
    imageAlt: 'Чёрный глянцевый Mercedes-AMG GT в тёмной студии под тёплым золотым контурным светом',
  },
];

export const COFFEE_PROFILES = [
  {
    id: 'ethiopia',
    name: 'Эфиопия Гуджи',
    notes: 'Цветок апельсина, дикий мёд, плотная золотистая крема',
    acidity: 78,
    sweetness: 90,
    body: 66,
    image: './images/coffee-luxury.jpg',
    imageAlt: 'Чашка свежесваренного эспрессо Эфиопия Гуджи с бархатной золотистой крема на тёмном камне',
  },
  {
    id: 'colombia',
    name: 'Колумбия Уила',
    notes: 'Тёмный какао, карамелизированный инжир, латте-арт Розетта',
    acidity: 54,
    sweetness: 84,
    body: 88,
    image: './images/coffee-rosetta.jpg',
    imageAlt: 'Керамическая чашка капучино Колумбия Уила с чётким рисунком розетты на тёмной каменной стойке',
  },
  {
    id: 'signature',
    name: 'Авторский Янтарный Раф',
    notes: 'Сицилийская цедра, бурбонская ваниль, латте-арт Лебедь',
    acidity: 32,
    sweetness: 95,
    body: 94,
    image: './images/coffee-raf.jpg',
    imageAlt: 'Авторский янтарный раф с рисунком лебедя в пенке и завитком апельсиновой цедры на тёмном камне',
  },
];
