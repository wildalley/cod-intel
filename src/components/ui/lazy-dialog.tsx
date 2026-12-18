import { lazy, type ComponentProps } from 'react';
import { AsyncTool } from './async-tool';

const Dialog = lazy(()=>import('./dialog').then(m=>({default:m.Modal})));

export function Modal(props: ComponentProps<typeof Dialog>) {
  return <AsyncTool onClose={props.onClose}><Dialog {...props}/></AsyncTool>;
}
