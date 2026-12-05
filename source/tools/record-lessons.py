import json, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

# Запуск: из папки source, при работающем `npx vite preview --port 4173`
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get('WINNI_URL', 'http://localhost:4173/')
OUT = os.path.join(ROOT, 'public', 'video') + os.sep
TMP = os.path.join(tempfile.gettempdir(), 'winni-rec') + os.sep
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)

STATE = {
    'user': {'name': 'Ирина', 'method': 'telegram'},
    'plan': {'id': 'standard', 'until': '2026-12-31', 'autopay': True},
    'tokens': 250, 'gifts': {'photo': 3, 'price': 3}, 'works': [], 'tour': 'done', 'scale': 1,
    'watched': {}, 'hints': {}, 'contacts': {'name': 'Ирина Соколова', 'phone': '+7 900 123-45-67'}
}
CURSOR = """
(() => {
  const add = () => {
    if (document.getElementById('fc')) return;
    const s = document.createElement('style');
    s.textContent = '#fc{position:fixed;left:-100px;top:-100px;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(232,184,74,.55);border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:2147483647;pointer-events:none;transition:transform .12s}#fc.d{transform:scale(.75);background:rgba(232,184,74,.85)}::-webkit-scrollbar{display:none}';
    document.head.appendChild(s);
    const c = document.createElement('div'); c.id = 'fc'; document.body.appendChild(c);
    addEventListener('mousemove', e => { const z = parseFloat(document.documentElement.style.zoom) || 1; c.style.left = (e.clientX / z) + 'px'; c.style.top = (e.clientY / z) + 'px' }, true);
    addEventListener('mousedown', () => c.classList.add('d'), true);
    addEventListener('mouseup', () => c.classList.remove('d'), true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
"""


class Rec:
    def __init__(self, pg):
        self.pg = pg; self.t0 = None; self.caps = []; self.chapters = []
    def start(self):
        self.t0 = time.monotonic()
    def now(self):
        return time.monotonic() - self.t0
    def cap(self, text, chapter=None):
        t = self.now()
        if self.caps and self.caps[-1][1] is None: self.caps[-1][1] = t
        self.caps.append([t, None, text])
        if chapter: self.chapters.append([round(t), chapter])
    def end_cap(self):
        if self.caps and self.caps[-1][1] is None: self.caps[-1][1] = self.now()
    def wait(self, ms):
        self.pg.wait_for_timeout(ms)
    def ensure(self, loc):
        b = loc.bounding_box()
        if b is None or b['y'] < 160 or b['y'] + b['height'] > 1688 - 200:
            loc.evaluate("e => e.scrollIntoView({block: 'center', behavior: 'smooth'})")
            self.pg.wait_for_timeout(750)
    def tap(self, loc, pause=350):
        loc = loc.first if hasattr(loc, 'first') else loc
        loc.wait_for(state='visible')
        self.ensure(loc)
        b = loc.bounding_box()
        x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        self.pg.mouse.move(x, y, steps=18)
        self.pg.wait_for_timeout(pause)
        self.pg.mouse.down(); self.pg.wait_for_timeout(90); self.pg.mouse.up()
        self.pg.wait_for_timeout(250)
    def point(self, loc, pause=600):
        loc = loc.first if hasattr(loc, 'first') else loc
        loc.wait_for(state='visible')
        if not loc.evaluate("e => !!e.closest('.bottomnav, .topbar, .actionbar')"): self.ensure(loc)
        b = loc.bounding_box()
        self.pg.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, steps=18)
        self.pg.wait_for_timeout(pause)
    def scroll(self, dy, steps=12):
        for _ in range(steps):
            self.pg.mouse.wheel(0, 2 * dy / steps); self.pg.wait_for_timeout(30)
        self.pg.wait_for_timeout(350)


def fmt(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h:02d}:{m:02d}:{s:06.3f}'


def lesson_intro(r, pg):
    r.cap('Это главная страница WINNI', 'Главная')
    r.wait(2600)
    r.point(pg.locator('[data-tour="balance"]'))
    r.cap('Здесь ваш баланс и на сколько дел его хватит', 'Баланс')
    r.wait(3200)
    r.scroll(380)
    r.point(pg.locator('[data-tour="tasks"] .task').first)
    r.cap('Это главные дела. Нажмите любое, и WINNI проведёт по шагам', 'Главные дела')
    r.wait(3600)
    r.point(pg.locator('.bottomnav [data-tour="nav-services"]'))
    r.cap('Остальные функции здесь, в «Все функции»', 'Меню')
    r.wait(3000)
    r.point(pg.locator('.bottomnav [data-tour="nav-works"]'))
    r.cap('Всё готовое хранится в «Мои работы»')
    r.wait(2800)
    r.point(pg.locator('.bottomnav [data-tour="nav-cabinet"]'))
    r.cap('В «Кабинете» тариф и размер текста')
    r.wait(2800)
    r.point(pg.locator('.topbar [data-tour="help"]'))
    r.cap('Если что-то непонятно, нажмите «Помощь». Ответит живой человек', 'Помощь')
    r.wait(3600)
    r.scroll(-400)
    r.tap(pg.locator('[data-tour="tasks"] .task').first)
    r.cap('Начните с фото: первые три бесплатно', 'С чего начать')
    r.wait(3200)
    r.end_cap()


