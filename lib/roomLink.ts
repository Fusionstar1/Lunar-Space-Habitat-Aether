import { ROOMS, type FloorId, type Room } from "../content/rooms.ts";

/**
 * Links that open the Habitat page straight on a floor or a room, for example /habitat?room=greenhouse.
 * Pure, so it is unit tested. The address is outside input: anything that is not a known room or floor is ignored.
 */

export interface RoomTarget {
  floor: FloorId;
  roomId: string | null;
}

export function roomHref(roomId: string): string {
  return `/habitat?room=${encodeURIComponent(roomId)}`;
}

export function floorHref(floor: FloorId): string {
  return `/habitat?floor=${floor}`;
}

/** Read "?room=gym" or "?floor=2". Returns null when there is nothing valid to open. */
export function parseRoomLink(search: string): RoomTarget | null {
  const params = new URLSearchParams(search);
  const room = ROOMS.find((item) => item.id === params.get("room"));
  if (room) return { floor: room.floor, roomId: room.id };
  const floor = params.get("floor");
  if (floor === "1" || floor === "2") return { floor: floor === "1" ? 1 : 2, roomId: null };
  return null;
}

/** Short names for the small room buttons on the home map. Any room not listed here uses its full name. */
const SHORT_NAMES: Readonly<Record<string, string>> = {
  stair: "Stairs",
  lab: "Lab",
  galley: "Galley",
  hall: "Hall",
  q1: "Crew 1",
  q2: "Crew 2",
  q3: "Crew 3",
  q4: "Crew 4",
  landing: "Landing",
  lounge: "Lounge",
};

export function shortRoomName(room: Room): string {
  return SHORT_NAMES[room.id] ?? room.name;
}

/** The rooms offered around a floor button on the home map. The greenhouse has its own button, so it is left out. */
export function mapRooms(floor: FloorId): readonly Room[] {
  return ROOMS.filter((room) => room.floor === floor && room.id !== "greenhouse");
}
