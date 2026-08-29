-- Creates a new user-owned training program from one of the user's templates.
--
-- This migration is intentionally additive: it does not change existing tables,
-- functions, policies, or data. Run it once in the Supabase SQL editor.

begin;

create or replace function public.copy_program_template(
  p_template_program_id bigint,
  p_program_name text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_template public.workout_program%rowtype;
  v_program_name text;
  v_new_program_id bigint;
  v_new_week_id bigint;
  v_new_day_id bigint;
  v_week record;
  v_day record;
begin
  if v_user_id is null then
    raise exception using
      errcode = '28000',
      message = 'You must be signed in to copy a program template.';
  end if;

  select wp.*
  into v_template
  from public.workout_program as wp
  where wp.program_id = p_template_program_id
    and wp.is_template is true;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'The requested program template was not found.';
  end if;

  -- Templates are private in the current data model. This explicit check is
  -- required because the function runs with definer privileges.
  if v_template.user_id <> v_user_id then
    raise exception using
      errcode = '42501',
      message = 'You do not have permission to copy this program template.';
  end if;

  v_program_name := coalesce(
    nullif(btrim(p_program_name), ''),
    left(
      coalesce(nullif(btrim(v_template.program_name), ''), 'Untitled Program'),
      95
    ) || ' Copy'
  );

  if char_length(v_program_name) > 100 then
    raise exception using
      errcode = '22001',
      message = 'Program names cannot be longer than 100 characters.';
  end if;

  insert into public.workout_program (
    user_id,
    program_name,
    is_template,
    coach_user_id,
    program_status_code,
    created_by,
    updated_by
  )
  values (
    v_user_id,
    v_program_name,
    false,
    v_template.coach_user_id,
    1,
    v_user_id,
    v_user_id
  )
  returning program_id into v_new_program_id;

  for v_week in
    select pw.week_id, pw.week_number
    from public.program_week as pw
    where pw.program_id = p_template_program_id
    order by pw.week_number, pw.week_id
  loop
    insert into public.program_week (program_id, week_number)
    values (v_new_program_id, v_week.week_number)
    returning week_id into v_new_week_id;

    for v_day in
      select pd.day_id, pd.day_number
      from public.program_day as pd
      where pd.week_id = v_week.week_id
      order by pd.day_number, pd.day_id
    loop
      insert into public.program_day (week_id, day_number)
      values (v_new_week_id, v_day.day_number)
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
        pde.workout_type_code,
        pde.workout_code,
        pde.rpe,
        pde.weight_percent,
        pde.weight,
        pde.comments,
        pde.set_amount,
        pde.rep_amount,
        v_user_id
      from public.program_day_exercise as pde
      where pde.day_id = v_day.day_id
      order by pde.exercise_id;
    end loop;
  end loop;

  return jsonb_build_object(
    'programId', v_new_program_id,
    'programName', v_program_name,
    'sourceTemplateId', p_template_program_id
  );
end;
$function$;

comment on function public.copy_program_template(bigint, text) is
  'Copies the signed-in user''s template structure and prescriptions into a new non-template program. Actual workout sets are not copied.';

revoke all on function public.copy_program_template(bigint, text) from public;
grant execute on function public.copy_program_template(bigint, text) to authenticated;

commit;

-- Optional smoke test after running the migration while signed in through the app:
-- select public.copy_program_template(<template_program_id>, 'My New Program');
-- Calling it directly in the SQL editor will normally fail because auth.uid()
-- is null there; that is expected and verifies the authentication guard.
