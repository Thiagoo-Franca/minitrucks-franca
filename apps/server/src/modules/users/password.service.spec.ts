import * as bcrypt from 'bcrypt';
import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  it('hashes passwords with bcrypt and cost 12', async () => {
    const service = new PasswordService();
    const password = 'senha-segura';

    const hash = await service.hash(password);

    expect(hash).toMatch(/^\$2[aby]\$12\$/);
    expect(hash).not.toContain(password);
    await expect(bcrypt.compare(password, hash)).resolves.toBe(true);
    await expect(bcrypt.compare('senha-incorreta', hash)).resolves.toBe(false);
  }, 30000);
});
