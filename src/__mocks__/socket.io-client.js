module.exports = function () {
  const handlers = {};
  return {
    on: (ev, fn) => { handlers[ev] = fn; },
    emit: (ev, data) => { /* no-op */ },
    disconnect: () => { /* no-op */ },
  };
};
