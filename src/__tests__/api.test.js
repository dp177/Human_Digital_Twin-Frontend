import { setToken } from '../api';

describe('api.setToken', () => {
  const orig = { defaults: { headers: { common: {} } } };
  beforeEach(() => {
    // create a clean fake instance object to manipulate
    jest.resetModules();
  });

  test('sets and clears Authorization header correctly', () => {
    const fake = { defaults: { headers: { common: {} } } };
    // temporarily replace module's instance via require cache trick
    jest.isolateModules(() => {
      const mod = require('../api');
      // mod.default is axios instance; ensure we have defaults
      expect(mod).toBeDefined();
      // Use exported setToken
      mod.setToken('abc123');
      expect(mod.default.defaults.headers.common['Authorization']).toBe('Bearer abc123');
      mod.setToken(null);
      expect(mod.default.defaults.headers.common['Authorization']).toBeUndefined();
    });
  });
});
