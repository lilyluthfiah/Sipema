export function filterKaryawanByNama(karyawan, query) {
  const pencarian = query.trim().toLowerCase();
  return pencarian
    ? karyawan.filter((employee) =>
        employee.nama.toLowerCase().includes(pencarian),
      )
    : karyawan;
}

export function ubahPilihanPeserta(ids, idPeserta, checked) {
  if (checked) return ids.includes(idPeserta) ? ids : [...ids, idPeserta];
  return ids.filter((id) => id !== idPeserta);
}

export function pilihSemuaPeserta(ids, idPesertaBaru) {
  return [...new Set([...ids, ...idPesertaBaru])];
}
