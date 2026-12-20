# Работа по Hardware Lab

## Откъде да започна

| Какво променям | Къде работя |
| --- | --- |
| Цветове, шрифтове, размери и форма | [theme.css](../src/styles/theme.css) |
| Ред на общите стилове | [styles/index.css](../src/styles/index.css) |
| Каталог и списък с уроци | [home.js](../src/app/home.js), [home.html](../src/templates/home.html), [topic-card.html](../src/templates/topic-card.html), [lesson-link.html](../src/templates/lesson-link.html) |
| Навигация в урок, прогрес, справочник | [lesson.html](../src/templates/lesson.html), [shell.js](../src/engines/shared/shell.js), [layout](../src/styles/layout/) |
| Разгъваема теория | [study.html](../src/templates/study.html), [study.js](../src/app/study.js), [study.css](../src/styles/components/study.css) |
| Подредба и адреси на модулите | [registry.js](../src/lessons/registry.js), [router.js](../src/app/router.js) |
| Преводи | [bg](../src/content/bg/) и [en](../src/content/en/) със същите ключове |
| Запазване на напредък и бележки | [storage.js](../src/core/storage.js) |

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

Контактите, битовете, формата на сигналите и други части на схемите могат да имат собствена геометрия и палитра. Общите настройки управляват интерфейса. Цветовете на SVG елементите се задават и в [drawing.js](../src/engines/shared/drawing.js) и в конкретните уроци.

## Как се отваря урок

1. [main.js](../src/main.js) чете адреса, избира езика и унищожава предишния изглед при смяна на модул. В същия модул извиква `engine.go()`.
2. [styles.js](../src/app/styles.js) избира допълненията към общия CSS. Общите стилове се зареждат веднъж. В края на `head` стои само един блок `#engine-css`. Базовите лаборатории го оставят празен. Подробните лаборатории добавят `engines/common.css` и `logic-board.css`. Симулациите и каталогът използват `engines/common.css` и [sim.css](../src/styles/sim.css).
3. [open.js](../src/app/open.js) подготвя съдържанието и избира механизма за урока. Двата механизма използват общия шаблон `lesson.html`. Идентификаторите в него са връзката с функциите за обновяване на отделните секции.
4. [lab/engine.js](../src/engines/lab/engine.js) управлява интерактивни сцени със стъпки, таймер и въпроси. [lab/kit.js](../src/engines/lab/kit.js) предоставя контролите и регистрира уроците. `kit.bind` подава актуалното състояние при смяна или нулиране на урок.
5. [sim/engine.js](../src/engines/sim/engine.js) управлява моделите с параметри, прогноза и задача. [machine.js](../src/engines/sim/machine.js) изпълнява програмите на 8-битовия компютър и връща поредица от състояния без пряк достъп до DOM.

## Пример за промяна на урок

За адрес `#/bg/cpu/branch-prediction` отвори [branch-prediction.js](../src/lessons/cpu/branch-prediction.js). В [cpu/index.js](../src/lessons/cpu/index.js) се виждат редът на регистрация, справочникът и списъкът `define.slugs`. При пренареждане поддържай еднакъв ред на извикванията и адресите.

CPU, RAM, SSD, GPU и дисплей имат по пет индивидуални файла с интерактивни сцени. Допълнителните експерименти използват `models.js` за съответния модул и [experiments.js](../src/lessons/experiments.js) за общия изглед. Другите модули пазят определенията си в собствен `index.js`.

Vite зарежда HTML шаблоните с `?raw`. [renderTemplate](../src/app/template.js) екранира стойностите в `{{name}}`. Използвай двойни кавички за HTML атрибутите. `{{{html}}}` е само за вече подготвена маркировка от компоненти. Не подавай директно потребителски текст или бележки там.

## Проверки

- `npm run dev` стартира локална разработка.
- `npm run format` форматира HTML, CSS и JavaScript в приложението. `npm run format:check` проверява без запис.
- `npm run check -- --strict` проверява съдържанието и ключовете и в двата езика.
- `npm test` проверява навигацията, шаблоните, стиловете, моделите и генерирания HTML на уроците.
- `npm run build` създава версията за публикуване в `dist`.

При промяна на дизайн провери и тесен екран, дълги заглавия и двете азбуки. Сравняването на HTML с еталон не измерва разположението на елементите в браузъра.
