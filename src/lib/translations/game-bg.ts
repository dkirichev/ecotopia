/** Bulgarian translations for game data entities. */

export interface GameDataTranslations {
  buildings: Record<string, { name: string; description: string; adjacencyBonus?: string }>;
  worlds: Record<string, { name: string; description: string }>;
  achievements: Record<string, { name: string; description: string }>;
  upgrades: Record<string, { name: string; description: string }>;
  events: Record<string, { name: string; description: string }>;
  terrain: Record<string, string>;
  challenges: Record<string, { title: string; description: string }>;
}

export const bgGameData: GameDataTranslations = {
  // ─── Сгради ─────────────────────────────────────────────
  buildings: {
    tree_nursery: { name: 'Разсадник за дървета', description: 'Засаждайте дървета за поглъщане на CO₂ и бавно генериране на листа.' },
    solar_farm: { name: 'Соларна ферма', description: 'Извличайте слънчева светлина за генериране на чиста енергия.' },
    wind_turbine: { name: 'Вятърна турбина', description: 'Чиста вятърна енергия, но леко влияе на дивата природа.' },
    organic_farm: {
      name: 'Органична ферма',
      description: 'Устойчиво земеделие за храна и листа.',
      adjacencyBonus: 'Съседен пчелен резерват удвоява производството!',
    },
    water_purifier: { name: 'Пречиствател на вода', description: 'Филтриране и пречистване на водни източници.' },
    community_garden: {
      name: 'Обществена градина',
      description: 'Местното производство на храна намалява въглеродния отпечатък.',
      adjacencyBonus: 'Съседна органична ферма увеличава производството с 50%!',
    },
    recycling_center: { name: 'Център за рециклиране', description: 'Превръщайте отпадъци в ресурси. Намалява замърсяването.' },
    electric_bus: { name: 'Електробус станция', description: 'Зелена система за обществен транспорт.' },
    wildlife_reserve: { name: 'Резерват за дива природа', description: 'Защитено местообитание за застрашени видове.' },
    research_lab: { name: 'Изследователска лаборатория', description: 'Екологични изследвания за научни открития.' },
    bee_sanctuary: {
      name: 'Пчелен резерват',
      description: 'Защитавайте опрашителите — подобрява съседни ферми!',
      adjacencyBonus: 'Съседните органични ферми получават двойно производство!',
    },
    botanical_garden: { name: 'Ботаническа градина', description: 'Красиви градини за щастие и биоразнообразие.' },
    carbon_capture: { name: 'Улавяне на въглерод', description: 'Модерна технология за улавяне и съхранение на CO₂. Изисква много енергия.' },
    // Ocean
    coral_farm: { name: 'Коралова ферма', description: 'Отглеждайте коралови рифове за възстановяване на морски екосистеми.' },
    tidal_generator: { name: 'Приливен генератор', description: 'Извличайте океански приливи за масивна чиста енергия.' },
    ocean_cleanup: { name: 'Почистване на океана', description: 'Премахвайте пластмаса и токсини от океанските води.' },
    kelp_forest: { name: 'Келпова гора', description: 'Подводни гори, които поглъщат масивно CO₂.' },
    // Arctic
    geothermal_plant: { name: 'Геотермална централа', description: 'Извличайте подземна топлина за безкрайна чиста енергия.' },
    ice_research: { name: 'Лаборатория за ледени ядки', description: 'Изследвайте ледени ядки за научни открития в климатологията.' },
    arctic_reserve: { name: 'Арктически резерват', description: 'Защитавайте полярната дива природа от загуба на местообитание.' },
    snow_collector: { name: 'Снегосъбирач', description: 'Събирайте прясна стопена вода за пречистване.' },
    // Jungle
    canopy_tower: { name: 'Кула за наблюдение', description: 'Наблюдавайте горния етаж на дъждовната гора за опазване.' },
    medicinal_garden: { name: 'Лечебна градина', description: 'Отглеждайте лечебни растения за изследвания и щастие.' },
    rainforest_preserve: { name: 'Резерват на дъждовната гора', description: 'Масивна защитена територия. Върхово повишение на биоразнообразието.' },
    waterfall_gen: { name: 'Водопаден генератор', description: 'Хидроелектрическа енергия от горски водопади.' },
    // Volcanic
    magma_forge: { name: 'Магмена ковачница', description: 'Екстремна геотермална енергия от магмени камери.' },
    obsidian_lab: { name: 'Обсидианова лаборатория', description: 'Авангардни изследвания на вулканични материали.' },
    volcanic_greenhouse: { name: 'Вулканична оранжерия', description: 'Отглеждайте редки растения с вулканична топлина и минерали.' },
    crystal_cave: { name: 'Кристална пещера', description: 'Извличайте рядка кристална енергия. Масивно повишение на еко резултата.' },
  },

  // ─── Светове ────────────────────────────────────────────
  worlds: {
    grasslands: { name: 'Ливади', description: 'Умерени ливади — вашата първа екосистема за възстановяване.' },
    ocean: { name: 'Океански дълбини', description: 'Обширни океани, замърсени от замърсяване. Възстановете морските екосистеми.' },
    arctic: { name: 'Арктическа тундра', description: 'Замръзнала дивина, топяща се от климатичните промени.' },
    jungle: { name: 'Тропическа джунгла', description: 'Гъсти дъждовни гори под заплаха от обезлесяване.' },
    volcanic: { name: 'Вулканични острови', description: 'Екстремен терен с неизползван геотермален потенциал.' },
  },

  // ─── Постижения ─────────────────────────────────────────
  achievements: {
    first_tree: { name: 'Първи стъпки', description: 'Засадете първия си разсадник за дървета' },
    five_buildings: { name: 'Строител', description: 'Поставете 5 сгради общо' },
    twenty_buildings: { name: 'Градостроител', description: 'Поставете 20 сгради общо' },
    fifty_buildings: { name: 'Еко архитект', description: 'Поставете 50 сгради общо' },
    hundred_buildings: { name: 'Майстор строител', description: 'Поставете 100 сгради общо' },
    clean_air: { name: 'Чист въздух', description: 'Достигнете 70% качество на въздуха' },
    pure_water: { name: 'Кристално чисто', description: 'Достигнете 70% чистота на водата' },
    biodiversity_champ: { name: 'Шампион по биоразнообразие', description: 'Достигнете 70% биоразнообразие' },
    carbon_neutral: { name: 'Въглеродно неутрален', description: 'Намалете CO₂ под 30%' },
    carbon_zero: { name: 'Нулеви емисии', description: 'Намалете CO₂ до 0%' },
    happy_planet: { name: 'Щастлива планета', description: 'Достигнете 80% щастие' },
    level_5: { name: 'Еко ентусиаст', description: 'Достигнете ниво 5' },
    level_10: { name: 'Еко воин', description: 'Достигнете ниво 10' },
    level_25: { name: 'Еко легенда', description: 'Достигнете ниво 25' },
    level_50: { name: 'Еко бог', description: 'Достигнете ниво 50' },
    rich_5000: { name: 'Зелен инвеститор', description: 'Спечелете общо 5 000 листа' },
    rich_50000: { name: 'Еко магнат', description: 'Спечелете общо 50 000 листа' },
    researcher: { name: 'Изследовател', description: 'Спечелете общо 500 изследвания' },
    second_world: { name: 'Откривател', description: 'Отключете света Океан' },
    third_world: { name: 'Пионер', description: 'Отключете Арктическия свят' },
    fourth_world: { name: 'Приключенец', description: 'Отключете света Джунгла' },
    fifth_world: { name: 'Завоевател', description: 'Отключете Вулканичния свят' },
    quiz_streak_5: { name: 'Еко учен', description: 'Отговорете правилно на 5 въпроса от куиза последователно' },
    quiz_streak_10: { name: 'Еко професор', description: 'Отговорете правилно на 10 въпроса от куиза последователно' },
    quiz_total_25: { name: 'Търсач на знания', description: 'Отговорете правилно на 25 въпроса от куиза' },
    first_prestige: { name: 'Ново начало', description: 'Престижирайте за първи път' },
    upgrade_building: { name: 'Подобрено!', description: 'Надградете коя да е сграда до ниво 3' },
    max_building: { name: 'Съвършенство', description: 'Надградете коя да е сграда до макс. ниво (5)' },
    planet_restored: { name: 'Планетата е възстановена', description: 'Всички метрики над 80% и CO₂ под 10%' },
  },

  // ─── Ъпгрейди ──────────────────────────────────────────
  upgrades: {
    efficient_trees: { name: 'По-добри фиданки', description: 'Разсадниците произвеждат 40% повече на ниво' },
    solar_panels: { name: 'Усъвършенствани панели', description: 'Соларните ферми произвеждат 40% повече енергия на ниво' },
    wind_tech: { name: 'Турбинна технология', description: 'Вятърните турбини произвеждат 40% повече на ниво' },
    recycling_tech: { name: 'Умно рециклиране', description: 'Центровете за рециклиране произвеждат 40% повече на ниво' },
    global_efficiency: { name: 'Глобална ефективност', description: 'Всички сгради произвеждат 20% повече на ниво' },
    eco_awareness: { name: 'Еко осведоменост', description: 'Печелете 15% повече еко резултат на ниво' },
    water_tech: { name: 'Филтрационна технология', description: 'Пречиствателите на вода са 40% по-ефективни на ниво' },
    biodiversity_research: { name: 'Био изследване', description: 'Резерватите за дива природа са 40% по-ефективни на ниво' },
    cost_reduction: { name: 'Групови сделки', description: 'Скалирането на цените на сградите е намалено с 3% на ниво' },
    upkeep_reduction: { name: 'ИИ за поддръжка', description: 'Поддръжката на сгради е намалена с 20% на ниво' },
  },

  // ─── Събития ────────────────────────────────────────────
  events: {
    forest_fire: { name: 'Горски пожар!', description: 'Пожар заплашва екосистемата ви! Случайно дърво е унищожено.' },
    pollution_spike: { name: 'Скок на замърсяването', description: 'Промишленото замърсяване увеличава CO₂.' },
    perfect_weather: { name: 'Перфектно време', description: 'Красивото време удвоява производството за 25 секунди!' },
    bird_migration: { name: 'Миграция на птици', description: 'Мигриращите птици повишават биоразнообразието!' },
    green_grant: { name: 'Зелена субсидия', description: 'Правителствена субсидия за еко усилия!' },
    coral_bloom: { name: 'Коралово цъфтене', description: 'Кораловите рифове процъфтяват!' },
    solar_flare: { name: 'Слънчев бонус', description: 'Интензивната слънчева светлина повишава производството!' },
    volunteer_day: { name: 'Ден на доброволеца', description: 'Доброволци помагат с почистването! CO₂ е намален.' },
    oil_spill: { name: 'Петролен разлив', description: 'Петролен разлив вреди на морския живот и чистотата на водата!' },
    monsoon: { name: 'Мусонен сезон', description: 'Обилни дъждове повишават чистотата на водата, но забавят производството.' },
  },

  // ─── Терен ──────────────────────────────────────────────
  terrain: {
    grass: 'Трева',
    water: 'Вода',
    desert: 'Пустиня',
    mountain: 'Планина',
    forest: 'Гора',
    ice: 'Лед',
    volcanic: 'Вулканичен',
    jungle: 'Джунгла',
    coral: 'Коралов риф',
    tundra: 'Тундра',
  },

  // ─── Шаблони за дневни предизвикателства ───────────────
  challenges: {
    'City Planner': { title: 'Градостроител', description: 'Поставете {t} сгради днес' },
    'Urban Architect': { title: 'Градски архитект', description: 'Построете {t} нови сгради' },
    'Green Builder': { title: 'Зелен строител', description: 'Поставете {t} еко сгради' },
    'Infrastructure Expert': { title: 'Експерт по инфраструктура', description: 'Построете {t} нови сгради за вашия град' },
    'Settlement Founder': { title: 'Основател на селище', description: 'Установете {t} сгради във вашия свят' },
    'Expansion Director': { title: 'Директор по разширяване', description: 'Разширете с {t} нови сгради' },
    'Tree Hugger': { title: 'Любител на природата', description: 'Засадете {t} дървета днес' },
    'Forest Guardian': { title: 'Пазител на гората', description: 'Отгледайте {t} нови дървета' },
    'Reforestation Hero': { title: 'Герой на залесяването', description: 'Засадете {t} дървета за възстановяване на гората' },
    'Nature Restorer': { title: 'Възстановител на природата', description: 'Добавете {t} дървета към вашата екосистема' },
    'Carbon Offset Champion': { title: 'Шампион по въглеродно компенсиране', description: 'Засадете {t} въглерод-поглъщащи дървета' },
    'Researcher': { title: 'Изследовател', description: 'Купете {t} ъпгрейда днес' },
    'Tech Innovator': { title: 'Технологичен иноватор', description: 'Закупете {t} изследователски ъпгрейда' },
    'Science Pioneer': { title: 'Пионер в науката', description: 'Отключете {t} нови технологии' },
    'Lab Director': { title: 'Директор на лабораторията', description: 'Инвестирайте в {t} изследователски ъпгрейда' },
    'R&D Manager': { title: 'Мениджър на НИРД', description: 'Финансирайте {t} технологични напредъка' },
    'Ecology Expert': { title: 'Експерт по екология', description: 'Отговорете правилно на {t} въпроса от куиза' },
    'Knowledge Seeker': { title: 'Търсач на знания', description: 'Дайте {t} верни отговора на куиза' },
    'Quiz Master': { title: 'Куиз майстор', description: 'Отговорете правилно на {t} екологични въпроса' },
    'Eco Scholar': { title: 'Еко учен', description: 'Докажете знанията си с {t} верни отговора' },
    'Mini-Game Enthusiast': { title: 'Ентусиаст на мини-игрите', description: 'Завършете {t} мини-игри' },
    'Arcade Champion': { title: 'Аркаден шампион', description: 'Изиграйте и завършете {t} мини-игри' },
    'Game Master': { title: 'Майстор на игрите', description: 'Завършете {t} мини-игри за допълнителни награди' },
    'Active Player': { title: 'Активен играч', description: 'Завършете {t} мини-игрови сесии' },
  },
};
