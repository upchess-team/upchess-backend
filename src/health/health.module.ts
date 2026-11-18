import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';

/** 업무 모듈과 독립적으로 서비스 상태를 노출한다. */
@Module({ controllers: [HealthController] })
export class HealthModule {}
