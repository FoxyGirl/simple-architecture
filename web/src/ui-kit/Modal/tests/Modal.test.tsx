import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Modal } from '../Modal';

import styles from '../Modal.module.css';

afterEach(cleanup);

const renderModal = (onClose = vi.fn()) => {
  render(
    <Modal onClose={onClose}>
      <p>Show details</p>
    </Modal>,
  );

  return { onClose, dialog: screen.getByRole('dialog') };
};

describe('Modal', () => {
  it('renders its children inside a modal dialog through a portal', () => {
    const { dialog } = renderModal();

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveTextContent('Show details');
    expect(dialog).toHaveClass(styles.panel);
    expect(document.body).toContainElement(dialog);
  });

  it('names the dialog through the optional label', () => {
    render(
      <Modal label="Show One details" onClose={vi.fn()}>
        <p>Show details</p>
      </Modal>,
    );

    expect(
      screen.getByRole('dialog', { name: 'Show One details' }),
    ).toBeVisible();
  });

  it('keeps the dark tone as the default', () => {
    const { dialog } = renderModal();
    const close = screen.getByRole('button', { name: 'Close' });

    expect(dialog).toHaveClass(styles.panel);
    expect(dialog).not.toHaveClass(styles.panelLight);
    expect(close).not.toHaveClass(styles.closeLight);
  });

  it('renders the light tone on the panel and close control', () => {
    render(
      <Modal tone="light" onClose={vi.fn()}>
        <p>Show details</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog')).toHaveClass(styles.panelLight);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass(
      styles.closeLight,
    );
  });

  it('exposes a close button that calls onClose', () => {
    const { onClose } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes when the scrim is clicked', () => {
    const { onClose, dialog } = renderModal();
    const overlay = dialog.parentElement;

    expect(overlay).not.toBeNull();
    expect(overlay).toHaveClass(styles.overlay);

    fireEvent.click(overlay as Element);

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('keeps the modal open when its content is clicked', () => {
    const { onClose, dialog } = renderModal();

    fireEvent.click(dialog);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape and ignores other keys', () => {
    const { onClose } = renderModal();

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
});
