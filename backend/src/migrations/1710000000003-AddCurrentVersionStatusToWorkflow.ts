import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCurrentVersionStatusToWorkflow1710000000003 implements MigrationInterface {
  name = 'AddCurrentVersionStatusToWorkflow1710000000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "ALTER TABLE workflow ADD COLUMN current_version_status ENUM('draft', 'published', 'history') NOT NULL DEFAULT 'draft'",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE workflow DROP COLUMN current_version_status',
    );
  }
}
