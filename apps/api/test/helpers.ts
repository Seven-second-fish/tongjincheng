import { clearUsersForTest, createUser } from '../src/auth/store.js';
import { signToken } from '../src/auth/jwt.js';

export async function freshAuthHeader(email = `u${Date.now()}@test.local`) {
  clearUsersForTest();
  const user = createUser({ email, password: 'secret1', displayName: 'Tester' });
  const token = await signToken({ sub: user.id, email: user.email });
  return { Authorization: `Bearer ${token}`, user };
}
