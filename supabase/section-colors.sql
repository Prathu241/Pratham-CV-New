alter table profile add column if not exists section_colors jsonb not null default '{"hero":"#ff6542","lens":"#c9ff3d","work":"#c9ff3d","experience":"#ff6542","education":"#c9ff3d","recognition":"#6d75ff","capability":"#c9ff3d","contact":"#c9ff3d"}'::jsonb;

update profile
set section_colors = '{"hero":"#ff6542","lens":"#c9ff3d","work":"#c9ff3d","experience":"#ff6542","education":"#c9ff3d","recognition":"#6d75ff","capability":"#c9ff3d","contact":"#c9ff3d"}'::jsonb || coalesce(section_colors, '{}'::jsonb)
where id = 1;
