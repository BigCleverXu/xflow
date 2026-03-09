import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConvertDatetimeToTimestamp1710000000000 implements MigrationInterface {
  name = 'ConvertDatetimeToTimestamp1710000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      ADD COLUMN log_time_temp VARCHAR(17) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      ADD COLUMN start_time_temp VARCHAR(17) NULL,
      ADD COLUMN end_time_temp VARCHAR(17) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      ADD COLUMN start_time_temp VARCHAR(17) NULL,
      ADD COLUMN end_time_temp VARCHAR(17) NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution_log
      SET log_time_temp = DATE_FORMAT(log_time, '%Y%m%d%H%i%s%3f')
      WHERE log_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution
      SET start_time_temp = DATE_FORMAT(start_time, '%Y%m%d%H%i%s%3f')
      WHERE start_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution
      SET end_time_temp = DATE_FORMAT(end_time, '%Y%m%d%H%i%s%3f')
      WHERE end_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_node_execution_log
      SET start_time_temp = DATE_FORMAT(start_time, '%Y%m%d%H%i%s%3f')
      WHERE start_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_node_execution_log
      SET end_time_temp = DATE_FORMAT(end_time, '%Y%m%d%H%i%s%3f')
      WHERE end_time IS NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      DROP INDEX IDX_workflow_execution_log_log_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      DROP INDEX IDX_workflow_execution_start_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      DROP INDEX IDX_workflow_node_execution_log_start_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      DROP COLUMN log_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      DROP COLUMN start_time,
      DROP COLUMN end_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      DROP COLUMN start_time,
      DROP COLUMN end_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      CHANGE COLUMN log_time_temp log_time VARCHAR(17) NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      CHANGE COLUMN start_time_temp start_time VARCHAR(17) NULL,
      CHANGE COLUMN end_time_temp end_time VARCHAR(17) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      CHANGE COLUMN start_time_temp start_time VARCHAR(17) NOT NULL,
      CHANGE COLUMN end_time_temp end_time VARCHAR(17) NULL
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_execution_log_log_time
      ON workflow_execution_log(log_time)
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_execution_start_time
      ON workflow_execution(start_time)
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_node_execution_log_start_time
      ON workflow_node_execution_log(start_time)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      ADD COLUMN log_time_temp DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      ADD COLUMN start_time_temp DATETIME NULL,
      ADD COLUMN end_time_temp DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      ADD COLUMN start_time_temp DATETIME NULL,
      ADD COLUMN end_time_temp DATETIME NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution_log
      SET log_time_temp = STR_TO_DATE(log_time, '%Y%m%d%H%i%s%f')
      WHERE log_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution
      SET start_time_temp = STR_TO_DATE(start_time, '%Y%m%d%H%i%s%f')
      WHERE start_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_execution
      SET end_time_temp = STR_TO_DATE(end_time, '%Y%m%d%H%i%s%f')
      WHERE end_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_node_execution_log
      SET start_time_temp = STR_TO_DATE(start_time, '%Y%m%d%H%i%s%f')
      WHERE start_time IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE workflow_node_execution_log
      SET end_time_temp = STR_TO_DATE(end_time, '%Y%m%d%H%i%s%f')
      WHERE end_time IS NOT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      DROP INDEX IDX_workflow_execution_log_log_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      DROP INDEX IDX_workflow_execution_start_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      DROP INDEX IDX_workflow_node_execution_log_start_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      DROP COLUMN log_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      DROP COLUMN start_time,
      DROP COLUMN end_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      DROP COLUMN start_time,
      DROP COLUMN end_time
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution_log
      CHANGE COLUMN log_time_temp log_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_execution
      CHANGE COLUMN start_time_temp start_time DATETIME NULL,
      CHANGE COLUMN end_time_temp end_time DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE workflow_node_execution_log
      CHANGE COLUMN start_time_temp start_time DATETIME NOT NULL,
      CHANGE COLUMN end_time_temp end_time DATETIME NULL
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_execution_log_log_time
      ON workflow_execution_log(log_time)
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_execution_start_time
      ON workflow_execution(start_time)
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_workflow_node_execution_log_start_time
      ON workflow_node_execution_log(start_time)
    `);
  }
}
