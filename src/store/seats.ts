import { create } from "zustand";

// Ҳангоми иваз кардани сеанс интихобҳои пешина тоза мешаванд.
export const useSeats = create<{
  selected: string[]; toggle: (id: string) => void; reset: () => void;
}>((set) => ({
  selected: [],
  toggle: (id) => set(({ selected }) => ({ selected: selected.includes(id) ? selected.filter((seat) => seat !== id) : [...selected, id] })),
  reset: () => set({ selected: [] }),
}));
