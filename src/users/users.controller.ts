import { Controller } from '@nestjs/common';
import { UsersService } from './users.service.js';

/** 회원 HTTP 요청의 진입점을 한곳에 둔다. */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
}