def lesson_photo(r, pg):
    r.cap('Откройте «Улучшить фото квартиры»', 'Открыть')
    r.wait(1200)
    r.tap(pg.locator('[data-tour="tasks"] .task').first)
    r.wait(800)
    r.cap('Нажмите «Выбрать из галереи» и отметьте фото. Можно сразу несколько', 'Загрузить фото')
    r.point(pg.get_by_role('button', name='Выбрать из галереи'))
    r.wait(2600)
    r.cap('Для примера возьмём готовое фото')
    r.tap(pg.get_by_role('button', name='Нет фото под рукой? Попробовать на примере'))
    r.wait(1400)
    r.tap(pg.get_by_role('button', name='Дальше'))
    r.cap('Выберите, что сделать. «Сделать красиво» подходит почти всегда', 'Что сделать')
    r.wait(2600)
    r.point(pg.get_by_role('radio', name='Убрать надпись'))
    r.cap('Если на фото надпись ЦИАН или Авито, выберите «Убрать надпись»')
    r.wait(2800)
    r.tap(pg.get_by_role('radio', name='Сделать красиво'))
    r.point(pg.locator('.actionbar .cost'))
    r.cap('Внизу видно цену. Первые 3 фото бесплатно', 'Цена')
    r.wait(2600)
    r.tap(pg.get_by_role('button', name='Улучшить фото'))
    r.cap('Подождите минуту. Страницу можно закрыть, фото сохранится', 'Ожидание')
    r.wait(5600)
    r.cap('Готово! Двигайте белую линию: слева как было, справа как стало', 'Сравнить')
    box = pg.locator('.ba').bounding_box()
    cy = box['y'] + box['height'] / 2
    pg.mouse.move(box['x'] + box['width'] / 2, cy, steps=14); r.wait(300)
    pg.mouse.down()
    pg.mouse.move(box['x'] + box['width'] * 0.12, cy, steps=30); r.wait(500)
    pg.mouse.move(box['x'] + box['width'] * 0.88, cy, steps=40); r.wait(500)
    pg.mouse.move(box['x'] + box['width'] * 0.5, cy, steps=24)
    pg.mouse.up(); r.wait(1200)
    r.point(pg.get_by_role('button', name='Скачать это фото'))
    r.cap('Скачайте фото или сразу отправьте клиенту', 'Скачать')
    r.wait(3200)
    r.end_cap()


def lesson_price(r, pg):
    r.cap('Откройте «Узнать рыночную цену»', 'Открыть')
    r.wait(1000)
    r.tap(pg.locator('[data-tour="tasks"] .task').nth(1))
    r.wait(600)
    r.cap('Напишите адрес: город, улицу и дом', 'Адрес')
    r.tap(pg.locator('#addr'))
    pg.keyboard.type('Москва, ул. Лесная, 12', delay=70)
    r.wait(800)
    r.tap(pg.get_by_role('button', name='Дальше'))
    r.cap('Укажите площадь из документов', 'Площадь и этаж')
    pg.keyboard.type('54', delay=160)
    r.wait(900)
    r.tap(pg.get_by_role('button', name='Дальше'))
    r.cap('Этаж меняйте кнопками плюс и минус')
    r.wait(800)
    r.tap(pg.get_by_role('button', name='Выше на этаж'), pause=200)
    r.tap(pg.get_by_role('button', name='Выше на этаж'), pause=200)
    r.wait(800)
    r.tap(pg.get_by_role('button', name='Дальше'))
    r.cap('Впишите цену собственника. Если её нет, можно пропустить', 'Цена собственника')
    pg.keyboard.type('14900000', delay=110)
    r.wait(1400)
    r.tap(pg.get_by_role('button', name='Узнать цену'))
    r.cap('WINNI сравнивает квартиру с соседями. Это до 10 минут', 'Ожидание')
    r.wait(5200)
    r.cap('Итог словами: цена в рынке или нет', 'Итог')
    r.wait(3000)
    r.point(pg.locator('.gauge'))
    r.cap('Зелёным показана цена, которую советуем выставить')
    r.wait(3200)
    r.scroll(520)
    r.point(pg.get_by_role('button', name='Отчёт для собственника (PDF)'))
    r.cap('Отчёт для собственника скачивается в PDF. Есть и таблица для себя', 'Отчёт')
    r.wait(3400)
    r.end_cap()


