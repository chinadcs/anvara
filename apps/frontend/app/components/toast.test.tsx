import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './toast';

describe('Toast Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders ToastProvider without crashing', () => {
    render(
      <ToastProvider>
        <div>Test Content</div>
      </ToastProvider>
    );
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('throws error when useToast is used outside ToastProvider', () => {
    function ComponentWithoutProvider() {
      useToast();
      return <div>Test</div>;
    }

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

    expect(() => {
      render(<ComponentWithoutProvider />);
    }).toThrow('useToast must be used inside <ToastProvider>');

    consoleErrorSpy.mockRestore();
  });

  it('provides useToast hook with toast functions', () => {
    function TestComponent() {
      const { toast, success, error, warning, info } = useToast();
      return (
        <div>
          <button onClick={() => toast({ message: 'Test toast', variant: 'success', title: 'Test', duration: 5000 })}>Show Toast</button>
          <button onClick={() => success('Success message')}>Success</button>
          <button onClick={() => error('Error message')}>Error</button>
          <button onClick={() => warning('Warning message')}>Warning</button>
          <button onClick={() => info('Info message')}>Info</button>
        </div>
      );
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    expect(screen.getByText('Show Toast')).toBeInTheDocument();
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('Info')).toBeInTheDocument();
  });

  it('toast auto-dismisses after duration', () => {
    function TestComponent() {
      const { success } = useToast();
      return <button onClick={() => success('Test')}>Show</button>;
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const button = screen.getByText('Show');
    act(() => { button.click(); });

    // Toast should exist initially
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.queryByText('Test')).toBeInTheDocument();

    // Toast should be gone after duration
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.queryByText('Test')).not.toBeInTheDocument();
  });

  it('success toast calls success variant', () => {
    function TestComponent() {
      const { success } = useToast();
      return <button onClick={() => success('Success!')}>Show Success</button>;
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const button = screen.getByText('Show Success');
    act(() => { button.click(); });

    expect(screen.getByText('Success!')).toBeInTheDocument();
  });

  it('error toast calls error variant', () => {
    function TestComponent() {
      const { error } = useToast();
      return <button onClick={() => error('Error!')}>Show Error</button>;
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const button = screen.getByText('Show Error');
    act(() => { button.click(); });

    expect(screen.getByText('Error!')).toBeInTheDocument();
  });

  it('warning toast calls warning variant', () => {
    function TestComponent() {
      const { warning } = useToast();
      return <button onClick={() => warning('Warning!')}>Show Warning</button>;
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const button = screen.getByText('Show Warning');
    act(() => { button.click(); });

    expect(screen.getByText('Warning!')).toBeInTheDocument();
  });

  it('info toast calls info variant', () => {
    function TestComponent() {
      const { info } = useToast();
      return <button onClick={() => info('Info!')}>Show Info</button>;
    }

    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const button = screen.getByText('Show Info');
    act(() => { button.click(); });

    expect(screen.getByText('Info!')).toBeInTheDocument();
  });
});
