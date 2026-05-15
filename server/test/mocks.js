// Helpers de mocks para repositorios — los tests importan `createRepoMock()`

export function createRepoMock(overrides = {}) {
  return new Proxy({}, {
    get: (_, prop) => {
      if (prop in overrides) return overrides[prop];
      const fn = jest.fn();
      const name = String(prop).toLowerCase();
      if (name.includes('find') || name.includes('get') || name.includes('buscar') || name.includes('findby') || name.includes('buscarpor') || name.includes('obtener') || name.includes('obtener')) {
        fn.mockResolvedValue(null);
      } else if (name.includes('create') || name.includes('save') || name.includes('crear') || name.includes('insert')) {
        fn.mockResolvedValue({});
      } else {
        fn.mockReturnValue(undefined);
      }
      return fn;
    }
  });
}

export default { createRepoMock };
