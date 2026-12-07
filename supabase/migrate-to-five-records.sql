-- Only needed if you ALREADY created the table with the old six categories. Run once in Supabase > SQL Editor.
alter table public.entries drop constraint if exists entries_category_check;
alter table public.entries drop constraint if exists entries_score_type_check;
-- optional: move old rows into the new categories first, e.g.
--   update public.entries set category = 'utme-300' where category = 'top-scorers' and score_type = 'utme';
--   delete from public.entries where category in ('waec','matriculation','scholarships','top-scorers');
alter table public.entries add constraint entries_category_check
  check (category in ('sat','jupeb','utme-300','cgpa-5','first-class','awards'));
alter table public.entries add constraint entries_score_type_check
  check (score_type is null or score_type in ('sat','utme','jupeb','cgpa'));
