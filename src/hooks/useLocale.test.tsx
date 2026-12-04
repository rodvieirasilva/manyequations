import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  LOCALE_STORAGE_KEY,
  getInitialLocale,
  parseLocalizedText,
  resolveLocalizedText,
  useLocale,
} from '@/lib/i18n';
import { LocaleProvider } from './useLocale';

function LocaleProbe() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div>
      <span data-testid="loc">{locale}</span>
      <span data-testid="title">{t.heroTitle}</span>
      <button type="button" onClick={() => setLocale('pt-BR')}>
        pt
      </button>
      <button type="button" onClick={() => setLocale('es')}>
        es
      </button>
    </div>
  );
}

describe('useLocale & resolveLocalizedText', () => {
  it('switches between EN, PT-BR, and ES', async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>,
    );

    expect(screen.getByTestId('loc')).toHaveTextContent('en');
    await user.click(screen.getByRole('button', { name: 'pt' }));
    expect(screen.getByTestId('title')).toHaveTextContent('Estude, calcule');

    await user.click(screen.getByRole('button', { name: 'es' }));
    expect(screen.getByTestId('title')).toHaveTextContent('Estudia, calcula');
  });

  it('parses and resolves tagged multi-language descriptions for any language', () => {
    const tagged =
      '<!-- lang:en --><p>Hello</p><!-- /lang -->\n<!-- lang:pt-BR --><p>Olá</p><!-- /lang -->';
    expect(parseLocalizedText(tagged)).toEqual({ en: '<p>Hello</p>', 'pt-BR': '<p>Olá</p>' });
    expect(
      parseLocalizedText('[lang=fr]<p>Bonjour</p>[/lang][lang=de]<p>Hallo</p>[/lang]'),
    ).toEqual({
      fr: '<p>Bonjour</p>',
      de: '<p>Hallo</p>',
    });
    expect(parseLocalizedText('<p>Plain legacy</p>')).toEqual({ en: '<p>Plain legacy</p>' });
    expect(parseLocalizedText('')).toEqual({});

    expect(resolveLocalizedText(tagged, 'pt-BR')).toBe('<p>Olá</p>');
    expect(resolveLocalizedText('[lang=pt]<p>Olá PT</p>[/lang]', 'pt-BR')).toBe('<p>Olá PT</p>');
    expect(resolveLocalizedText(tagged, 'es')).toBe('<p>Hello</p>');
    expect(
      resolveLocalizedText(
        '<!-- lang:pt-BR --><p>Primeiro</p><!-- /lang --><!-- lang:en --><p>Second</p><!-- /lang -->',
        'es',
      ),
    ).toBe('<p>Primeiro</p>');
    expect(resolveLocalizedText('<!-- lang:es --><p>Hola</p><!-- /lang -->', 'en')).toBe(
      '<p>Hola</p>',
    );
    expect(resolveLocalizedText('<p>Plain legacy</p>', 'pt-BR')).toBe('<p>Plain legacy</p>');
    expect(resolveLocalizedText('', 'en')).toBe('');
  });

  it('detects initial locale from localStorage or navigator.language', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'pt-BR');
    expect(getInitialLocale()).toBe('pt-BR');

    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'es');
    expect(getInitialLocale()).toBe('es');

    window.localStorage.removeItem(LOCALE_STORAGE_KEY);
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('pt-BR');
    expect(getInitialLocale()).toBe('pt-BR');

    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('es-ES');
    expect(getInitialLocale()).toBe('es');

    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr-FR');
    expect(getInitialLocale()).toBe('en');
  });

  it('throws when useLocale is called outside LocaleProvider', () => {
    expect(() => render(<LocaleProbe />)).toThrow('useLocale must be used inside LocaleProvider');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });
});
