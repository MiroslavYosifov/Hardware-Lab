# Работа по Hardware Lab

## Откъде да започна

| Какво променям | Къде работя |
| --- | --- |
| Цветове, шрифтове, размери и форма | [theme.css](../src/styles/theme.css) |
| Ред на общите стилове | [styles/index.css](../src/styles/index.css) |
| Каталог и списък с уроци | [Home.tsx](../src/features/catalog/Home.tsx), [TopicCard.tsx](../src/features/catalog/TopicCard.tsx), [catalog.ts](../src/features/catalog/catalog.ts) |
| Навигация в урок, прогрес, справочник | [LessonLayout.tsx](../src/components/layout/LessonLayout.tsx), [LessonNav.tsx](../src/components/layout/LessonNav.tsx) |
| Разгъваема теория | [StudyPanel.tsx](../src/features/study/StudyPanel.tsx), [study.css](../src/styles/components/study.css) |
| Подредба и адреси на модулите | [registry.ts](../src/lessons/registry.ts), [router.ts](../src/app/router.ts) |
| Преводи | [bg](../src/content/bg/) и [en](../src/content/en/) със същите ключове |
| Запазване на напредък и бележки | [progress.ts](../src/store/progress.ts) |

## Смяна на темата

Редактирай отварящия таг на [index.html](../index.html). Всеки атрибут е независим. Премахването му връща съответната стандартна стойност. Смяната на езика засяга само `lang`.

```html
<html lang="bg" data-theme="ocean" data-corners="square" data-density="compact"
      data-text="large" data-titles="small">
```

| Атрибут | Готови варианти | Ръчна настройка в `:root` |
| --- | --- | --- |
| `data-theme` | `ocean`, `plum` | `--paper`, `--surface`, `--ink`, `--accent`, `--accent-hover`, `--lite` |
| `data-corners` | `square`, `round` | `--radius: 0px` за прави ъгли, `1px` за стандартните, `1.75px` за по-заоблени |
| `data-density` | `compact`, `roomy` | `--space: 1px` за стандартния ритъм на отстоянията |
| `data-text` | `large` | `--text-size: 100%` следва настройките на браузъра, `112.5%` дава 18 px при стандартни 16 px |
| `data-titles` | `small`, `large` | `--heading-scale: 1.15` увеличава заглавията с 15% |

За нова палитра копирай блока `:root[data-theme='ocean']` в края на `theme.css` и промени името и цветовете. Стойностите на активния вариант имат предимство пред основните настройки. Провери и контраста на текста върху бутоните, фокуса от клавиатура и активния урок.

При нов компонент използвай `rem` за текст. За заглавия, разстояния и заобляне следвай този пример.

```css
.lesson-card {
  color: var(--ink);
  background: var(--surface);
  padding: calc(16 * var(--space));
  border-radius: calc(12 * var(--radius));
}
.lesson-card h2 {
  font-size: calc(1.25rem * var(--heading-scale));
}
```

Контактите, битовете, формата на сигналите и други части на схемите могат да имат собствена геометрия и палитра. Общите настройки управляват интерфейса. Цветовете на SVG елементите се задават и в [drawing.tsx](../src/engines/shared/drawing.tsx) и в конкретните уроци.

## Как се отваря урок

