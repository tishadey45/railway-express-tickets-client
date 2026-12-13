import { apiClient } from "@/api/client";
import type { Money, Train } from "@/types/api";

export interface TrainFilters {
  origin?: string;
  destination?: string;
}

/**
 * Create payload. Capacity, confirmedCount, timezone and createdBy are all
 * server-owned and deliberately omitted — sending them is rejected.
 */
export interface CreateTrainInput {
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fare: Money;
}

/** Creates a train (ADMIN/OPERATOR only). Returns the saved train. */
export async function createTrain(input: CreateTrainInput): Promise<Train> {
  const response = await apiClient.post<{ data: Train }>("/train", input);
  return response.data.data;
}

/** Updates a train's editable fields (ADMIN/OPERATOR only). Returns the train. */
export async function updateTrain(
  id: string,
  input: CreateTrainInput,
): Promise<Train> {
  const response = await apiClient.patch<{ data: Train }>(
    `/train/${id}`,
    input,
  );
  return response.data.data;
}

/** Deletes a train (ADMIN/OPERATOR only). Returns the deleted id. */
export async function deleteTrain(id: string): Promise<{ id: string }> {
  const response = await apiClient.delete<{ data: { id: string } }>(
    `/train/${id}`,
  );
  return response.data.data;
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