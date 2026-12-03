import type { Database } from "@/lib/supabase/database.types";

export const skillCategories = {
  primary_language: "Основные языки",
  other_language: "Другие языки",
  frontend: "Frontend",
  backend: "Backend",
  framework: "Фреймворки",
  library: "Библиотеки",
  database: "Базы данных",
  infrastructure: "Инфраструктура",
  design: "Дизайн",
  development_tool: "Инструменты разработки",
  operating_system: "Операционные системы",
  environment: "Рабочая среда",
  other: "Другое",
} satisfies Record<Database["public"]["Enums"]["about_skill_category"], string>;

export const workTypes = {
  remote: "Удалённая работа",
  office: "Офис",
  hybrid: "Гибрид",
  freelance: "Фриланс",
  independent: "Самостоятельный проект",
  other: "Другой формат",
} satisfies Record<Database["public"]["Enums"]["about_work_type"], string>;
