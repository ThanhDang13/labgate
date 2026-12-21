export type DisplayPerson = { fullname: string; studentId?: string | null };

export function shortReference(id: string): string {
  return id.length > 12 ? `…${id.slice(-8).toUpperCase()}` : id;
}

export function personLabel(person: DisplayPerson | null | undefined, id: string): string {
  return person?.fullname.trim() || person?.studentId?.trim() || `Tài khoản ${shortReference(id)}`;
}

export function matchesDisplaySearch(search: string, ...values: Array<string | null | undefined>): boolean {
  const normalize = (value: string) =>
    value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d");
  const query = normalize(search.trim());
  return !query || values.some((value) => value != null && normalize(value).includes(query));
}
