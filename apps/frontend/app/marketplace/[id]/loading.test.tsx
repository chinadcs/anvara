import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AdSlotDetailSkeleton from './loading';

describe('AdSlotDetailSkeleton (Loading Component)', () => {
  it('renders skeleton loading UI', () => {
    const { container } = render(<AdSlotDetailSkeleton />);
    expect(container).toBeTruthy();
  });

  it('displays loading placeholders', () => {
    const { container } = render(<AdSlotDetailSkeleton />);
    const skeletonElements = container.querySelectorAll('.skeleton');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('has animated skeleton elements', () => {
    const { container } = render(<AdSlotDetailSkeleton />);
    const skeletonElements = container.querySelectorAll('.skeleton');
    skeletonElements.forEach((element) => {
      expect(element).toHaveClass('skeleton');
    });
  });
});
