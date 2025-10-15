import Redis from 'ioredis';
import { redisConfig } from '../config/redis.config';

class RegisterRedisService {
  constructor() {
    this.client = new Redis({
      keyPrefix: redisConfig.keyPrefix
    });
  }

  // 验证码相关
  async setVerifyCode(email, code) {
    const key = `verify:${email}`;
    await this.client.setex(key, redisConfig.verifyCode.ttl, code);
  }

  async getVerifyCode(email) {
    const key = `verify:${email}`;
    return await this.client.get(key);
  }

  async removeVerifyCode(email) {
    const key = `verify:${email}`;
    await this.client.del(key);
  }

  // 生成验证码
  generateVerifyCode() {
    const length = redisConfig.verifyCode.length;
    let code = '';
    for (let i = 0; i < length; i++) {
      code += Math.floor(Math.random() * 10);
    }
    return code;
  }

  // 检查验证码是否正确
  async verifyCode(email, code) {
    const savedCode = await this.getVerifyCode(email);
    if (!savedCode) {
      return false;
    }
    const isValid = savedCode === code;
    if (isValid) {
      // 验证成功后立即删除验证码
      await this.removeVerifyCode(email);
    }
    return isValid;
  }
}

export const registerRedisService = new RegisterRedisService(); 