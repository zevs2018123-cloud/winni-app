import META from './lessons-meta.json'

// Все тексты и цены в одном месте. Цены в токенах взяты с текущего сайта WINNI.

export const SUPPORT_URL = 'https://t.me/TheLittleBeetle'
export const BOT_URL = 'https://t.me/realty_story_bot'

// Стартовое предложение на главной. Если вход по подписке за 1 ₽, менять здесь.
export const OFFER = { main: '3 фото и 3 анализа цены бесплатно', note: 'Карта не нужна' }
// Акция на главной (дата конца в ui.jsx, PROMO_END)
export const PROMO = { title: 'год по цене 8 месяцев', until: 'До 31 декабря' }

export const SERVICES = [
  // Фото квартиры
  { id: 'photo', route: '/photo', group: 'photo', icon: 'camera', main: true, title: 'Улучшить фото квартиры', short: 'Сделать фото красивым', sub: 'Уберём беспорядок, выровняем свет', cost: 8, unit: 'фото', lesson: 'photo' },
  { id: 'photo-mark', route: '/photo?mode=mark', group: 'photo', icon: 'eraser', title: 'Убрать надпись с фото', sub: 'Водяные знаки ЦИАН, Авито, агентств', cost: 8 },
  { id: 'photo-sky', route: '/photo?mode=sky', group: 'photo', icon: 'sun', title: 'Сделать небо красивым', sub: 'Голубое днём или тёплый закат', cost: 8 },
  { id: 'photo-lawn', route: '/photo?mode=lawn', group: 'photo', icon: 'leaf', title: 'Освежить газон', sub: 'Ровная зелёная трава у дома', cost: 8 },
  // Для покупателя и собственника
  { id: 'price', route: '/price', group: 'client', icon: 'chart', main: true, title: 'Узнать рыночную цену', short: 'Оценка цены', sub: 'Сравним с похожими квартирами рядом', cost: 16, lesson: 'price' },
  { id: 'pres', route: '/pres', group: 'client', icon: 'slides', main: true, title: 'Сделать презентацию', short: 'Презентация квартиры', sub: 'Красивый PDF для покупателя', costText: 'от 3 токенов', cost: 3, lesson: 'pres' },
  { id: 'house', route: '/house', group: 'client', icon: 'home2', title: 'Описание дома и района', sub: 'Школы, метро, магазины рядом', cost: 20 },
  // Соцсети
  { id: 'post', route: '/post', group: 'social', icon: 'pen', main: true, title: 'Написать пост', short: 'Написать пост', sub: 'Текст для соцсетей за минуту', cost: 3, lesson: 'post' },
  { id: 'stories', route: '/stories', group: 'social', icon: 'phone', title: 'Картинки для сторис', sub: 'Серия картинок из ваших фото', cost: 25, costText: 'от 25 токенов' },
  { id: 'video', route: '/video', group: 'social', icon: 'film', title: 'Видео из фото квартиры', sub: 'Ролик для сторис с надписями', cost: 0, costText: 'входит в тариф' },
  { id: 'ad', route: '/ad', group: 'social', icon: 'image', title: 'Рекламная картинка', sub: 'Для поста, сторис или баннера', cost: 12 },
  { id: 'portraits', route: '/portraits', group: 'social', icon: 'user', title: 'Мои деловые фото', sub: 'Красивые портреты по вашим селфи', cost: 24 },
  // Помощники
  { id: 'coach', route: '/coach', group: 'help', icon: 'chat', title: 'Советчик по продажам', sub: 'Что ответить клиенту, как дожать сделку', cost: 0 },
  { id: 'mentor', route: '/mentor', group: 'help', icon: 'heart', title: 'Поддержка в трудный день', sub: 'Выговориться и собраться с силами', cost: 0 }
]

export const GROUPS = [
  { id: 'photo', title: 'Фото квартиры' },
  { id: 'client', title: 'Для покупателя и собственника' },
  { id: 'social', title: 'Для соцсетей' },
  { id: 'help', title: 'Помощники · бесплатно' }
]

// Слова, по которым ищем функцию (люди пишут по-разному)
export const SEARCH_WORDS = {
  photo: 'фото снимок улучшить красиво свет беспорядок вещи комната квартира',
  'photo-mark': 'водяной знак надпись логотип циан авито убрать',
  'photo-sky': 'небо закат облака голубое',
  'photo-lawn': 'газон трава двор зелень',
  price: 'цена оценка стоимость анализ конкурент рынок сколько стоит',
  pres: 'презентация pdf пдф покупатель клиент',
  house: 'дом район инфраструктура школа метро описание',
  post: 'пост текст соцсети инстаграм телеграм вк написать',
  stories: 'сторис истории картинки серия',
  video: 'видео ролик рилс клип',
  ad: 'реклама баннер креатив картинка',
  portraits: 'портрет фотосессия селфи аватар личные фото',
  coach: 'возражение скрипт продажи клиент дорого совет',
  mentor: 'поддержка усталость выгорание психолог настроение'
}