1. [main.tsx](../src/main.tsx) създава React дървото, Zustand хранилището и HashRouter. [App.tsx](../src/app/App.tsx) избира езика и изгледа. Старите адреси и ключът hardware-lab.v1 остават валидни.
2. [styles.ts](../src/app/styles.ts) избира допълненията към общия CSS. Общите стилове се зареждат веднъж. В края на `head` стои само един блок `#engine-css`. Базовите лаборатории го оставят празен. Подробните лаборатории добавят `engines/common.css` и `logic-board.css`. Симулациите и каталогът използват `engines/common.css` и [sim.css](../src/styles/sim.css).
3. [open.ts](../src/app/open.ts) зарежда дефинициите на избрания модул и преводите. [LessonPage.tsx](../src/features/lesson/LessonPage.tsx) управлява текущия урок, напредъка и състоянието при връщане към вече отворена схема. [course.ts](../src/features/lesson/course.ts) описва двата вида уроци.
4. [LabBoard.tsx](../src/features/lesson/LabBoard.tsx) подава на модела копие на състоянието за всяко действие. [Experiment.tsx](../src/features/lesson/Experiment.tsx) показва променливите, измерванията и таблиците на проектите. [catalog.tsx](../src/engines/lab/catalog.tsx) свързва дефинициите със състоянието на конкретния модул и сглобява справочника.
5. [Simulation.tsx](../src/features/simulation/Simulation.tsx) изчислява стъпките при промяна на входовете. [Panels.tsx](../src/features/simulation/Panels.tsx) показва прогнози, сравнения и задачи. [Computer.tsx](../src/features/simulation/Computer.tsx) пази отделно последната валидна програма и редактирания код. [machine.ts](../src/engines/sim/machine.ts) изпълнява програмите и връща поредица от състояния.

## Пример за промяна на урок

За адрес `#/bg/cpu/branch-prediction` отвори [branch-prediction.ts](../src/lessons/cpu/branch-prediction.ts). В [cpu/index.ts](../src/lessons/cpu/index.ts) се виждат редът на регистрация, справочникът и списъкът `define.slugs`. При пренареждане поддържай еднакъв ред на извикванията и адресите.

CPU, RAM, SSD, GPU и дисплей имат по пет индивидуални файла с интерактивни сцени. За останалите 79 експеримента промени входните стойности и формулите в `models.ts` на съответния модул. [experiments.tsx](../src/lessons/experiments.tsx) подготвя данните, а [Experiment.tsx](../src/features/lesson/Experiment.tsx) управлява общия изглед. Таблиците към проектите използват [project-traces.ts](../src/lessons/project-traces.ts).

## Граници между React и симулациите

### Пример с 15-те симулации по аритметика

В [LessonPage.tsx](../src/features/lesson/LessonPage.tsx) модулът `arithmetic` зарежда [ArithmeticLab.tsx](../src/features/arithmetic/ArithmeticLab.tsx) при отваряне. Компонентът управлява съдържанието на `#lab`. При смяна на урок запазва входовете и избраната стъпка в рамките на текущото посещение. При напускане на схемата таймерът спира. Екранът с резултати оставя контейнера празен.

| Задача | Файл |
| --- | --- |
| Изчисления, преноси и стойности на проводниците | [model.ts](../src/lessons/arithmetic/model.ts) |
| Текст на измерванията | [labels.ts](../src/lessons/arithmetic/labels.ts) |
| Битове, напрежение, операнди и избор на операция | [Inputs.tsx](../src/features/arithmetic/Inputs.tsx) |
| SVG схема на полусуматора и пълния суматор | [AdderDiagram.tsx](../src/features/arithmetic/AdderDiagram.tsx) |
| Общи бутони, плъзгачи и възпроизвеждане | [Controls.tsx](../src/components/simulation/Controls.tsx) |

[index.ts](../src/lessons/arithmetic/index.ts) регистрира текстовете и въпросите. Всички модули споделят [Quiz.tsx](../src/features/lesson/Quiz.tsx), [PersonalNotes.tsx](../src/features/lesson/PersonalNotes.tsx) и [Guide.tsx](../src/features/lesson/Guide.tsx).

### Други модули

React управлява съдържанието и действията на страницата. [usePlayback.ts](../src/hooks/usePlayback.ts) спира таймера при напускане на симулацията.

### Схеми в уроците

Моделите на уроците връщат React елементи, а не HTML низове. Типът `Markup` и помощните функции са в [markup.tsx](../src/engines/shared/markup.tsx).