def lesson_pres(r, pg):
    r.cap('Откройте «Сделать презентацию»', 'Открыть')
    r.wait(1000)
    r.tap(pg.locator('[data-tour="tasks"] .task').nth(2))
    r.wait(800)
    r.cap('Сверху пример готовой презентации', 'Выбор способа')
    r.wait(2400)
    r.scroll(900)
    r.cap('Если объявление уже есть на ЦИАН или Авито, нажмите «Да, есть ссылка»')
    r.wait(1800)
    r.tap(pg.get_by_role('button', name='Да, есть ссылка'))
    r.cap('Вставьте ссылку на объявление', 'Ссылка')
    r.tap(pg.locator('#lnk'))
    pg.keyboard.type('https://www.cian.ru/sale/flat/298104512/', delay=35)
    pg.locator('h1').first.click()
    r.wait(1200)
    r.cap('WINNI нашёл объявление: фото и текст возьмёт оттуда')
    r.wait(2800)
    r.tap(pg.get_by_role('button', name='Дальше'))
    r.cap('Выберите вид презентации', 'Вид и контакты')
    r.wait(1200)
    r.tap(pg.get_by_role('button', name='Кино'))
    r.wait(800)
    r.scroll(420)
    r.cap('Ваши имя и телефон будут на последней странице')
    r.wait(3000)
    r.tap(pg.get_by_role('button', name='Сделать презентацию'))
    r.cap('Собираем презентацию', 'Готово')
    r.wait(4800)
    r.cap('Готово! Скачайте PDF или отправьте клиенту')
    r.wait(2600)
    r.scroll(700)
    r.wait(2200)
    r.end_cap()


def lesson_post(r, pg):
    r.cap('Откройте «Написать пост»', 'Открыть')
    r.wait(1000)
    r.tap(pg.locator('[data-tour="tasks"] .task').nth(3))
    r.wait(700)
    r.cap('Напишите тему или нажмите «Сказать тему голосом»', 'Тема')
    r.point(pg.get_by_role('button', name='Сказать тему голосом'))
    r.wait(2600)
    r.cap('Нет идей? Возьмите готовую тему')
    r.scroll(260)
    r.tap(pg.locator('.chip').first)
    r.wait(1500)
    r.cap('Выберите, от чьего лица писать', 'От чьего лица')
    r.tap(pg.get_by_role('button', name='От женщины'))
    r.wait(1600)
    r.tap(pg.get_by_role('button', name='Написать пост'))
    r.cap('Около минуты, и пост готов', 'Готово')
    r.wait(3400)
    r.cap('Текст можно поправить прямо здесь')
    r.wait(2600)
    r.scroll(520)
    r.point(pg.get_by_role('button', name='Скопировать текст'))
    r.cap('Нажмите «Скопировать» и вставьте в соцсеть', 'Скопировать')
    r.wait(3200)
    r.end_cap()


LESSONS = {'intro': lesson_intro, 'photo': lesson_photo, 'price': lesson_price, 'pres': lesson_pres, 'post': lesson_post}

meta = {}
which = sys.argv[1:] or list(LESSONS)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name in which:
        fn = LESSONS[name]
        ctx = b.new_context(viewport={'width': 780, 'height': 1688}, device_scale_factor=1, locale='ru-RU',
                            record_video_dir=TMP + name, record_video_size={'width': 780, 'height': 1688})
        ctx.add_init_script("if(!sessionStorage.getItem('rec')){sessionStorage.setItem('rec','1');localStorage.setItem('winni_demo_v1', %s)}" % json.dumps(json.dumps(STATE)))
        ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.zoom='2'})")
        ctx.add_init_script(CURSOR)
        t_page = time.monotonic()
        pg = ctx.new_page()
        pg.goto(BASE + '#/home'); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(700)
        pg.mouse.move(390, 1200)
        r = Rec(pg); r.start()
        trim = r.t0 - t_page
        fn(r, pg)
        pg.wait_for_timeout(400)
        dur = r.now()
        vpath = pg.video.path()
        ctx.close()
        mp4 = OUT + name + '.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{trim:.2f}', '-i', vpath, '-t', f'{dur:.2f}', '-vf', 'scale=720:-2,fps=30',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4], check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1.2', '-i', mp4, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '5', OUT + name + '.jpg'], check=True)
        with open(OUT + name + '.vtt', 'w') as f:
            f.write('WEBVTT\n\n')
            for k, (a, e, t) in enumerate(r.caps, 1):
                e = e if e is not None else dur
                f.write(f'{k}\n{fmt(a)} --> {fmt(e)} line:78%\n{t}\n\n')
        meta[name] = {'dur': round(dur), 'chapters': r.chapters}
        print(name, round(dur, 1), 's', os.path.getsize(mp4) // 1024, 'KB')
b_meta = os.path.join(ROOT, 'src', 'lessons-meta.json')
old = json.load(open(b_meta)) if os.path.exists(b_meta) else {}
old.update(meta)
json.dump(old, open(b_meta, 'w'), ensure_ascii=False, indent=1)
