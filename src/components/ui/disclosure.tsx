import * as Collapsible from '@radix-ui/react-collapsible';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export function Disclosure({title, className = '', reveal = false, children}: {
  title: ReactNode; className?: string; reveal?: boolean; children: ReactNode;
}) {
  const [open,setOpen] = useState(reveal);
  useEffect(() => { if (reveal) setOpen(true); }, [reveal]);
  return <Collapsible.Root className={'disclosure '+className} open={open} onOpenChange={setOpen}>
    <Collapsible.Trigger className="disclosure-trigger">{title}<ChevronDown size={16} aria-hidden/></Collapsible.Trigger>
    <Collapsible.Content>{children}</Collapsible.Content>
  </Collapsible.Root>;
}
