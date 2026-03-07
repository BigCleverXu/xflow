import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLatestPublishedFieldsToWorkflow1710000000002 implements MigrationInterface {
  name = 'AddLatestPublishedFieldsToWorkflow1710000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE workflow ADD COLUMN latest_published_version INT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE workflow ADD COLUMN latest_published_at DATETIME NULL',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE workflow DROP COLUMN latest_published_at',
    );
    await queryRunner.query(
      'ALTER TABLE workflow DROP COLUMN latest_published_version',
    );
  }
}
