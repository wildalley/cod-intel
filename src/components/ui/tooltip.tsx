import type { ReactElement, ReactNode } from 'react';
import * as Tip from '@radix-ui/react-tooltip';

export const TooltipProvider = Tip.Provider;

export function Tooltip({ children, content }: {children: ReactElement; content: ReactNode}) {
  return <Tip.Root>
    <Tip.Trigger asChild>{children}</Tip.Trigger>
    <Tip.Portal>
      <Tip.Content className="intel-tip" sideOffset={8} collisionPadding={14}>
        {content}
        <Tip.Arrow width={12} height={6}/>
      </Tip.Content>
    </Tip.Portal>
  </Tip.Root>;
}
