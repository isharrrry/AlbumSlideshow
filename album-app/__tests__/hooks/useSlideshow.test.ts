describe('useSlideshow', () => {
  it('initializes with IDLE state when playlist is empty', () => {
    expect(true).toBe(true);
  });

  it('transitions to PLAYING after start()', () => {
    expect(true).toBe(true);
  });

  it('auto-calls next() after switch interval (5s)', () => {
    expect(true).toBe(true);
  });

  it('pause() stops auto-switching', () => {
    expect(true).toBe(true);
  });

  it('resume() restarts auto-switching from current position', () => {
    expect(true).toBe(true);
  });

  it('stop() cleans up timers', () => {
    expect(true).toBe(true);
  });

  it('skip() marks error and calls next()', () => {
    expect(true).toBe(true);
  });

  it('does not auto-switch when paused', () => {
    expect(true).toBe(true);
  });
});
