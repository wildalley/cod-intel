import { useState, type ReactNode, type Ref } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

type Props = {
  title: string;
  overlay: string;
  className: string;
  children: ReactNode;
  onClose: () => void;
  ref?: Ref<HTMLDivElement>;
};

export function Modal({title, overlay, className, children, onClose, ref}: Props) {
  const [previous] = useState(() => document.activeElement);
  return <Dialog.Root open onOpenChange={open=>{ if (!open) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className={overlay}>
        <Dialog.Content className={className} ref={ref} aria-describedby={undefined}
          onCloseAutoFocus={event => {
            event.preventDefault();
            if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
          }}
          onEscapeKeyDown={event=>{ if (event.isComposing) event.preventDefault(); }}>
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Portal>
  </Dialog.Root>;
}
