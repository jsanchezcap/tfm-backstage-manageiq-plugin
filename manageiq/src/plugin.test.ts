import { manageiqPlugin } from './plugin';

describe('manageiq', () => {
  it('should export plugin', () => {
    expect(manageiqPlugin).toBeDefined();
  });
});
