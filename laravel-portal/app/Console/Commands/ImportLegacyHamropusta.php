<?php

namespace App\Console\Commands;

use App\Services\LegacySqlImporter;
use Illuminate\Console\Command;

/**
 * CLI wrapper around LegacySqlImporter for importing cPanel/Voyager SQL dumps into Laravel 11.
 */
class ImportLegacyHamropusta extends Command
{
    protected $signature = 'portal:import-legacy
                            {path? : Path to the legacy SQL dump (defaults to database/sql/hamropustacom_pusta.sql)}
                            {--image-base= : Base URL for old thumbnails (e.g. https://hamropusta.com.np/storage/)}
                            {--import-settings : Also import site title, address, editor & registration info}
                            {--import-ads : Also import published advertisements}
                            {--dry-run : Parse and show summary without writing to database}';

    protected $description = 'Import legacy cPanel/Voyager SQL news dump into the new Laravel portal (with multi-category pivot & province mapping).';

    public function handle(LegacySqlImporter $importer): int
    {
        $inputPath = $this->argument('path') ?: database_path('sql/hamropustacom_pusta.sql');
        $resolvedPath = realpath($inputPath);

        if (!$resolvedPath || !is_file($resolvedPath) || !is_readable($resolvedPath)) {
            $this->error("SQL फाइल भेटिएन: {$inputPath}");
            $this->line('पुरानो .sql फाइललाई laravel-portal/database/sql/hamropustacom_pusta.sql मा राख्नुहोस् वा Admin CMS -> पुरानो SQL आयात बाट अपलोड गर्नुहोस्।');
            return self::FAILURE;
        }

        if (strtolower(pathinfo($resolvedPath, PATHINFO_EXTENSION)) !== 'sql') {
            $this->error('कृपया मान्य .sql फाइल मात्र दिनुहोस्।');
            return self::FAILURE;
        }

        $this->info("SQL फाइल पढ्दै: {$resolvedPath}");
        $sql = (string) file_get_contents($resolvedPath);
        if ($sql === '') {
            $this->error('SQL फाइल खाली छ।');
            return self::FAILURE;
        }

        $imageBase = trim((string) ($this->option('image-base') ?: env('LEGACY_IMAGE_BASE_URL', '')));
        $bar = null;

        try {
            $result = $importer->importFromSql(
                $sql,
                [
                    'image_base' => $imageBase,
                    'import_settings' => (bool) $this->option('import-settings'),
                    'import_ads' => (bool) $this->option('import-ads'),
                    'dry_run' => (bool) $this->option('dry-run'),
                ],
                function (int $current, int $total) use (&$bar) {
                    if ($bar === null) {
                        $bar = $this->output->createProgressBar($total);
                        $bar->start();
                    }
                    $bar->setProgress($current);
                }
            );
        } catch (\InvalidArgumentException $e) {
            $this->error($e->getMessage());
            return self::FAILURE;
        }

        if ($bar !== null) {
            $bar->finish();
            $this->newLine();
        }

        $this->table(
            ['Legacy Table', 'Rows Found', 'Action'],
            [
                [$result['source_table'], $result['found_articles'], $result['dry_run'] ? 'Preview only' : "Imported: {$result['imported_articles']} (Skipped: {$result['skipped_articles']})"],
                ['advertisements', $result['found_ads'], $this->option('import-ads') ? ($result['dry_run'] ? 'Preview only' : "Imported: {$result['imported_ads']}") : 'Skipped (use --import-ads)'],
                ['settings', $result['found_settings'], $this->option('import-settings') ? ($result['dry_run'] ? 'Preview only' : ($result['settings_updated'] ? 'Updated' : 'None')) : 'Skipped (use --import-settings)'],
                ['users / newsletters', 'ignored', 'Skipped for security & privacy'],
            ]
        );

        if ($result['dry_run']) {
            $this->info('Dry run पूरा भयो — डाटाबेसमा कुनै परिवर्तन गरिएन।');
            return self::SUCCESS;
        }

        $this->info("सफल! {$result['imported_articles']} वटा पुराना समाचार आयात भए। ({$result['skipped_articles']} वटा स्किप)");
        if ($imageBase === '') {
            $this->comment('सुझाव: पुराना फोटोहरू देखाउन --image-base=https://hamropusta.com.np/storage/ प्रयोग गर्नुहोस् वा पुरानो फोटो फोल्डर public/storage/news/ मा कपी गर्नुहोस्।');
        }

        return self::SUCCESS;
    }
}
