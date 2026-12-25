import { HealthController } from './health.controller.ts';

describe('HealthController', () => {
  it('reports that the API is up', () => {
    expect(new HealthController().check()).toEqual({ status: 'ok' });
  });
});
