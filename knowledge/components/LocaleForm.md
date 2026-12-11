---
title: LocaleForm
type: component
source: src/components/templates/LocaleForm/index.vue
source_hash: ad5d691a4ebc
tags: [component, locale, translations]
updated: 2026-12-11
---

# LocaleForm

Редактор переводов `form.fieldTranslations` по локалям выбранного проекта (основная локаль — только чтение, остальные — с флагом `disabled` «скрыть»).

## Что неочевидно

- **Пустая карточка вместо формы** (`BaseEmptyCard`, `disabled`), если нет `mainLocale` **или** нет массива `locales` у выбранного проекта (`userStore.getSelectedProject`). Раньше `mainLocale` молча падал в `'ru'`, а `locales` — в `[]`; теперь этого нет. Проект с `locales: []` и заданным `mainLocale` — по-прежнему форма с одной строкой основной локали.
- `mainLocale` всегда добавляется в `projectLocales`, даже если бэкенд не вернул её в `locales`; в списке она рендерится первой (`order-first`).
- **Watch мутирует `props.form`**: для каждого ключа `fieldTranslations` и каждой не-основной локали создаёт `{ value: '', disabled: false }`. Для основной локали записи в `fieldTranslations` нет — её значение читается из `form[key]` или `form.seo[key]`. Если не найдётся ни то, ни другое, `getValue` упадёт на `form.seo[key].value`.
- Локали, которые есть в `fieldTranslations`, но не в проекте, не рендерятся и не удаляются — уйдут на бэкенд как есть.
- В пустом состоянии слот `header-right` не выводится и `fieldTranslations` не трогается.
- Заголовок блока берётся из `locale.<type>.<fieldKey>`; для нового `type`/поля нужен ключ в `locales`, иначе в UI сырой ключ.

## Связанные

- [[BaseEmptyCard]] — заглушка пустого состояния
