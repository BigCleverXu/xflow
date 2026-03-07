import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddHistoryStatusToWorkflowVersion1710000000001
  implements MigrationInterface
{
  name = 'AddHistoryStatusToWorkflowVersion1710000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "ALTER TABLE workflow_version MODIFY COLUMN status ENUM('draft', 'published', 'history') NOT NULL DEFAULT 'draft'",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "ALTER TABLE workflow_version MODIFY COLUMN status ENUM('draft', 'published') NOT NULL DEFAULT 'draft'",
    );
  }
}
