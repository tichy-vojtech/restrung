-- Baseline migration. It creates no tables. It exists so that the migration journal
-- and the `db:migrate` step work from the first deployment. Tables arrive with features.
SELECT 1;
