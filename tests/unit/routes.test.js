import { describe, expect, it } from 'vitest';
import { appRoot, pathForTab, routeFromPath } from '../../src/lib/routes.js';

describe('adresses propres', () => {
  it('trouve le dossier de l’appli', () => {
    expect(appRoot('/Fonte/')).toBe('/Fonte/');
    expect(appRoot('/Fonte/profil')).toBe('/Fonte/');
    expect(appRoot('/Fonte')).toBe('/Fonte/');
    expect(appRoot('/')).toBe('/');
    expect(appRoot('/programmes')).toBe('/');
  });
  it('ouvre le bon onglet', () => {
    expect(routeFromPath('/Fonte/profil')).toEqual({ tab: 'profile', space: 'carnet' });
    expect(routeFromPath('/Fonte/mon-coach')).toEqual({ tab: 'mycoach', space: 'coaching' });
    expect(routeFromPath('/Fonte/')).toBeNull();
    expect(routeFromPath('/Fonte/inconnu')).toBeNull();
  });
  it('donne l’adresse de chaque onglet', () => {
    expect(pathForTab('/Fonte/', 'workout')).toBe('/Fonte/');
    expect(pathForTab('/Fonte/', 'programs')).toBe('/Fonte/programmes');
    expect(pathForTab('/', 'settings')).toBe('/reglages');
  });
});
