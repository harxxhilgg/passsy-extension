import { create } from "zustand";

import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

const browserStorage: StateStorage = {
  getItem: async (name) => {
    const result = await browser.storage.local.get(name);
    return (result[name] as string) ?? null;
  },

  setItem: async (name, value) => {
    await browser.storage.local.set({ [name]: value });
  },

  removeItem: async (name) => {
    await browser.storage.local.remove(name);
  },
};

type CounterState = {
  counter: number;
  increase: () => void;
  decrease: () => void;
  reset: () => void;
};

// export const useCounterStore = create<CounterState>((set) => ({
//   counter: 0,

//   increase: () => set((state) => ({ counter: state.counter + 1 })),

//   decrease: () => set((state) => ({ counter: state.counter - 1 })),

//   reset: () => set(() => ({ counter: 0 })),
// }));

export const useCounterStore = create<CounterState>()(
  persist(
    (set) => ({
      counter: 0,

      increase: () => {
        set((s) => ({ counter: s.counter + 1 }));
        console.log(`increment`);
      },

      decrease: () => {
        set((s) => ({ counter: s.counter - 1 }));
        console.log(`decrement`);
      },

      reset: () => {
        set({ counter: 0 });
        console.log(`reset`);
      },
    }),
    {
      name: "counter-storage",
      storage: createJSONStorage(() => browserStorage),
    },
  ),
);
