import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuoteRequestModal } from './quote-request-modal';

const { mockRequestQuote } = vi.hoisted(() => ({
  mockRequestQuote: vi.fn().mockResolvedValue({ success: true, quoteId: 'quote-1' }),
}));

vi.mock('@/lib/data/quote-actions', () => ({
  requestQuote: mockRequestQuote,
}));

vi.mock('@/app/components/auth-context', () => ({
  useAuth: vi.fn().mockReturnValue({
    user: { email: 'user@example.com' },
  }),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  AnalyticsEvents: {
    QUOTE_REQUEST_OPENED: 'QUOTE_REQUEST_OPENED',
    QUOTE_REQUESTED: 'QUOTE_REQUESTED',
  },
}));

describe('QuoteRequestModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when closed', () => {
    const { container } = render(
      <QuoteRequestModal
        isOpen={false}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders when open', () => {
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );
    expect(screen.getByText(/request a quote/i)).toBeInTheDocument();
  });

  it('closes on escape key', async () => {
    const onClose = vi.fn();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={onClose}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('renders form fields', () => {
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/goals/i)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    const submitButton = screen.getByRole('button', { name: /send quote request/i });
    await user.click(submitButton);

    // Should show validation errors
    expect(screen.getAllByText(/required/i).length).toBeGreaterThan(0);
  });

  it('validates email format', async () => {
    const user = userEvent.setup();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    const emailInput = screen.getByLabelText(/email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'not-an-email');

    const submitButton = screen.getByRole('button', { name: /send quote request/i });
    await user.click(submitButton);

    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
  });

  it('validates goals minimum length', async () => {
    const user = userEvent.setup();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    const companyInput = screen.getByLabelText(/company name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const budgetSelect = screen.getByLabelText(/budget/i);
    const goalsInput = screen.getByLabelText(/goals/i);

    await user.type(companyInput, 'Test Company');
    await user.type(emailInput, 'test@example.com');
    await user.selectOptions(budgetSelect, '20k-50k');
    await user.type(goalsInput, 'short');

    const submitButton = screen.getByRole('button', { name: /send quote request/i });
    await user.click(submitButton);

    expect(screen.getByText(/more detail/i)).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    const companyInput = screen.getByLabelText(/company name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const budgetSelect = screen.getByLabelText(/budget/i);
    const timelineSelect = screen.getByLabelText(/desired start/i);
    const goalsInput = screen.getByLabelText(/goals/i);

    await user.type(companyInput, 'Test Company');
    await user.clear(emailInput);
    await user.type(emailInput, 'test@example.com');
    await user.selectOptions(budgetSelect, '20k-50k');
    await user.selectOptions(timelineSelect, '1-3-months');
    await user.type(goalsInput, 'Reach a targeted audience in tech industry');

    const submitButton = screen.getByRole('button', { name: /send quote request/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockRequestQuote).toHaveBeenCalled();
    });
  });

  it('shows success state after submission', async () => {
    const user = userEvent.setup();
    render(
      <QuoteRequestModal
        isOpen={true}
        onClose={vi.fn()}
        adSlotId="slot-1"
        listingName="Test Slot"
        price={150}
      />
    );

    const companyInput = screen.getByLabelText(/company name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const budgetSelect = screen.getByLabelText(/budget/i);
    const timelineSelect = screen.getByLabelText(/desired start/i);
    const goalsInput = screen.getByLabelText(/goals/i);

    await user.type(companyInput, 'Test Company');
    await user.clear(emailInput);
    await user.type(emailInput, 'test@example.com');
    await user.selectOptions(budgetSelect, '20k-50k');
    await user.selectOptions(timelineSelect, '1-3-months');
    await user.type(goalsInput, 'Reach a targeted audience in tech industry');

    const submitButton = screen.getByRole('button', { name: /send quote request/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/what happens next/i)).toBeInTheDocument();
    });
  });
});
