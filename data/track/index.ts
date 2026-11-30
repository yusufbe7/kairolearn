import { NODE_TYPESCRIPT } from "./01-node-typescript";
import { REST_API } from "./02-rest-api";
import { NESTJS } from "./03-nestjs";
import { POSTGRESQL } from "./04-postgresql";
import { MONGODB_REDIS } from "./05-mongodb-redis";
import { SECURITY } from "./06-security";
import { MICROSERVICES } from "./07-microservices";
import { TESTING } from "./08-testing";
import { DEVOPS } from "./09-devops";
import { INTEGRATIONS } from "./10-integrations";
import { VUE_NUXT } from "./11-vue-nuxt";
import { PRODUCTION } from "./12-production";

/**
 * Repoly Backend yo'li — o'rganish tartibida.
 *
 * Bu fayl (va kurs fayllari) faqat server komponentlarda import qilinadi:
 * dars matnlari katta, ular brauzer bundle'iga tushmasligi kerak. Client
 * komponentlar kurs tuzilmasini props orqali oladi.
 */
export const TRACK = [
  NODE_TYPESCRIPT,
  REST_API,
  NESTJS,
  POSTGRESQL,
  MONGODB_REDIS,
  SECURITY,
  MICROSERVICES,
  TESTING,
  DEVOPS,
  INTEGRATIONS,
  VUE_NUXT,
  PRODUCTION,
];

export const TRACK_COURSES = TRACK.map((t) => t.course);
export const TRACK_LESSONS = TRACK.flatMap((t) => t.lessons);
