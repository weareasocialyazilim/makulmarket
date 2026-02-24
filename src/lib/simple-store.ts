import { useSyncExternalStore } from 'react';

type StateUpdater<T> = Partial<T> | ((state: T) => Partial<T>);
type SetState<T> = (updater: StateUpdater<T>) => void;
type GetState<T> = () => T;

type StoreHook<T> = {
  <U>(selector: (state: T) => U): U;
  getState: GetState<T>;
  setState: SetState<T>;
};

export function create<T extends object>(
  initializer: (set: SetState<T>, get: GetState<T>) => T
): StoreHook<T> {
  let state: T;
  const listeners = new Set<() => void>();

  const getState: GetState<T> = () => state;

  const setState: SetState<T> = (updater) => {
    const partial = typeof updater === 'function'
      ? (updater as (s: T) => Partial<T>)(state)
      : updater;
    state = { ...state, ...partial };
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  state = initializer(setState, getState);

  const useStore = (<U,>(selector: (s: T) => U) =>
    useSyncExternalStore(
      subscribe,
      () => selector(state),
      () => selector(state)
    )) as StoreHook<T>;

  useStore.getState = getState;
  useStore.setState = setState;

  return useStore;
}

