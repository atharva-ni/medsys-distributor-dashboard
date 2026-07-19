import type { InventoryRow } from "@/services/inventory";

function isoDaysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const WAREHOUSES = ["Main Warehouse", "Cold Storage", "Annex B"];

export const mockInventory: InventoryRow[] = [
  { id: "1", medicine_name: "Paracetamol 500mg", batch_number: "PCM-24A", quantity: 420, expiry_date: isoDaysFromNow(200), warehouse_location: WAREHOUSES[0] },
  { id: "2", medicine_name: "Amoxicillin 250mg", batch_number: "AMX-11B", quantity: 15, expiry_date: isoDaysFromNow(10), warehouse_location: WAREHOUSES[1] },
  { id: "3", medicine_name: "Cetirizine 10mg", batch_number: "CTZ-09C", quantity: 0, expiry_date: isoDaysFromNow(400), warehouse_location: WAREHOUSES[0] },
  { id: "4", medicine_name: "Azithromycin 500mg", batch_number: "AZM-33D", quantity: 260, expiry_date: isoDaysFromNow(-5), warehouse_location: WAREHOUSES[2] },
  { id: "5", medicine_name: "ORS Sachet", batch_number: "ORS-02E", quantity: 8, expiry_date: isoDaysFromNow(25), warehouse_location: WAREHOUSES[0] },
  { id: "6", medicine_name: "Paracetamol 500mg", batch_number: "PCM-25F", quantity: 180, expiry_date: isoDaysFromNow(150), warehouse_location: WAREHOUSES[1] },
];
