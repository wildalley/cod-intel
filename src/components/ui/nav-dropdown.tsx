import type { ReactNode } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

export interface NavDropdownItem {
  to: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
}

export function NavDropdown({
  label,
  active,
  items,
  align = 'start',
}: {
  label: string;
  active?: boolean;
  items: NavDropdownItem[];
  align?: 'start' | 'center' | 'end';
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button type="button" className={clsx('context-trigger', active && 'here')}>
          <span>{label}</span>
          <ChevronDown size={14} aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="ui-dropdown-content" sideOffset={8} align={align} collisionPadding={12}>
          {items.map(item => (
            <DropdownMenu.Item key={item.to} asChild>
              <Link
                to={item.to}
                className="ui-dropdown-item"
                aria-current={item.active ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
