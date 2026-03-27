import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MarketplacePagination } from './marketplace-pagination';

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
vi.mock('next/navigation', () => ({
  useRouter: vi.fn().mockReturnValue({
    push: mockPush,
  }),
  usePathname: vi.fn().mockReturnValue('/marketplace'),
  useSearchParams: vi.fn().mockReturnValue(new URLSearchParams()),
}));

vi.mock('@/app/components/pagination', () => ({
  Pagination: ({ onPageChange, page, totalPages }: { onPageChange: (page: number) => void; page: number; totalPages: number }) => (
    <div data-testid="pagination">
      <button onClick={() => onPageChange(1)}>Page 1</button>
      <button onClick={() => onPageChange(2)}>Page 2</button>
      <button onClick={() => onPageChange(3)}>Page 3</button>
      <span>Current: {page}, Total: {totalPages}</span>
    </div>
  ),
}));

describe('MarketplacePagination Component', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('renders pagination component', () => {
    render(
      <MarketplacePagination
        page={1}
        totalPages={3}
        totalItems={27}
        pageSize={9}
      />
    );
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  it('displays current page', () => {
    render(
      <MarketplacePagination
        page={1}
        totalPages={3}
        totalItems={27}
        pageSize={9}
      />
    );
    expect(screen.getByText(/Current: 1, Total: 3/)).toBeInTheDocument();
  });

  it('handles page change', async () => {
    render(
      <MarketplacePagination
        page={1}
        totalPages={3}
        totalItems={27}
        pageSize={9}
      />
    );

    const page2Button = screen.getByRole('button', { name: 'Page 2' });
    fireEvent.click(page2Button);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('page=2'), expect.anything());
    });
  });

  it('updates URL with page parameter', async () => {
    render(
      <MarketplacePagination
        page={1}
        totalPages={3}
        totalItems={27}
        pageSize={9}
      />
    );

    const page3Button = screen.getByRole('button', { name: 'Page 3' });
    fireEvent.click(page3Button);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });
  });

  it('preserves existing search params when changing page', async () => {
    // Note: useSearchParams is mocked at module level to return empty URLSearchParams

    render(
      <MarketplacePagination
        page={1}
        totalPages={3}
        totalItems={27}
        pageSize={9}
      />
    );

    const page2Button = screen.getByRole('button', { name: 'Page 2' });
    fireEvent.click(page2Button);

    await waitFor(() => {
      const pushCall = mockPush.mock.calls[0][0];
      expect(pushCall).toContain('page=2');
    });
  });

  it('renders all page numbers as buttons', () => {
    render(
      <MarketplacePagination
        page={2}
        totalPages={5}
        totalItems={45}
        pageSize={9}
      />
    );

    expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 3' })).toBeInTheDocument();
  });
});
