/* One history per card. No speculative hold on startup or after a sensor outage.
   Deadlines belong to rooms, even when two rooms happen to use the same sensor. */
export function updatePresence(profiles, states, previous = new Map(), now = Date.now()) {
  const history = new Map();
  let next = Infinity;
  for (const room of profiles) {
    const n = Number(room.presence_minutes);
    const hold = Number.isFinite(n) && n > 0 ? Math.min(60, Math.max(1, Math.round(n))) * 60000 : 0;
    let active = false, missing = false, until = 0;
    for (const id of room.presence) {
      const sensor = states[id], last = previous.get(id);
      if (sensor?.state === 'on') {
        active = true;
        history.set(id, { seen: now });
      } else if (sensor?.state === 'off') {
        if (!last) continue;
        const changed = Date.parse(sensor.last_changed);
        const off = last.off ?? (changed >= last.seen && changed <= now ? changed : now);
        if (off + hold > now) {
          history.set(id, { seen: last.seen, off });
          until = Math.max(until, off + hold);
        }
      } else missing = true;
    }
    room.occupied = active || until > now ? true : missing || !room.presence.length ? null : false;
    room.holding = !active && until > now;
    if (room.holding) next = Math.min(next, until);
  }
  return { history, next };
}
