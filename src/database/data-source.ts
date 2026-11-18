import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../config/environment.js';
import { createDatabaseOptions } from './database-options.js';

const environment = validateEnvironment(process.env);

/** CLI에서도 서버와 같은 검증을 통과한 DB에만 마이그레이션을 적용한다. */
export default new DataSource(createDatabaseOptions(environment.DATABASE_URL));