| Задача | Как |
| --- | --- |
| SVG примитиви (`svg`, `rect`, `txt`, `line` …) | [drawing.tsx](../src/engines/shared/drawing.tsx) |
| Бутони, плъзгачи, таблици и рамка на лабораторията | [lab/kit.tsx](../src/engines/lab/kit.tsx) |
| Диаграми и списъци на симулациите | [sim/kit.tsx](../src/engines/sim/kit.tsx) |
| Съединяване на части от схема | `cat(a, b, c)` вместо `a + b + c` |
| Списък от части | `joined(list.map(...))` вместо `.join('')`; `arr(n, f)` работи и за двата случая |
| Собствена разметка | JSX в урока, файлът е `.tsx` |

`cat` има семантиката на `+`, когато всички части са текст или числа, затова е безопасна и за обикновени надписи. Не използвай `+` между схема и текст: резултатът е `[object Object]` и `rich()` хвърля грешка.

Всички уроци са на TypeScript в strict режим, без `any`. Договорите между уроците и двигателите са в [lessons/types.ts](../src/lessons/types.ts): `SimLessonDef` за симулациите (`export default [...] satisfies SimLessonDef[]`), `LabKit` и `CourseDefinition` за лабораториите, `ExperimentModels` за експериментите. Клетките на редовете в симулациите са `Cell = string | number`. Когато диаграма смята с клетка, която моделът винаги попълва с число, използвай `x as number`, а не `Number(x)`, за да не се промени поведението на `+`. Допълнителни данни от модела (например `jobs` или `history`) се добавят с `Object.assign(R(...), { jobs })` и се четат в диаграмата като `run as Run & { jobs: ... }`. CSS променливите в `style` (`--x`) са разрешени чрез [types/css.d.ts](../src/types/css.d.ts).

Преводите могат да съдържат само `<b>`, `<strong>`, `<em>`, `<i>`, `<code>`, `<pre>`, `<p>`, `<small>`, `<sub>`, `<sup>`, `<br>` и HTML entities. `rich()` ги превръща в елементи. Всеки друг таг е грешка, която тестовете хващат. Текстовите параметри на примитивите (`txt`, `box`, `cue` …) минават през `rich()` автоматично. В собствен JSX използвай `child(tx('ключ'))` само за ключове, които съдържат такава разметка.

Булевите стойности в JSX не се показват. Пиши `{String(flag)}`, когато стойността трябва да се вижда като текст.

Потребителски текст (бележки, асемблер, търсене) се показва като JSX текст или стойност на поле и никога не минава през `rich()`.

За нов симулатор следвай примера на [CacheLab.tsx](../src/features/cpu/CacheLab.tsx). Моделът [cache.ts](../src/models/cache.ts) приема числа и връща данни. Компонентът пази входовете локално и показва резултатите с JSX. Запазвай споделения напредък през [progress.ts](../src/store/progress.ts). [i18n.ts](../src/core/i18n.ts) използва ресурсите на i18next и запазва формата на полетата в двата речника.

[Tailwind CSS 4](../src/styles/tailwind.css) генерира класове от папките components, features и app. Използвай например flex, gap-1.5, bg-surface и rounded-card. Те следват общите настройки в theme.css. За локални правила виж [Home.module.css](../src/features/catalog/Home.module.css). Preflight е изключен, за да останат размерите на схемите предвидими.

## Проверки

Използвай Node.js 22.18 или по-нова версия. Скриптът за съдържание зарежда уроците (TS и TSX) през `runnerImport` на Vite.

- npm run typecheck проверява TypeScript без запис на файлове.
- npm run test:e2e компилира и пуска Playwright при ширини 390 и 1280 px. Инсталирай Chromium с npx playwright install chromium или задай BROWSER_CHANNEL=chrome за локален Chrome.

- `npm run dev` стартира локална разработка.
- `npm run format` форматира HTML, CSS, TypeScript, TSX, JavaScript и JSX в приложението. `npm run format:check` проверява без запис.
- `npm run check -- --strict` проверява съдържанието и ключовете и в двата езика.
- `npm test` проверява навигацията, шаблоните, стиловете, моделите и генерирания HTML на уроците.
- `npm run build` създава версията за публикуване в `dist`.

При промяна на дизайн провери и тесен екран, дълги заглавия и двете азбуки. Сравняването на HTML с еталон не измерва разположението на елементите в браузъра.
