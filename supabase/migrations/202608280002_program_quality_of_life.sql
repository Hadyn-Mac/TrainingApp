-- Adds read-only program summaries and atomic week/day duplication.
--
-- This migration is additive. It does not change existing tables, data,
-- policies, or application-facing functions. Run it once in Supabase before
-- deploying the matching API and UI changes.

begin;

-- Internal helper shared by duplicate_program_day and duplicate_program_week.
-- It is deliberately not executable by API roles.
create or replace function public._copy_program_day(
  p_source_day_id bigint,
  p_target_week_id bigint,
  p_day_number integer,
  p_user_id uuid
)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_new_day_id bigint;
begin
  insert into public.program_day (week_id, day_number)
  values (p_target_week_id, p_day_number)
  returning day_id into v_new_day_id;

  insert into public.program_day_exercise (
    day_id,
    workout_type_code,
    workout_code,
    rpe,
    weight_percent,
    weight,
    comments,
    set_amount,
    rep_amount,
    updated_by
  )
  select
    v_new_day_id,
    source_exercise.workout_type_code,
    source_exercise.workout_code,
    source_exercise.rpe,
    source_exercise.weight_percent,
    source_exercise.weight,
    source_exercise.comments,
    source_exercise.set_amount,
    source_exercise.rep_amount,
    p_user_id
  from public.program_day_exercise as source_exercise
  where source_exercise.day_id = p_source_day_id
  order by source_exercise.exercise_id;

  return v_new_day_id;
end;
$function$;

revoke all on function public._copy_program_day(bigint, bigint, integer, uuid) from public;
revoke all on function public._copy_program_day(bigint, bigint, integer, uuid) from anon;
revoke all on function public._copy_program_day(bigint, bigint, integer, uuid) from authenticated;

create or replace function public.duplicate_program_day(p_day_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_week_id bigint;
  v_owner_id uuid;
  v_new_day_number integer;
  v_new_day_id bigint;
begin
  if v_user_id is null then
    raise exception using
      errcode = '28000',
      message = 'You must be signed in to duplicate a program day.';
  end if;

  select source_day.week_id, program.user_id
  into v_week_id, v_owner_id
  from public.program_day as source_day
  join public.program_week as week on week.week_id = source_day.week_id
  join public.workout_program as program on program.program_id = week.program_id
  where source_day.day_id = p_day_id;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'The requested program day was not found.';
  end if;

  if v_owner_id <> v_user_id then
    raise exception using
      errcode = '42501',
      message = 'You do not have permission to duplicate this program day.';
  end if;

  select coalesce(max(day.day_number), 0) + 1
  into v_new_day_number
  from public.program_day as day
  where day.week_id = v_week_id;

  v_new_day_id := public._copy_program_day(
    p_day_id,
    v_week_id,
    v_new_day_number,
    v_user_id
  );

  return jsonb_build_object(
    'dayId', v_new_day_id,
    'weekId', v_week_id,
    'dayNumber', v_new_day_number,
    'sourceDayId', p_day_id
  );
end;
$function$;

comment on function public.duplicate_program_day(bigint) is
  'Duplicates an owned program day and its exercise prescriptions. Logged actual sets are not copied.';

revoke all on function public.duplicate_program_day(bigint) from public;
revoke all on function public.duplicate_program_day(bigint) from anon;
grant execute on function public.duplicate_program_day(bigint) to authenticated;

create or replace function public.duplicate_program_week(p_week_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_program_id bigint;
  v_owner_id uuid;
  v_new_week_number integer;
  v_new_week_id bigint;
  v_source_day record;
begin
  if v_user_id is null then
    raise exception using
      errcode = '28000',
      message = 'You must be signed in to duplicate a program week.';
  end if;

  select source_week.program_id, program.user_id
  into v_program_id, v_owner_id
  from public.program_week as source_week
  join public.workout_program as program
    on program.program_id = source_week.program_id
  where source_week.week_id = p_week_id;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'The requested program week was not found.';
  end if;

  if v_owner_id <> v_user_id then
    raise exception using
      errcode = '42501',
      message = 'You do not have permission to duplicate this program week.';
  end if;

  select coalesce(max(week.week_number), 0) + 1
  into v_new_week_number
  from public.program_week as week
  where week.program_id = v_program_id;

  insert into public.program_week (program_id, week_number)
  values (v_program_id, v_new_week_number)
  returning week_id into v_new_week_id;

  for v_source_day in
    select day.day_id, day.day_number
    from public.program_day as day
    where day.week_id = p_week_id
    order by day.day_number, day.day_id
  loop
    perform public._copy_program_day(
      v_source_day.day_id,
      v_new_week_id,
      v_source_day.day_number,
      v_user_id
    );
  end loop;

  return jsonb_build_object(
    'weekId', v_new_week_id,
    'programId', v_program_id,
    'weekNumber', v_new_week_number,
    'sourceWeekId', p_week_id
  );
end;
$function$;

comment on function public.duplicate_program_week(bigint) is
  'Duplicates an owned program week, its days, and exercise prescriptions. Logged actual sets are not copied.';

revoke all on function public.duplicate_program_week(bigint) from public;
revoke all on function public.duplicate_program_week(bigint) from anon;
grant execute on function public.duplicate_program_week(bigint) to authenticated;

create or replace function public.get_program_summaries()
returns table (
  program_id bigint,
  user_id uuid,
  program_name text,
  team_id bigint,
  team_program_id bigint,
  is_template boolean,
  coach_user_id uuid,
  program_status_code integer,
  program_status_text text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by uuid,
  updated_by uuid,
  week_count integer,
  day_count integer,
  exercise_count integer
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $function$
  select
    program.program_id,
    program.user_id,
    program.program_name::text,
    program.team_id,
    program.team_program_id,
    program.is_template,
    program.coach_user_id,
    program.program_status_code,
    status.program_status_text::text,
    program.created_at,
    program.updated_at,
    program.created_by,
    program.updated_by,
    (
      select count(*)::integer
      from public.program_week as week
      where week.program_id = program.program_id
    ) as week_count,
    (
      select count(*)::integer
      from public.program_week as week
      join public.program_day as day on day.week_id = week.week_id
      where week.program_id = program.program_id
    ) as day_count,
    (
      select count(*)::integer
      from public.program_week as week
      join public.program_day as day on day.week_id = week.week_id
      join public.program_day_exercise as exercise on exercise.day_id = day.day_id
      where week.program_id = program.program_id
    ) as exercise_count
  from public.workout_program as program
  join public.codes_program_status as status
    on status.program_status_code = program.program_status_code
  where program.user_id = auth.uid()
  order by program.updated_at desc, program.program_id desc;
$function$;

comment on function public.get_program_summaries() is
  'Returns the signed-in user''s programs with week, day, and exercise counts.';

revoke all on function public.get_program_summaries() from public;
revoke all on function public.get_program_summaries() from anon;
grant execute on function public.get_program_summaries() to authenticated;

commit;

-- These functions require an authenticated JWT, so direct calls from the SQL
-- editor normally fail the auth guard or return no rows. Test them through the
-- application after the matching API layer is deployed.
