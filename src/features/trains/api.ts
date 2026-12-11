import { apiClient } from "@/api/client";
import type { Train } from "@/types/api";

export async function getTrains(): Promise<Train[]> {
  const response = await apiClient.get<{ data: Train[] }>("/train");
  return response.data.data;
}

export async function getTrain(id: string): Promise<Train> {
  const response = await apiClient.get<{ data: Train }>(`/train/${id}`);
  return response.data.data;
}