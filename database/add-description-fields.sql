ALTER TABLE tenders
  ADD COLUMN materials TEXT NULL AFTER description,
  ADD COLUMN specifications TEXT NULL AFTER materials,
  ADD COLUMN other_requirements TEXT NULL AFTER specifications;
