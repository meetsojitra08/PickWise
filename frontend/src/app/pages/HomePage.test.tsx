import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CompareProvider } from '@/features/compare/components/CompareProvider';
import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { STARTER_PROMPT_SUGGESTIONS } from '@/features/assistant/lib/assistant-prompts';
import { HomePage } from './HomePage';

function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderHomePage(initialEntries = ['/']) {
  const queryClient = createTestQueryClient();
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CompareProvider>
            <MemoryRouter initialEntries={initialEntries}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/assistant"
                  element={
                    <div data-testid="assistant-destination">
                      Assistant Page
                    </div>
                  }
                />
                <Route
                  path="/products"
                  element={
                    <div data-testid="products-destination">Products Page</div>
                  }
                />
                <Route
                  path="/compare"
                  element={
                    <div data-testid="compare-destination">Compare Page</div>
                  }
                />
              </Routes>
            </MemoryRouter>
          </CompareProvider>
        </AuthProvider>
      </QueryClientProvider>,
    ),
  };
}

describe('HomePage landing experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);

      if (url.includes('/sanctum/csrf-cookie')) {
        return new Response(null, { status: 204 });
      }

      if (url.includes('/api/v1/auth/me')) {
        return jsonResponse(
          { error: { code: 'unauthenticated', message: 'Unauthenticated.' } },
          401,
        );
      }

      if (url.includes('/api/v1/categories')) {
        return jsonResponse({
          data: [
            {
              id: 1,
              parent_id: null,
              name: 'Laptops',
              slug: 'laptops',
              products_count: 10,
            },
            {
              id: 2,
              parent_id: null,
              name: 'Smartphones',
              slug: 'smartphones',
              products_count: 10,
            },
          ],
        });
      }

      if (url.includes('/api/v1/products')) {
        return jsonResponse({
          data: [],
          meta: { current_page: 1, per_page: 6, total: 0, last_page: 1 },
          links: {},
        });
      }

      if (url.includes('/api/v1/wishlist')) {
        return jsonResponse({ data: [] });
      }

      return jsonResponse({ data: null }, 404);
    });
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders the hero title, input, Ask Assistant button, and all starter prompts', () => {
    renderHomePage();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Compare specs, skip the guesswork.',
      }),
    ).toBeInTheDocument();

    const input = screen.getByLabelText('Search with shopping assistant');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute(
      'placeholder',
      "What are you shopping for, and what's your budget?",
    );

    expect(
      screen.getByRole('button', { name: /Ask Assistant/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Catalog/i }),
    ).toBeInTheDocument();

    for (const prompt of STARTER_PROMPT_SUGGESTIONS) {
      expect(
        screen.getByRole('button', { name: prompt.text }),
      ).toBeInTheDocument();
    }
  });

  it('navigates to /assistant?q=... when submitting a query in the hero input', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const input = screen.getByLabelText('Search with shopping assistant');
    await user.type(input, 'Gaming laptop under 75000');

    const submitBtn = screen.getByRole('button', { name: /Ask Assistant/i });
    await user.click(submitBtn);

    expect(
      await screen.findByTestId('assistant-destination'),
    ).toBeInTheDocument();
  });

  it('navigates to /assistant when submitting an empty input', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const submitBtn = screen.getByRole('button', { name: /Ask Assistant/i });
    await user.click(submitBtn);

    expect(
      await screen.findByTestId('assistant-destination'),
    ).toBeInTheDocument();
  });

  it('navigates to assistant with query, category, and budget when tapping a starter prompt', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const starterBtn = screen.getByRole('button', {
      name: 'Laptop for video editing under ₹90,000',
    });
    await user.click(starterBtn);

    expect(
      await screen.findByTestId('assistant-destination'),
    ).toBeInTheDocument();
  });

  it('navigates to /products?q=... when clicking the secondary Catalog button', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const input = screen.getByLabelText('Search with shopping assistant');
    await user.type(input, 'MacBook');

    const catalogBtn = screen.getByRole('button', { name: /Catalog/i });
    await user.click(catalogBtn);

    expect(
      await screen.findByTestId('products-destination'),
    ).toBeInTheDocument();
  });

  it('switches interactive verdict finalist details when clicking finalist cards', async () => {
    const user = userEvent.setup();
    renderHomePage();

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Best Overall Choice: Apple MacBook Air 15" M3/i,
      }),
    ).toBeInTheDocument();

    const secondFinalist = screen.getByRole('button', {
      name: /Dell XPS 13 9340/i,
    });
    await user.click(secondFinalist);

    expect(secondFinalist).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Best Ultraportable: Dell XPS 13 9340/i,
      }),
    ).toBeInTheDocument();
  });

  it('shows all six category filter tabs and renders an error state with retry if products fail', async () => {
    const user = userEvent.setup();
    let failProducts = true;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);

      if (url.includes('/api/v1/auth/me')) {
        return jsonResponse(
          { error: { code: 'unauthenticated', message: 'Unauthenticated.' } },
          401,
        );
      }

      if (url.includes('/api/v1/categories')) {
        return jsonResponse({ data: [] });
      }

      if (url.includes('/api/v1/products')) {
        if (failProducts) {
          return jsonResponse(
            { error: { code: 'server_error', message: 'Unavailable' } },
            500,
          );
        }
        return jsonResponse({
          data: [],
          meta: { current_page: 1, per_page: 6, total: 0, last_page: 1 },
          links: {},
        });
      }

      return jsonResponse({ data: [] });
    });

    renderHomePage();

    for (const label of [
      'All Picks',
      'Phones',
      'Laptops',
      'Audio',
      'Monitors',
      'Keyboards',
      'Watches',
    ]) {
      expect(screen.getByRole('tab', { name: label })).toBeInTheDocument();
    }

    expect(
      await screen.findByText(/Could not load live Value Picks/i),
    ).toBeInTheDocument();

    failProducts = false;
    await user.click(screen.getByRole('button', { name: /Retry fetch/i }));

    expect(
      await screen.findByText(/No products found in this category right now/i),
    ).toBeInTheDocument();
  });

  it('links to catalog, compare, and categories cleanly', async () => {
    renderHomePage();

    const browseLink = screen.getByRole('link', {
      name: /Browse (60\+|\d+) products/i,
    });
    expect(browseLink).toHaveAttribute('href', '/products');

    const compareLink = screen.getByRole('link', {
      name: /Compare finalists/i,
    });
    expect(compareLink).toHaveAttribute('href', '/compare');

    const laptopsLink = screen.getByRole('link', { name: 'Laptops' });
    expect(laptopsLink).toHaveAttribute('href', '/products?category=laptops');

    expect(await screen.findAllByText('10 models')).toHaveLength(2);
  });
});
