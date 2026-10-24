import { usePersistentState } from '../../lib/storage';
import { DMZ_STORE, blankDmz, normalizeDmz } from './state';

export const useDmz = () => usePersistentState(DMZ_STORE, blankDmz, normalizeDmz);
