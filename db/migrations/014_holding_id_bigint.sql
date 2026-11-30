-- journals.holding_id was int (32-bit), but a holding added from the app gets a Date.now id (e.g. 1795485893666), so
-- a journal written on such a tree failed the whole journals upsert (app/garden/sync.ts pushJigi gives up quietly)
-- and no journal or hypothesis reached the server after it. Safe to run again.
alter table journals alter column holding_id type bigint;
