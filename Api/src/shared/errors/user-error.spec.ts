import { BadRequestException } from '@nestjs/common';
import { USER_ERRORS, userError } from './user-error';

describe('userError', () => {
  it('should build a body with the code and its English message', () => {
    expect(userError('CURRENT_PASSWORD_INCORRECT')).toEqual({
      code: 'CURRENT_PASSWORD_INCORRECT',
      message: USER_ERRORS.CURRENT_PASSWORD_INCORRECT,
    });
  });

  it('should be returned as the HTTP response body and keep the exception message', () => {
    const exception = new BadRequestException(userError('INVALID_ROLE'));

    expect(exception.getResponse()).toEqual({
      code: 'INVALID_ROLE',
      message: 'Invalid role',
    });
    expect(exception.message).toBe('Invalid role');
  });
});