export const PHOTO_MODES = [
  { id: 'smart', title: 'Сделать красиво', sub: 'Уберём разбросанные вещи, выровняем свет и цвета', best: true },
  { id: 'mark', title: 'Убрать надпись', sub: 'Водяные знаки ЦИАН, Авито или агентства' },
  { id: 'sky', title: 'Сделать небо красивым', sub: 'Голубое днём или тёплый закат' },
  { id: 'lawn', title: 'Освежить газон', sub: 'Ровная зелёная трава у дома' },
  { id: 'custom', title: 'Своё пожелание', sub: 'Напишите или скажите голосом, что поменять' }
]

export const PLANS = [
  { id: 'standard', name: 'Стандарт', who: 'Чтобы попробовать', month: 399, year: 3192, yearFull: 3990, tokens: 250 },
  { id: 'pro', name: 'Про', who: 'Для регулярной работы', month: 990, year: 7920, yearFull: 9900, tokens: 1000, best: true },
  { id: 'max', name: 'Макс', who: 'Для работы каждый день', month: 3490, year: 27920, yearFull: 34900, tokens: 4000 }
]

// ВНИМАНИЕ: цены пакетов для примера, заменить на реальные из кассы WINNI
export const PACKS = [
  { tokens: 100, price: 190 },
  { tokens: 300, price: 490 },
  { tokens: 1000, price: 1390 }
]

const RAW_LESSONS = [
  { id: 'intro', title: 'WINNI за 1 минуту', sub: 'Где что находится и с чего начать', src: './video/intro.mp4', vtt: './video/intro.vtt', poster: './video/intro.jpg' },
  { id: 'photo', title: 'Как улучшить фото', sub: 'Загрузка, выбор, сравнение до и после', src: './video/photo.mp4', vtt: './video/photo.vtt', poster: './video/photo.jpg' },
  { id: 'price', title: 'Как оценить цену квартиры', sub: 'Четыре вопроса и понятный итог', src: './video/price.mp4', vtt: './video/price.vtt', poster: './video/price.jpg' },
  { id: 'pres', title: 'Как сделать презентацию', sub: 'По ссылке на ЦИАН или Авито', src: './video/pres.mp4', vtt: './video/pres.vtt', poster: './video/pres.jpg' },
  { id: 'post', title: 'Как написать пост', sub: 'Тема голосом или текстом', src: './video/post.mp4', vtt: './video/post.vtt', poster: './video/post.jpg' }
]

const mmss = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
export const LESSONS = RAW_LESSONS.map((l) => (META[l.id] ? { ...l, dur: mmss(META[l.id].dur), chapters: META[l.id].chapters } : l))

export const FAQ = [
  { q: 'Можно попробовать бесплатно?', a: 'Да. Сразу после входа у вас 3 улучшения фото и 3 анализа цены. Карта не нужна. Остальные функции работают по тарифу.' },
  { q: 'Чем это удобнее ChatGPT?', a: 'В ChatGPT нужно уметь правильно спросить и потом доделывать результат руками. В WINNI всё уже настроено под работу риелтора: загрузили фото или ввели адрес и получили готовое фото, отчёт или презентацию.' },
  { q: 'Я плохо разбираюсь в технике. Справлюсь?', a: 'Да. Каждая функция ведёт по шагам: загрузите фото или ответьте на пару вопросов и нажмите жёлтую кнопку. К каждой функции есть видео на минуту. Если что-то непонятно, отвечает живой человек.' },
  { q: 'Что такое токены?', a: 'Это внутренняя валюта WINNI. У каждой функции своя цена в токенах, её видно на кнопке до запуска. Например, улучшить фото стоит 8 токенов. Если что-то не получилось, токены вернутся.' },
  { q: 'Работает на телефоне?', a: 'Да, в обычном браузере на телефоне, ничего устанавливать не нужно. Ещё есть бот в Telegram.' },
  { q: 'Как быстро будет результат?', a: 'Фото за 1–2 минуты, анализ цены и презентация до 10 минут. Всё готовое сохраняется в разделе «Мои работы».' },
  { q: 'Можно отменить автоплатёж?', a: 'Да, в любой момент в разделе «Кабинет». Оплаченный период доработает до конца.' }
]

export const POST_TOPICS = [
  'Как подготовить квартиру к показу за один вечер',
  'Почему цена с запасом на торг отпугивает покупателей',
  'Ипотека в 2027: на что смотреть покупателю',
  'Три ошибки при продаже квартиры без риелтора',
  'Как не потерять задаток: простые правила'
]
