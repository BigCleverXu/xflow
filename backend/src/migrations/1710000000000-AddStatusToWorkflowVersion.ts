import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddStatusToWorkflowVersion1710000000000 implements MigrationInterface {
  name = 'AddStatusToWorkflowVersion1710000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'workflow_version',
      new TableColumn({
        name: 'status',
        type: 'enum',
        enum: ['draft', 'published'],
        isNullable: false,
        default: "'draft'",
      }),
    );

    await queryRunner.query(
      "UPDATE workflow_version SET status = 'draft' WHERE status IS NULL OR status = ''",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('workflow_version', 'status');
  }
}
