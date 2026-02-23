export type Plan = {
  name: string;
  min: number;
  max: number | null;
  daily: number;
  weekly: number;
  stock?: string;
};

export const plans: Plan[] = [
  { name: "Starter Plan", min: 10, max: 99, daily: 1.0, weekly: 8.0, stock: "Mixed" },
  { name: "Growth Plan", min: 100, max: 249, daily: 1.5, weekly: 12.0, stock: "Mixed" },
  { name: "Elite Plan", min: 250, max: null, daily: 2.0, weekly: 15.0, stock: "Mixed" },
];

export function findPlanByName(name?: string) {
  if (!name) return undefined;
  return plans.find((p) => p.name === name);
}
