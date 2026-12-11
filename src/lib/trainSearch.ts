export interface TrainSearchCriteria {
  origin: string;
  destination: string;
  departureDate: string;
  passengers: number;
}

export const DEFAULT_TRAIN_SEARCH: TrainSearchCriteria = {
  origin: "Dhaka",
  destination: "Chattogram",
  departureDate: "",
  passengers: 1,
};

/** Builds the `/search` query string that carries criteria between pages. */
export function trainSearchQuery(criteria: TrainSearchCriteria): string {
  return new URLSearchParams({
    origin: criteria.origin,
    destination: criteria.destination,
    departureDate: criteria.departureDate,
    passengers: String(criteria.passengers),
  }).toString();
}

/** Reads `/search` criteria from URL params; missing stations stay empty. */
export function readTrainSearchParams(
  params: URLSearchParams,
): TrainSearchCriteria {
  const passengers = Number.parseInt(params.get("passengers") ?? "", 10);

  return {
    origin: (params.get("origin") ?? "").trim(),
    destination: (params.get("destination") ?? "").trim(),
    departureDate:
      params.get("departureDate") ?? DEFAULT_TRAIN_SEARCH.departureDate,
    passengers:
      Number.isFinite(passengers) && passengers >= 1
        ? Math.trunc(passengers)
        : DEFAULT_TRAIN_SEARCH.passengers,
  };
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Presents a YYYY-MM-DD value without shifting it across time zones. */
export function formatDepartureDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return value;
  }

  const [, year, month, day] = match;
  const monthIndex = Number(month) - 1;
  if (monthIndex < 0 || monthIndex > 11) {
    return value;
  }

  return `${Number(day)} ${MONTHS[monthIndex]} ${year}`;
}