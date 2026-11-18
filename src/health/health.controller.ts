import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/** 프로세스 생존과 DB 준비 상태를 나누어 배포 상태를 판단한다. */
@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  @Get()
  @ApiOperation({ summary: '서버 생존 상태 확인' })
  @ApiResponse({
    status: 200,
    description: '서버가 요청을 처리할 수 있습니다.',
  })
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'DB 연결 준비 상태 확인' })
  @ApiResponse({ status: 200, description: 'DB에 접근할 수 있습니다.' })
  @ApiResponse({ status: 503, description: 'DB에 접근할 수 없습니다.' })
  async ready() {
    try {
      await this.dataSource.query('SELECT 1');
      return { status: 'ok' };
    } catch {
      // 공개 응답에 DB 접속 정보가 포함된 원본 오류를 노출하지 않는다.
      throw new ServiceUnavailableException('DB 연결을 확인할 수 없습니다.');
    }
  }
}
