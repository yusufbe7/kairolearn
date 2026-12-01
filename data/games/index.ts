import type { Course, LessonGame } from "@/types/learn";
import { flatLessons } from "@/lib/course-utils";
import { NODE_TYPESCRIPT_GAMES, REST_API_GAMES, NESTJS_GAMES } from "./01-03";
import { POSTGRESQL_GAMES, MONGODB_REDIS_GAMES, SECURITY_GAMES, MICROSERVICES_GAMES } from "./04-07";
import { TESTING_GAMES, DEVOPS_GAMES, INTEGRATIONS_GAMES, VUE_NUXT_GAMES, PRODUCTION_GAMES } from "./08-12";

/**
 * Har bir kursning o'yinlari dars tartibida.
 * Faqat server komponentlarda import qilinadi.
 */
export const GAMES_BY_COURSE: Record<string, LessonGame[]> = {
  "node-typescript": NODE_TYPESCRIPT_GAMES,
  "rest-api-design": REST_API_GAMES,
  nestjs: NESTJS_GAMES,
  "postgresql-orm": POSTGRESQL_GAMES,
  "mongodb-redis": MONGODB_REDIS_GAMES,
  "backend-security": SECURITY_GAMES,
  "microservices-messaging": MICROSERVICES_GAMES,
  "testing-quality": TESTING_GAMES,
  "docker-cicd-observability": DEVOPS_GAMES,
  "realtime-integrations": INTEGRATIONS_GAMES,
  "vue-nuxt": VUE_NUXT_GAMES,
  "production-engineering": PRODUCTION_GAMES,
};

export function gameFor(course: Course, lessonId: string): LessonGame | undefined {
  const index = flatLessons(course).findIndex((l) => l.id === lessonId);
  return index < 0 ? undefined : GAMES_BY_COURSE[course.slug]?.[index];
}
