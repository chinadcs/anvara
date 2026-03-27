import type { AdSlot } from '@/lib/types';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdSlotForm } from './ad-slot-form';

vi.mock('@/app/dashboard/publisher/actions', () => ({
  createAdSlot: vi.fn().mockResolvedValue({ success: true }),
  updateAdSlot: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom');
  return {
    ...actual,
    useFormStatus: vi.fn().mockReturnValue({ pending: false }),
  };
});

describe('AdSlotForm Component', () => {
  const mockAdSlot: AdSlot = {
    id: 'slot-1',
    name: 'Test Slot',
    type: 'DISPLAY',
    basePrice: 100,
    isAvailable: true,
    publisherId: 'pub-1',
    description: 'Test description',
  };

  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders create form with correct title in create mode', () => {
    render(<AdSlotForm onClose={onClose} />);
    expect(screen.getByText('Create Ad Slot')).toBeInTheDocument();
  });

  it('renders edit form with correct title in edit mode', () => {
    render(<AdSlotForm item={mockAdSlot} onClose={onClose} />);
    expect(screen.getByText('Update Ad Slot')).toBeInTheDocument();
  });

  it('pre-fills form fields in edit mode', () => {
    render(<AdSlotForm item={mockAdSlot} onClose={onClose} />);

    const nameInput = screen.getByDisplayValue('Test Slot');
    const descriptionInput = screen.getByDisplayValue('Test description');
    const priceInput = screen.getByDisplayValue('100');

    expect(nameInput).toBeInTheDocument();
    expect(descriptionInput).toBeInTheDocument();
    expect(priceInput).toBeInTheDocument();
  });

  it('renders form fields', () => {
    render(<AdSlotForm onClose={onClose} />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
  });

  it('renders all ad slot types in select', () => {
    render(<AdSlotForm onClose={onClose} />);

    const typeSelect = screen.getByLabelText(/type/i);
    expect(typeSelect).toHaveTextContent('DISPLAY');
    expect(typeSelect).toHaveTextContent('VIDEO');
    expect(typeSelect).toHaveTextContent('NEWSLETTER');
    expect(typeSelect).toHaveTextContent('PODCAST');
  });

  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<AdSlotForm onClose={onClose} />);

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(<AdSlotForm onClose={onClose} />);

    const submitButton = screen.getByRole('button', { name: /create/i });
    await user.click(submitButton);

    // Form should not submit if required fields are empty
    expect(onClose).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    render(<AdSlotForm onClose={onClose} />);

    const nameInput = screen.getByLabelText(/name/i);
    const priceInput = screen.getByLabelText(/price/i);
    const typeSelect = screen.getByLabelText(/type/i);

    await user.type(nameInput, 'New Ad Slot');
    await user.type(priceInput, '250');
    await user.selectOptions(typeSelect, 'DISPLAY');

    const submitButton = screen.getByRole('button', { name: /create/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('disables submit button while pending', async () => {
    const { useFormStatus } = await import('react-dom');
    vi.mocked(useFormStatus).mockReturnValueOnce({
      pending: true,
      data: new FormData(),
      method: 'POST',
      action: '/api/create-slot',
    });

    render(<AdSlotForm onClose={onClose} />);
    const submitButton = screen.getByRole('button', { name: /create/i });

    expect(submitButton).toBeDisabled();
  });

  it('renders optional description field', () => {
    render(<AdSlotForm onClose={onClose} />);
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
  });

  it('handles form submission in edit mode', async () => {
    const user = userEvent.setup();
    render(<AdSlotForm item={mockAdSlot} onClose={onClose} />);

    const submitButton = screen.getByRole('button', { name: /update/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });
});
