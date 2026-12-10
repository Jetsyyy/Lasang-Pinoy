import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import '../i18n';
import i18n from '../i18n';
import type { UnitSystem } from '@lasang-pinoy/shared';
import { IngredientTile } from './IngredientTile';
import { ServingScaler } from './ServingScaler';
import { Timer } from './Timer';
import { UnitToggle } from './UnitToggle';

void i18n.changeLanguage('en');

function ToggleHarness() {
  const [value, setValue] = useState<UnitSystem>('metric');
  return <UnitToggle value={value} onChange={setValue} />;
}

describe('UnitToggle', () => {
  it('is a radio group you can drive with arrow keys', async () => {
    const user = userEvent.setup();
    render(<ToggleHarness />);
    expect(screen.getByRole('radiogroup', { name: 'Units' })).toBeInTheDocument();
    const metric = screen.getByRole('radio', { name: 'Metric' });
    expect(metric).toHaveAttribute('aria-checked', 'true');
    await user.tab();
    expect(metric).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'US' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'US' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('radio', { name: 'Filipino' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('ServingScaler', () => {
  it('reports servings for multipliers and custom numbers', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ServingScaler baseServings={8} servings={8} onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: '×½' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole('radio', { name: '×3' }));
    expect(onChange).toHaveBeenLastCalledWith(24);

    const input = screen.getByRole('spinbutton', { name: 'Servings' });
    await user.clear(input);
    await user.type(input, '5{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('ignores zero and nonsense', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ServingScaler baseServings={8} servings={8} onChange={onChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Servings' });
    await user.clear(input);
    await user.type(input, '0{Enter}');
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('IngredientTile', () => {
  it('is a real checkbox labelled by its amount and name', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <IngredientTile
        amount="1 tasa"
        name="White sugar"
        note="Optional"
        checked={false}
        onChange={onChange}
      />,
    );
    const box = screen.getByRole('checkbox', { name: /1 tasa\s*White sugar/ });
    expect(box).toHaveAccessibleDescription('Optional');
    await user.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('Timer', () => {
  it('counts down, pauses and announces when done', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Timer seconds={3} />);
    await user.click(screen.getByRole('button', { name: 'Start 0:03 timer' }));
    expect(screen.getByRole('timer')).toHaveAccessibleName('0:03 left');
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByRole('timer')).toHaveAccessibleName('0:02 left');
    await user.click(screen.getByRole('button', { name: 'Pause timer' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('timer')).toHaveAccessibleName('0:02 left');
    await user.click(screen.getByRole('button', { name: 'Resume timer' }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole('timer')).toHaveAccessibleName("Time's up!");
    vi.useRealTimers();
  });
});
