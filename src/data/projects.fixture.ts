import type { Project } from "@/types/project";

const date = "2026-12-03T00:00:00Z";
const defaults = {
  description: null,
  cover_image: null,
  gallery: [],
  category: null,
  technologies: [],
  project_url: null,
  is_featured: false,
  status: "published",
  published_at: date,
  created_at: date,
  updated_at: date,
} satisfies Partial<Project>;

export const projectFixtures: readonly Project[] = [
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000001",
    title: "Контур",
    slug: "kontur",
    short_description: "Редакционный сайт о современной архитектуре и городской среде.",
    description:
      "Концепция цифрового журнала о городе. На первом плане крупная геометрия, спокойная типографика и свободное место для фотографий.\n\nСтраница статьи продолжает ритм каталога. В ней есть место для плана здания, коротких подписей и длинного текста.",
    cover_image: "/demo/works/kontur.svg",
    gallery: [
      { path: "/demo/works/kontur-article.svg", alt: "Макет статьи журнала с архитектурной схемой" },
      { path: "/demo/works/kontur-index.svg", alt: "Макет каталога журнала с сеткой материалов" },
    ],
    category: "Веб-дизайн",
    technologies: ["Figma", "CSS"],
    is_featured: true,
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000002",
    title: "Пульс",
    slug: "puls",
    short_description: "Интерфейс личного журнала тренировок с недельной сводкой.",
    cover_image: "/demo/works/puls.svg",
    category: "UI/UX",
    technologies: ["Figma"],
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000003",
    title: "Спектр",
    slug: "spektr",
    short_description: "Графическая серия плакатов для вымышленного фестиваля звука.",
    description: "Композиция строится на пересекающихся окружностях и контрасте холодной бумаги с ярким цветом.",
    cover_image: "/demo/works/spektr.svg",
    category: "Графический дизайн",
    technologies: ["Illustrator"],
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000004",
    title: "Линия берега",
    slug: "liniya-berega",
    short_description: "Концепция айдентики для небольшой прибрежной гостиницы.",
    cover_image: "/demo/works/bereg.svg",
    category: "Брендинг",
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000005",
    title: "Цифровой архив независимых изданий о городе и повседневной культуре",
    slug: "digital-archive",
    short_description:
      "Каталог вымышленных изданий с обложками и аннотациями. Длинные названия проверяют перенос в карточке, а расширенное описание показывает, как читать текст на узком экране.",
    description:
      "Архив объединяет коллекции по темам и помогает переходить от общего списка к отдельному изданию. В каталоге важны устойчивые размеры превью, читаемые подписи и предсказуемый порядок элементов.\n\nНа странице издания аннотация располагается рядом с основными сведениями, а обложка остаётся визуальной опорой. Разные длины заголовков и текстов позволяют оценить типографику на телефонах и широких экранах.\n\nВ демонстрации часть медиа намеренно отсутствует, как это бывает при подготовке материалов к публикации.",
    category: "Веб-дизайн",
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000006",
    title: "Субботняя мастерская",
    slug: "saturday-workshop",
    short_description: "Визуальная концепция афиши для открытых занятий.",
    cover_image: "/demo/works/workshop.svg",
  },
  {
    ...defaults,
    id: "00000000-0000-4000-8000-000000000007",
    title: "Черновой макет",
    slug: "draft-study",
    short_description: "Служебная запись для проверки публичной выборки.",
    category: "Черновая категория",
    status: "draft",
    published_at: null,
  },
];
