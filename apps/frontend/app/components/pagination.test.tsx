import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './pagination';

describe('Pagination Component', () => {
  it('does not render when totalPages is 1 or less', () => {
    const onPageChange = vi.fn();
    const { container } = render(
      <Pagination
        page={1}
        totalPages={1}
        totalItems={10}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders pagination controls for multiple pages', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText(/Showing/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Prev/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next/ })).toBeInTheDocument();
  });

  it('displays correct item range on first page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText(/1[\s–-]10/)).toBeInTheDocument();
    expect(screen.getByText(/of/)).toBeInTheDocument();
  });

  it('displays correct item range on middle page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={3}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText(/21[\s–-]30/)).toBeInTheDocument();
  });

  it('displays correct item range on last page with partial items', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={3}
        totalPages={3}
        totalItems={25}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText(/21[\s–-]25/)).toBeInTheDocument();
  });

  it('disables prev button on first page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const prevButton = screen.getByRole('button', { name: /Prev/ });
    expect(prevButton).toBeDisabled();
  });

  it('disables next button on last page', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={5}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByRole('button', { name: /Next/ });
    expect(nextButton).toBeDisabled();
  });

  it('calls onPageChange when previous button is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Pagination
        page={3}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const prevButton = screen.getByRole('button', { name: /Prev/ });
    await user.click(prevButton);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange when next button is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Pagination
        page={2}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByRole('button', { name: /Next/ });
    await user.click(nextButton);

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('calls onPageChange with correct page number when page button is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Pagination
        page={2}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const page4Button = screen.getByRole('button', { name: '4' });
    await user.click(page4Button);

    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('renders all page numbers when totalPages is 7 or less', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
  });

  it('shows ellipsis for skipped pages', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={5}
        totalPages={10}
        totalItems={100}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const ellipsis = screen.getAllByText('…');
    expect(ellipsis.length).toBeGreaterThan(0);
  });

  it('marks current page as selected', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={3}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const currentPageButton = screen.getByRole('button', { name: '3' });
    expect(currentPageButton).toHaveAttribute('aria-current', 'page');
  });

  it('handles large totalPages with proper ellipsis placement', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        totalPages={100}
        totalItems={1000}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '100' })).toBeInTheDocument();
  });
});
