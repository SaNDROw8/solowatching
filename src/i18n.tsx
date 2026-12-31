import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MediaStatus, MediaType } from './media'

export type Language = 'en' | 'ru'
export type CountNoun = 'titles' | MediaType

const STORAGE_KEY = 'solowatching:language'

export const LANGUAGE_OPTIONS: readonly { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ru', label: 'Русский' },
]

const EN_TYPES: Record<MediaType, string> = { movie: 'Movie', series: 'TV Series', anime: 'Anime' }
const RU_TYPES: Record<MediaType, string> = { movie: 'Фильм', series: 'Сериал', anime: 'Аниме' }

const EN_STATUSES: Record<MediaStatus, string> = {
  planned: 'Planned',
  watching: 'Watching',
  completed: 'Completed',
  'on-hold': 'On Hold',
  dropped: 'Dropped',
}
const RU_STATUSES: Record<MediaStatus, string> = {
  planned: 'Запланировано',
  watching: 'Смотрю',
  completed: 'Завершено',
  'on-hold': 'Отложено',
  dropped: 'Брошено',
}

const EN_NOUNS: Record<CountNoun, [string, string]> = {
  titles: ['title', 'titles'],
  movie: ['movie', 'movies'],
  series: ['series', 'series'],
  anime: ['anime', 'anime'],
}

function enCount(noun: CountNoun, n: number): string {
  return `${n} ${EN_NOUNS[noun][n === 1 ? 0 : 1]}`
}

const RU_NOUNS: Record<CountNoun, [string, string, string]> = {
  titles: ['тайтл', 'тайтла', 'тайтлов'],
  movie: ['фильм', 'фильма', 'фильмов'],
  series: ['сериал', 'сериала', 'сериалов'],
  anime: ['аниме', 'аниме', 'аниме'],
}
const RU_GENITIVE: Record<CountNoun, string> = {
  titles: 'тайтлов',
  movie: 'фильмов',
  series: 'сериалов',
  anime: 'аниме',
}
const RU_ACCUSATIVE: Record<CountNoun, string> = {
  titles: 'тайтлы',
  movie: 'фильмы',
  series: 'сериалы',
  anime: 'аниме',
}

