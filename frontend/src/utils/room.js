// "room-204", "Room 204" and "204" all become "204" (the backend will do the same)
export function normalizeRoom(room = "") {
  return room
    .trim()
    .toUpperCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^ROOM\s+/, "");
}
