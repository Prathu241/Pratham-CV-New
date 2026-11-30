alter table public.profile
  add column if not exists hero_visual_mode text not null default 'portrait'
  check (hero_visual_mode in ('portrait', 'monogram'));

alter table public.profile
  add column if not exists monogram_color text not null default '#c9ff3d';

alter table public.profile
  add column if not exists monogram_alt_color text not null default '#6d75ff';