function ruPlural(n: number, [one, few, many]: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function ruCount(noun: CountNoun, n: number): string {
  return `${n} ${ruPlural(n, RU_NOUNS[noun])}`
}

const en = {
  meta: {
    description: 'SoloWatching — your personal tracker for movies, TV series, and anime.',
  },
  language: {
    label: 'Language',
    switchLabel: 'Choose interface language',
  },
  nav: {
    dashboard: { label: 'Dashboard', description: 'An overview of everything you watch.' },
    library: { label: 'Library', description: 'Every title you track, in one place.' },
    favorites: { label: 'Favorites', description: 'The titles you love most.' },
    reading: { label: 'Reading', description: 'Books and manga you read.' },
    statistics: { label: 'Statistics', description: 'Insights into your watching habits.' },
    settings: { label: 'Settings', description: 'Preferences for your SoloWatching app.' },
  },
  types: EN_TYPES,
  statuses: EN_STATUSES,
  common: {
    all: 'All',
    addTitle: 'Add title',
    addATitle: 'Add a title',
    openLibrary: 'Open Library',
    viewAll: 'View all',
    close: 'Close',
    cancel: 'Cancel',
    optional: 'optional',
    favorite: 'Favorite',
    editAria: (title: string) => `Edit ${title}`,
    posterAlt: (title: string) => `Poster for ${title}`,
    episodeShort: 'Ep',
    loadingLibrary: 'Loading your library…',
    loading: 'Loading…',
    libraryError:
      "Your library couldn't be opened in this browser. SoloWatching stores titles in the browser's local database (IndexedDB), which may be turned off — for example in some private browsing modes.",
    count: enCount,
    noun: (noun: CountNoun, n: number) => EN_NOUNS[noun][n === 1 ? 0 : 1],
  },
  header: {
    openNavigation: 'Open navigation',
    searchLabel: 'Search your library',
    searchPlaceholder: 'Search titles…',
  },
  sidebar: {
    closeNavigation: 'Close navigation',
    mainNavigation: 'Main navigation',
    storedLocally: 'Stored locally in this browser.',
  },
  dashboard: {
    welcomeTitle: 'Welcome back',
    welcomeText: (empty: boolean): string =>
      empty
        ? 'Add your first movie, series, or anime to start building your watchlist.'
        : 'Pick up where you left off and see what you added recently.',
    overviewAria: 'Library overview',
    statsTitle: 'Library at a glance',
    stats: {
      total: { label: 'Total titles', hint: 'Across movies, series & anime' },
      completed: { label: 'Completed', hint: 'Finished from start to end' },
      watching: { label: 'Watching', hint: 'Currently in progress' },
      planned: { label: 'Planned', hint: 'Saved for later' },
    },
    continueWatching: 'Continue watching',
    recentlyAdded: 'Recently added',
    libraryEmptyTitle: 'Your library is empty',
    libraryEmptyDescription: 'Add a movie, series, or anime and it will show up here.',
    favorites: 'Favorites',
    favoritesEmptyTitle: 'No favorites yet',
    favoritesEmptyDescription: 'Mark a title as a favorite to keep it close at hand.',
  },
  library: {
    typeLabels: { movie: 'Movies', series: 'TV Series', anime: 'Anime' },
    filterCategory: 'Filter by category',
    filterStatus: 'Filter by status',
    viewLabel: 'Library view',
    viewGrid: 'Posters',
    viewList: 'List',
    columns: {
      title: 'Title',
      progress: 'Progress',
      status: 'Status',
      rating: 'Rating',
    },
    noResults: (query: string) => `No results for “${query}”`,
    searchEmpty: (noun: CountNoun) =>
      `You haven't added any ${EN_NOUNS[noun][1]} yet, so there's nothing to search.`,
    searchNoMatch: (noun: CountNoun, status?: MediaStatus) =>
      status
        ? `None of your ${status.toLowerCase()} ${EN_NOUNS[noun][1]} match that title.`
        : `None of your ${EN_NOUNS[noun][1]} match that title.`,
    emptySectionTitle: (noun: CountNoun) => `No ${EN_NOUNS[noun][1]} yet`,
    emptySectionDescription: (noun: CountNoun) =>
      `Add the ${EN_NOUNS[noun][1]} you've watched, are watching, or plan to watch. You enter the details yourself, and everything stays in this browser.`,
    emptyFilterTitle: (noun: CountNoun, status: MediaStatus) =>
      `No ${status.toLowerCase()} ${EN_NOUNS[noun][1]}`,
    emptyFilterDescription: (noun: CountNoun, status: MediaStatus) =>
      `None of your ${EN_NOUNS[noun][1]} are marked as ${status.toLowerCase()} right now.`,
  },
  favorites: {
    emptyTitle: 'No favorites yet',
    emptyDescription:
      'Titles you mark as favorites — movies, series, or anime — will be collected here. Open a title and tick “Mark as favorite”.',
  },
  reading: {
    inDevelopmentTitle: 'In development',
    inDevelopmentDescription:
      'Books and manga tracking is still being built. It will appear here in a future update.',
  },
  statistics: {
    inDevelopmentTitle: 'In development',
    inDevelopmentDescription:
      'Statistics are still being built. Charts and insights about your library will appear here in a future update.',
  },
  settings: {
    categoriesLabel: 'Settings categories',
    appearance: 'Appearance',
    library: 'Library',
    language: {
      label: 'Language',
      description: 'Language used across the SoloWatching interface.',
    },
    theme: {
      label: 'Theme',
      description: 'SoloWatching uses a dark interface.',
      value: 'Dark',
    },
    newYear: {
      label: 'New Year theme',
      description: 'Temporary festive look with a winter-night palette and rare falling snowflakes.',
      toggleLabel: 'New Year theme',
    },
    accent: {
      label: 'Accent color',
      description: 'Highlight color used across the app.',
      value: 'Indigo',
      newYearValue: 'Red',
    },
    dataAndStorage: 'Data & storage',
    storageLocation: {
      label: 'Storage location',
      description:
        'Titles and posters are saved in this browser, on this device. Closing the browser keeps them.',
      value: 'This browser',
    },
    persistentStorage: {
      label: 'Persistent storage',
      protect: 'Protect library',
      requesting: 'Requesting…',
      declined:
        'The browser declined persistent storage. Your library is still saved in this browser, but clearing site data or low disk space may remove it.',
      states: {
        checking: {
          label: 'Checking…',
          description: 'Checking how this browser stores your library.',
        },
        persistent: {
          label: 'Protected',
          description:
            'Your library is saved permanently in this browser and will not be cleared automatically to free up space.',
        },
        'best-effort': {
          label: 'Best-effort',
          description:
            'Your library is saved and stays after closing the browser, but the browser may clear it if device storage runs low.',
        },
        unsupported: {
          label: 'Not supported',
          description:
            'This browser does not offer persistent storage. Your library is still saved in this browser, but clearing site data will remove it.',
        },
      },
    },
    backup: {
      label: 'Backup',
      description:
        'Download a JSON backup of your titles, progress, ratings, notes and posters, or import one to restore your library.',
      empty: 'Empty',
      download: 'Download backup',
      preparing: 'Preparing…',
      downloadDisabledHint: 'Add titles to your library before downloading a backup.',
      import: 'Import backup',
      importing: 'Importing…',
      downloaded: (filename: string) => `Backup downloaded as ${filename}.`,
      imported: (count: number, filename: string) =>
        `Imported ${enCount('titles', count)} from ${filename}.`,
      confirmReplace: (current: number, incoming: number, filename: string) =>
        `Replace your current library (${enCount('titles', current)}) with ${enCount('titles', incoming)} from "${filename}"?`,
      emptyBackupError: 'This backup does not contain any titles.',
      createError: 'The backup could not be created.',
      importError: 'The backup could not be imported.',
      errors: {
        invalidJson: "This file isn't valid JSON.",
        notBackup: "This file isn't a SoloWatching backup.",
        unsupportedVersion: 'This backup version is not supported.',
        invalidEntry: (index: number) => `Backup entry ${index} is invalid.`,
        invalidPoster: 'The poster image in the backup is invalid.',
        unreadablePoster: 'Could not read the poster image.',
      },
    },
    clearLibrary: {
      label: 'Clear library',
      description:
        'Remove every title, poster and note from this browser. This action cannot be undone — download a backup first if you want to keep your library.',
      action: 'Clear library',
      clearing: 'Clearing…',
      confirm: (count: number) =>
        `Permanently delete your entire library (${enCount('titles', count)}) and all its posters from this browser? This can’t be undone.`,
      cleared: 'Your library has been cleared.',
      error: 'Could not clear the library. Please try again.',
    },
    shikimori: {
      label: 'Import from Shikimori',
      description:
        'Import your anime list by Shikimori nickname or profile link. New titles are added, earlier imports are updated, and your movies, TV series, favorites and notes stay as they are.',
      placeholder: 'Nickname or profile link',
      inputLabel: 'Shikimori nickname or profile link',
      import: 'Import',
      importing: 'Importing…',
      loadingList: 'Loading your Shikimori list…',
      loadingPosters: (done: number, total: number) => `Loading posters (${done} of ${total})…`,
      imported: (total: number, added: number, updated: number, skipped: number) =>
        `Imported ${enCount('anime', total)}: ${added} added, ${updated} updated${
          skipped > 0 ? `, ${skipped} already in your library` : ''
        }.`,
      errors: {
        invalidProfile: 'Enter a Shikimori nickname or a link to your profile.',
        notFound: 'Shikimori profile not found. Check the nickname or link.',
        empty: 'There are no anime in this Shikimori profile.',
        network: 'Couldn’t reach Shikimori. Check your connection and try again.',
        invalidResponse: 'Shikimori returned an unexpected response. Try again later.',
        saveFailed: 'Your changes could not be saved in this browser. Please try again.',
      },
    },
    hdPosters: {
      label: 'HD posters',
      description:
        'Download posters in higher resolution when the source has them: larger Wikipedia images and original Shikimori artwork. Existing posters stay as they are.',
      toggleLabel: 'HD posters',
    },
    posters: {
      label: 'Posters',
      description:
        'Automatically load posters for titles that don’t have one. Anime imported from Shikimori use their Shikimori poster; other titles are searched by name.',
      missing: (count: number) => `${enCount('titles', count)} without a poster`,
      empty: 'No titles yet',
      allSet: 'All posters loaded',
      load: 'Load missing posters',
      loading: 'Loading posters…',
      progress: (done: number, total: number) => `Loading posters (${done} of ${total})…`,
      done: (found: number, failed: number) =>
        found === 0
          ? 'No posters could be loaded. Check your connection and try again.'
          : failed > 0
            ? `Loaded posters for ${enCount('titles', found)}; ${failed} still without a poster.`
            : `Loaded posters for ${enCount('titles', found)}.`,
      error: 'Couldn’t save the loaded posters in this browser. Please try again.',
    },
    about: 'About',
    version: {
      label: 'Version',
      description: 'SoloWatching personal media tracker.',
      value: '0.2.0',
    },
    account: {
      label: 'Account',
      description: 'No sign-up needed — SoloWatching is just for you.',
      value: 'Not required',
    },
    github: {
      label: 'GitHub',
      description: 'Source code and project updates on GitHub.',
      action: 'Open on GitHub',
    },
  },
  form: {
    addTitle: 'Add a title',
    editTitle: 'Edit title',
    poster: {
      change: 'Change poster',
      choose: 'Choose poster',
      changeAria: 'Change poster',
      chooseAria: 'Choose a poster image from your computer',
      remove: 'Remove poster',
      untitled: 'this title',
      searching: 'Searching for a poster…',
      fromSource: (source: string) => `Poster from ${source}`,
      notFound: 'No poster found.',
      lookupError: 'Couldn’t load a poster. Check your connection.',
      fromComputer: 'Poster from your computer.',
      optional: 'Optional. An image from your computer.',
      notImage: 'Please choose an image file for the poster.',
      tooLarge: 'That image is larger than 10 MB. Please choose a smaller file.',
    },
    fields: {
      title: 'Title',
      titlePlaceholder: 'e.g. The title you watched',
      category: 'Category',
      status: 'Status',
      year: 'Year',
      yearPlaceholder: 'YYYY',
      rating: 'Your rating',
      notRated: 'Not rated',
      episodesWatched: 'Episodes watched',
      totalEpisodes: 'Total episodes',
      totalEpisodesPlaceholder: 'Unknown',
      notes: 'Notes',
      notesPlaceholder: 'Anything you want to remember',
      favorite: 'Mark as favorite',
    },
    errors: {
      titleRequired: 'Please enter a title.',
      yearRange: (max: number) => `Year must be a whole number between 1870 and ${max}.`,
      episodesWatched: 'Episodes watched must be a whole number of 0 or more.',
      totalEpisodes: 'Total episodes must be a whole number of 1 or more.',
      watchedMoreThanTotal: 'Episodes watched cannot be more than the total number of episodes.',
      saveFailed: 'Your changes could not be saved in this browser. Please try again.',
      deleteFailed: 'This title could not be removed. Please try again.',
    },
    deleteConfirm: (title: string) =>
      `Remove “${title}” from your library? This can't be undone.`,
    remove: 'Remove title',
    saveChanges: 'Save changes',
    addToLibrary: 'Add to library',
  },
}

export type Messages = typeof en

const ru: Messages = {
  meta: {
    description: 'SoloWatching — личный трекер фильмов, сериалов и аниме.',
  },
  language: {
    label: 'Язык',
    switchLabel: 'Выберите язык интерфейса',
  },
  nav: {
    dashboard: { label: 'Обзор', description: 'Кратко о всём, что вы смотрите.' },
    library: { label: 'Библиотека', description: 'Все ваши тайтлы в одном месте.' },
    favorites: { label: 'Избранное', description: 'Тайтлы, которые вы любите больше всего.' },
    reading: { label: 'Чтение', description: 'Книги и манга, которые вы читаете.' },
    statistics: { label: 'Статистика', description: 'Аналитика ваших просмотров.' },
    settings: { label: 'Настройки', description: 'Параметры приложения SoloWatching.' },
  },
  types: RU_TYPES,
  statuses: RU_STATUSES,
  common: {
    all: 'Все',
    addTitle: 'Добавить тайтл',
    addATitle: 'Добавить тайтл',
    openLibrary: 'Открыть библиотеку',
    viewAll: 'Все',
    close: 'Закрыть',
    cancel: 'Отмена',
    optional: 'необязательно',
    favorite: 'Избранное',
    editAria: (title: string) => `Редактировать ${title}`,
    posterAlt: (title: string) => `Обложка: ${title}`,
    episodeShort: 'Эп.',
    loadingLibrary: 'Загружаем вашу библиотеку…',
    loading: 'Загрузка…',
    libraryError:
      'Не удалось открыть вашу библиотеку в этом браузере. SoloWatching хранит тайтлы в локальной базе данных браузера (IndexedDB), которая может быть отключена — например, в некоторых режимах приватного просмотра.',
    count: ruCount,
    noun: (noun: CountNoun, n: number) => ruPlural(n, RU_NOUNS[noun]),
  },
  header: {
    openNavigation: 'Открыть навигацию',
    searchLabel: 'Поиск по библиотеке',
    searchPlaceholder: 'Поиск по названиям…',
  },
  sidebar: {
    closeNavigation: 'Закрыть навигацию',
    mainNavigation: 'Основная навигация',
    storedLocally: 'Хранится локально в этом браузере.',
  },
  dashboard: {
    welcomeTitle: 'С возвращением',
    welcomeText: (empty: boolean) =>
      empty
        ? 'Добавьте первый фильм, сериал или аниме, чтобы начать собирать свой список просмотра.'
        : 'Продолжайте с того места, где остановились, и посмотрите, что вы добавили недавно.',
    overviewAria: 'Обзор библиотеки',
    statsTitle: 'Библиотека в цифрах',
    stats: {
      total: { label: 'Всего тайтлов', hint: 'Фильмы, сериалы и аниме' },
      completed: { label: 'Завершено', hint: 'Пройдено от начала до конца' },
      watching: { label: 'Смотрю', hint: 'Сейчас в процессе' },
      planned: { label: 'Запланировано', hint: 'Отложено на потом' },
    },
    continueWatching: 'Продолжить просмотр',
    recentlyAdded: 'Недавно добавленные',
    libraryEmptyTitle: 'Ваша библиотека пуста',
    libraryEmptyDescription: 'Добавьте фильм, сериал или аниме — и они появятся здесь.',
    favorites: 'Избранное',
    favoritesEmptyTitle: 'Пока нет избранного',
    favoritesEmptyDescription: 'Отметьте тайтл как избранный, чтобы он всегда был под рукой.',
  },
  library: {
    typeLabels: { movie: 'Фильмы', series: 'Сериалы', anime: 'Аниме' },
    filterCategory: 'Фильтр по категории',
    filterStatus: 'Фильтр по статусу',
    viewLabel: 'Вид библиотеки',
    viewGrid: 'Обложки',
    viewList: 'Список',
    columns: {
      title: 'Название',
      progress: 'Прогресс',
      status: 'Статус',
      rating: 'Оценка',
    },
    noResults: (query: string) => `Ничего не найдено по запросу «${query}»`,
    searchEmpty: (noun: CountNoun) => `У вас пока нет ${RU_GENITIVE[noun]}, поэтому искать нечего.`,
    searchNoMatch: (noun: CountNoun, status?: MediaStatus) =>
      status
        ? `Среди ваших ${RU_GENITIVE[noun]} нет совпадений по названию со статусом «${RU_STATUSES[status]}».`
        : `Среди ваших ${RU_GENITIVE[noun]} нет совпадений по названию.`,
    emptySectionTitle: (noun: CountNoun) => `Пока нет ${RU_GENITIVE[noun]}`,
    emptySectionDescription: (noun: CountNoun) =>
      `Добавьте ${RU_ACCUSATIVE[noun]} — то, что вы смотрели, смотрите или планируете посмотреть. Вы вводите данные сами, и всё остаётся в этом браузере.`,
    emptyFilterTitle: (noun: CountNoun, status: MediaStatus) =>
      `Нет ${RU_GENITIVE[noun]} со статусом «${RU_STATUSES[status]}»`,
    emptyFilterDescription: (noun: CountNoun, status: MediaStatus) =>
      `Сейчас среди ваших ${RU_GENITIVE[noun]} нет записей со статусом «${RU_STATUSES[status]}».`,
  },
  favorites: {
    emptyTitle: 'Пока нет избранного',
    emptyDescription:
      'Тайтлы, которые вы отметите как избранные — фильмы, сериалы или аниме — появятся здесь. Откройте тайтл и установите флажок «В избранное».',
  },
  reading: {
    inDevelopmentTitle: 'В разработке',
    inDevelopmentDescription:
      'Раздел книг и манги пока в разработке. Он появится здесь в одном из следующих обновлений.',
  },
  statistics: {
    inDevelopmentTitle: 'В разработке',
    inDevelopmentDescription:
      'Статистика пока в разработке. Графики и аналитика вашей библиотеки появятся здесь в одном из следующих обновлений.',
  },
  settings: {
    categoriesLabel: 'Разделы настроек',
    appearance: 'Оформление',
    library: 'Библиотека',
    language: {
      label: 'Язык',
      description: 'Язык интерфейса SoloWatching.',
    },
    theme: {
      label: 'Тема',
      description: 'SoloWatching использует тёмный интерфейс.',
      value: 'Тёмная',
    },
    newYear: {
      label: 'Новогоднее оформление',
      description: 'Временный праздничный вид: зимняя палитра и редкие падающие снежинки.',
      toggleLabel: 'Новогоднее оформление',
    },
    accent: {
      label: 'Акцентный цвет',
      description: 'Цвет выделения по всему приложению.',
      value: 'Индиго',
      newYearValue: 'Красный',
    },
    dataAndStorage: 'Данные и хранилище',
    storageLocation: {
      label: 'Расположение хранилища',
      description:
        'Тайтлы и обложки сохраняются в этом браузере, на этом устройстве. После закрытия браузера они остаются.',
      value: 'Этот браузер',
    },
    persistentStorage: {
      label: 'Постоянное хранилище',
      protect: 'Защитить библиотеку',
      requesting: 'Запрос…',
      declined:
        'Браузер отклонил постоянное хранилище. Библиотека всё равно сохраняется в браузере, но очистка данных сайта или нехватка места на диске могут её удалить.',
      states: {
        checking: {
          label: 'Проверка…',
          description: 'Проверяем, как этот браузер хранит вашу библиотеку.',
        },
        persistent: {
          label: 'Защищено',
          description:
            'Библиотека постоянно хранится в этом браузере и не будет автоматически удалена для освобождения места.',
        },
        'best-effort': {
          label: 'Обычное',
          description:
            'Библиотека сохраняется и остаётся после закрытия браузера, но браузер может удалить её, если на устройстве не хватает места.',
        },
        unsupported: {
          label: 'Не поддерживается',
          description:
            'Этот браузер не поддерживает постоянное хранилище. Библиотека всё равно сохраняется в браузере, но очистка данных сайта удалит её.',
        },
      },
    },
    backup: {
      label: 'Резервная копия',
      description:
        'Скачайте JSON-файл со всеми тайтлами, прогрессом, оценками, заметками и обложками или импортируйте его, чтобы восстановить библиотеку.',
      empty: 'Пусто',
      download: 'Скачать копию',
      preparing: 'Подготовка…',
      downloadDisabledHint: 'Добавьте тайтлы в библиотеку, прежде чем скачивать резервную копию.',
      import: 'Импортировать копию',
      importing: 'Импорт…',
      downloaded: (filename: string) => `Резервная копия скачана: ${filename}.`,
      imported: (count: number, filename: string) =>
        `Импортировано ${ruCount('titles', count)} из файла ${filename}.`,
      confirmReplace: (current: number, incoming: number, filename: string) =>
        `Заменить текущую библиотеку (${ruCount('titles', current)}) на ${ruCount('titles', incoming)} из файла «${filename}»?`,
      emptyBackupError: 'В этой резервной копии нет ни одного тайтла.',
      createError: 'Не удалось создать резервную копию.',
      importError: 'Не удалось импортировать резервную копию.',
      errors: {
        invalidJson: 'Файл не является корректным JSON.',
        notBackup: 'Этот файл не является резервной копией SoloWatching.',
        unsupportedVersion: 'Эта версия резервной копии не поддерживается.',
        invalidEntry: (index: number) => `Запись ${index} в резервной копии повреждена.`,
        invalidPoster: 'Изображение обложки в резервной копии повреждено.',
        unreadablePoster: 'Не удалось прочитать изображение обложки.',
      },
    },
    clearLibrary: {
      label: 'Очистить библиотеку',
      description:
        'Удалить все тайтлы, обложки и заметки из этого браузера. Это действие нельзя отменить — сначала скачайте резервную копию, если хотите сохранить библиотеку.',
      action: 'Очистить библиотеку',
      clearing: 'Очищаем…',
      confirm: (count: number) =>
        `Полностью удалить всю библиотеку (${ruCount('titles', count)}) и все обложки из этого браузера? Это действие нельзя отменить.`,
      cleared: 'Библиотека очищена.',
      error: 'Не удалось очистить библиотеку. Попробуйте ещё раз.',
    },
    shikimori: {
      label: 'Импорт из Shikimori',
      description:
        'Импортируйте список аниме по нику или ссылке на профиль Shikimori. Новые тайтлы добавятся, ранее импортированные обновятся, а фильмы, сериалы, избранное и заметки сохранятся.',
      placeholder: 'Ник или ссылка на профиль',
      inputLabel: 'Ник или ссылка на профиль Shikimori',
      import: 'Импортировать',
      importing: 'Импорт…',
      loadingList: 'Загружаем список из Shikimori…',
      loadingPosters: (done: number, total: number) => `Загружаем обложки (${done} из ${total})…`,
      imported: (total: number, added: number, updated: number, skipped: number) =>
        `Импортировано ${ruCount('anime', total)}: добавлено ${added}, обновлено ${updated}${
          skipped > 0 ? `, уже было в библиотеке ${skipped}` : ''
        }.`,
      errors: {
        invalidProfile: 'Укажите ник Shikimori или ссылку на профиль.',
        notFound: 'Профиль Shikimori не найден. Проверьте ник или ссылку.',
        empty: 'В этом профиле Shikimori нет аниме.',
        network: 'Не удалось связаться с Shikimori. Проверьте подключение и попробуйте ещё раз.',
        invalidResponse: 'Shikimori вернул неожиданный ответ. Попробуйте позже.',
        saveFailed: 'Не удалось сохранить изменения в этом браузере. Попробуйте ещё раз.',
      },
    },
    hdPosters: {
      label: 'Обложки в HD',
      description:
        'Загружать обложки в более высоком разрешении, когда источник это позволяет: увеличенные изображения Wikipedia и оригиналы Shikimori. Уже загруженные обложки не изменяются.',
      toggleLabel: 'Обложки в HD',
    },
    posters: {
      label: 'Обложки',
      description:
        'Автоматически загружайте обложки для тайтлов, у которых их нет. Для аниме из Shikimori используется обложка Shikimori, остальные ищутся по названию.',
      missing: (count: number) => `Без обложки: ${ruCount('titles', count)}`,
      empty: 'Пока нет тайтлов',
      allSet: 'Все обложки загружены',
      load: 'Загрузить обложки',
      loading: 'Загружаем обложки…',
      progress: (done: number, total: number) => `Загружаем обложки (${done} из ${total})…`,
      done: (found: number, failed: number) =>
        found === 0
          ? 'Не удалось загрузить обложки. Проверьте подключение и попробуйте ещё раз.'
          : `Загружено обложек: ${found}${failed > 0 ? `, ещё без обложки: ${failed}` : ''}.`,
      error: 'Не удалось сохранить загруженные обложки в этом браузере. Попробуйте ещё раз.',
    },
    about: 'О приложении',
    version: {
      label: 'Версия',
      description: 'SoloWatching — личный трекер просмотров.',
      value: '0.2.0',
    },
    account: {
      label: 'Аккаунт',
      description: 'Регистрация не нужна — SoloWatching только для вас.',
      value: 'Не требуется',
    },
    github: {
      label: 'GitHub',
      description: 'Исходный код и обновления проекта на GitHub.',
      action: 'Открыть на GitHub',
    },
  },
  form: {
    addTitle: 'Добавить тайтл',
    editTitle: 'Редактировать тайтл',
    poster: {
      change: 'Изменить обложку',
      choose: 'Выбрать обложку',
      changeAria: 'Изменить обложку',
      chooseAria: 'Выбрать изображение обложки на компьютере',
      remove: 'Убрать обложку',
      untitled: 'этот тайтл',
      searching: 'Ищем обложку…',
      fromSource: (source: string) => `Обложка из ${source}`,
      notFound: 'Обложка не найдена.',
      lookupError: 'Не удалось загрузить обложку. Проверьте подключение к интернету.',
      fromComputer: 'Обложка с вашего компьютера.',
      optional: 'Необязательно. Изображение с вашего компьютера.',
      notImage: 'Выберите файл изображения для обложки.',
      tooLarge: 'Это изображение больше 10 МБ. Выберите файл поменьше.',
    },
    fields: {
      title: 'Название',
      titlePlaceholder: 'Например, фильм, который вы посмотрели',
      category: 'Категория',
      status: 'Статус',
      year: 'Год',
      yearPlaceholder: 'ГГГГ',
      rating: 'Ваша оценка',
      notRated: 'Без оценки',
      episodesWatched: 'Просмотрено серий',
      totalEpisodes: 'Всего серий',
      totalEpisodesPlaceholder: 'Неизвестно',
      notes: 'Заметки',
      notesPlaceholder: 'Всё, что хотите запомнить',
      favorite: 'В избранное',
    },
    errors: {
      titleRequired: 'Введите название.',
      yearRange: (max: number) => `Год должен быть целым числом от 1870 до ${max}.`,
      episodesWatched: 'Количество просмотренных серий должно быть целым числом от 0.',
      totalEpisodes: 'Общее количество серий должно быть целым числом от 1.',
      watchedMoreThanTotal: 'Просмотренных серий не может быть больше общего количества.',
      saveFailed: 'Не удалось сохранить изменения в этом браузере. Попробуйте ещё раз.',
      deleteFailed: 'Не удалось удалить тайтл. Попробуйте ещё раз.',
    },
    deleteConfirm: (title: string) =>
      `Удалить «${title}» из библиотеки? Это действие нельзя отменить.`,
    remove: 'Удалить тайтл',
    saveChanges: 'Сохранить изменения',
    addToLibrary: 'Добавить в библиотеку',
  },
}

const MESSAGES: Record<Language, Messages> = { en, ru }

function detectLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ru') return saved
  } catch {
    // localStorage may be unavailable (for example in some private modes)
  }
  const browserLanguage = navigator.languages?.[0] ?? navigator.language
  return browserLanguage?.toLowerCase().startsWith('ru') ? 'ru' : 'en'
}

interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  m: Messages
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectLanguage)
  const setLanguage = useCallback((next: Language) => setLanguageState(next), [])

  useEffect(() => {
    const m = MESSAGES[language]
    document.documentElement.lang = language
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.meta.description)
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Language still applies for this session when storage is unavailable
    }
  }, [language])

  const value = useMemo<I18nContextValue>(
    () => ({ language, setLanguage, m: MESSAGES[language] }),
    [language, setLanguage],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside LanguageProvider')
  return context
}
