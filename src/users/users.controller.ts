import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AccessTokenGuard, CurrentUserId } from '../auth/access-token.guard.js';
import { profileSchema, type ProfileDto } from './schemas/profile.schema.js';
import {
  updateNicknameSchema,
  updatedProfileSchema,
  type UpdateNicknameDto,
  type UpdatedProfileDto,
} from './schemas/update-nickname.schema.js';
import { UsersService } from './users.service.js';

/** 회원 본인의 프로필 작업에 액세스 토큰을 요구한다. */
@Controller('users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: '유효한 회원 인증이 필요합니다.' })
@UseGuards(AccessTokenGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: '내 프로필 조회' })
  @ApiOkResponse({
    description: '가입 후 닉네임을 설정하기 전에는 nickname이 null입니다.',
    standardSchema: profileSchema,
  })
  profile(@CurrentUserId() id: string): Promise<ProfileDto> {
    return this.usersService.profile(id);
  }

  @Patch('me')
  @ApiOperation({ summary: '내 닉네임 수정' })
  @ApiBadRequestResponse({
    description:
      'nickname에 앞뒤 공백을 제거한 뒤 한 글자 이상인 문자열만 입력하세요. 추가 필드는 허용되지 않습니다.',
  })
  @ApiOkResponse({
    description: '변경된 닉네임을 포함한 내 프로필입니다.',
    standardSchema: updatedProfileSchema,
  })
  update(
    @CurrentUserId() id: string,
    @Body({ schema: updateNicknameSchema }) body: UpdateNicknameDto,
  ): Promise<UpdatedProfileDto> {
    return this.usersService.updateNickname(id, body.nickname);
  }
}
