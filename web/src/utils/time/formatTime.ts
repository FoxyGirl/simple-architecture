const pad = (value: number): string => String(value).padStart(2, '0');

/** The `HH:MM:SS` local-time label of one event timestamp. */
export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);

  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};
