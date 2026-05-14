import { TestBed } from '@angular/core/testing';
import { PreferencesService } from './preferences.service';

describe('PreferencesService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    TestBed.configureTestingModule({});
  });

  it('defaults sort and layout when nothing is stored', () => {
    const prefs = TestBed.inject(PreferencesService);

    expect(prefs.sortBy()).toBe('date');
    expect(prefs.layout()).toBe('list');
  });

  it('toggleTheme flips the dark class on documentElement and persists', () => {
    const prefs = TestBed.inject(PreferencesService);

    prefs.toggleTheme();
    TestBed.tick();

    expect(prefs.theme()).toBe('dark');
    expect(prefs.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('todo:theme')).toBe('dark');

    prefs.toggleTheme();
    TestBed.tick();

    expect(prefs.theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('todo:theme')).toBe('light');
  });

  it('setSortBy and setLayout persist to localStorage', () => {
    const prefs = TestBed.inject(PreferencesService);

    prefs.setSortBy('done');
    prefs.setLayout('card');
    TestBed.tick();

    expect(localStorage.getItem('todo:sortBy')).toBe('done');
    expect(localStorage.getItem('todo:layout')).toBe('card');
  });

  it('restores valid stored values on init and ignores invalid ones', () => {
    localStorage.setItem('todo:sortBy', 'done');
    localStorage.setItem('todo:layout', 'bogus');

    const prefs = TestBed.inject(PreferencesService);

    expect(prefs.sortBy()).toBe('done');
    expect(prefs.layout()).toBe('list'); // fell back from invalid value
  });
});
