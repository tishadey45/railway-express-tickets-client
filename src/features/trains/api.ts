import { apiClient } from "@/api/client";
import type { Train } from "@/types/api";

export interface TrainFilters {
  origin?: string;
  destination?: string;
}

export async function getTrains(filters?: TrainFilters): Promise<Train[]> {
  const params: Record<string, string> = {};
  if (filters?.origin) params.origin = filters.origin;
  if (filters?.destination) params.destination = filters.destination;

  const response = await apiClient.get<{ data: Train[] }>("/train", { params });
  return response.data.data;
}

export async function getTrain(id: string): Promise<Train> {
  const response = await apiClient.get<{ data: Train }>(`/train/${id}`);
  return response.data.data;
}