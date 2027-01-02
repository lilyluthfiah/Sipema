export function daftarPeriodeMeeting(meetings) {
  return [
    ...new Set(
      meetings
        .map((meeting) => meeting.tanggalISO?.slice(0, 7))
        .filter(Boolean),
    ),
  ]
    .sort()
    .reverse();
}

export function filterMeetingList(
  meetings,
  { status = "", period = "", search = "" } = {},
) {
  const query = search.trim().toLocaleLowerCase("id-ID");
  return meetings.filter((meeting) => {
    const matchesStatus = !status || meeting.statusApi === status;
    const matchesSearch =
      !query || meeting.judul.toLocaleLowerCase("id-ID").includes(query);
    const matchesPeriod = !period || meeting.tanggalISO.startsWith(period);
    return matchesStatus && matchesSearch && matchesPeriod;
  });
}

export function filterParticipantList(participants, search = "") {
  const query = search.trim().toLocaleLowerCase("id-ID");
  return participants.filter((participant) => {
    const searchableValues = [
      participant.name,
      participant.username,
      participant.username ? `@${participant.username}` : "",
    ].filter(Boolean);
    return (
      !query ||
      searchableValues.some((value) =>
        value.toLocaleLowerCase("id-ID").includes(query),
      )
    );
  });
}
