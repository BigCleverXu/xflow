import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class CreateInitialTables1700000000000 implements MigrationInterface {
  name = 'CreateInitialTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'workflow',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'instance_id',
            type: 'varchar',
            length: '32',
            isUnique: true,
            isNullable: false,
          },
          { name: 'name', type: 'varchar', length: '255', isNullable: false },
          { name: 'description', type: 'text', isNullable: true },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'published'],
            default: "'draft'",
            isNullable: false,
          },
          {
            name: 'current_version',
            type: 'int',
            default: 1,
            isNullable: false,
          },
          {
            name: 'current_version_status',
            type: 'enum',
            enum: ['draft', 'published', 'history'],
            default: "'draft'",
            isNullable: false,
          },
          { name: 'latest_published_version', type: 'int', isNullable: true },
          { name: 'latest_published_at', type: 'datetime', isNullable: true },
          {
            name: 'creator_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'creator_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          { name: 'deleted_at', type: 'datetime', isNullable: true },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_version',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          { name: 'version_number', type: 'int', isNullable: false },
          { name: 'description', type: 'text', isNullable: true },
          {
            name: 'creator_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'creator_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['draft', 'published', 'history'],
            default: "'draft'",
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_version',
      new TableIndex({
        name: 'IDX_workflow_version_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_version',
      new TableIndex({
        name: 'IDX_workflow_version_version_number',
        columnNames: ['version_number'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_version',
      new TableForeignKey({
        name: 'FK_workflow_version_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_node',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'version_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'node_type',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'node_name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          { name: 'node_config', type: 'json', isNullable: true },
          { name: 'node_order', type: 'int', isNullable: false },
          {
            name: 'position_x',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'position_y',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_node',
      new TableIndex({
        name: 'IDX_workflow_node_version_id',
        columnNames: ['version_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node',
      new TableIndex({
        name: 'IDX_workflow_node_node_type',
        columnNames: ['node_type'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_node',
      new TableForeignKey({
        name: 'FK_workflow_node_version',
        columnNames: ['version_id'],
        referencedTableName: 'workflow_version',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_snapshot',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'version_id',
            type: 'varchar',
            length: '36',
            isNullable: true,
            isUnique: true,
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          { name: 'definition', type: 'json', isNullable: false },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_snapshot',
      new TableIndex({
        name: 'IDX_workflow_snapshot_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_snapshot',
      new TableForeignKey({
        name: 'FK_workflow_snapshot_version',
        columnNames: ['version_id'],
        referencedTableName: 'workflow_version',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_snapshot',
      new TableForeignKey({
        name: 'FK_workflow_snapshot_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_execution',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          { name: 'version_number', type: 'int', isNullable: false },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
            default: "'pending'",
            isNullable: false,
          },
          { name: 'start_time', type: 'datetime', isNullable: true },
          { name: 'end_time', type: 'datetime', isNullable: true },
          {
            name: 'executor_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'executor_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          { name: 'result_summary', type: 'text', isNullable: true },
          { name: 'error_message', type: 'text', isNullable: true },
          {
            name: 'current_node_id',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'current_node_text',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          { name: 'completed_nodes', type: 'int', default: 0 },
          { name: 'total_nodes', type: 'int', default: 0 },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_status',
        columnNames: ['status'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution',
      new TableIndex({
        name: 'IDX_workflow_execution_start_time',
        columnNames: ['start_time'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_execution',
      new TableForeignKey({
        name: 'FK_workflow_execution_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_execution_log',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'execution_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'log_time',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'log_level',
            type: 'enum',
            enum: ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'],
            isNullable: false,
          },
          { name: 'message', type: 'text', isNullable: false },
          { name: 'node_id', type: 'varchar', length: '36', isNullable: true },
          {
            name: 'node_type',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'operator_id',
            type: 'varchar',
            length: '36',
            isNullable: true,
          },
          { name: 'metadata', type: 'json', isNullable: true },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_execution_id',
        columnNames: ['execution_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_log_level',
        columnNames: ['log_level'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_execution_log',
      new TableIndex({
        name: 'IDX_workflow_execution_log_log_time',
        columnNames: ['log_time'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_execution_log',
      new TableForeignKey({
        name: 'FK_workflow_execution_log_execution',
        columnNames: ['execution_id'],
        referencedTableName: 'workflow_execution',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_node_execution_log',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'execution_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'node_id',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'node_type',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'node_text',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['started', 'completed', 'error'],
            isNullable: false,
          },
          {
            name: 'start_time',
            type: 'datetime',
            isNullable: false,
          },
          {
            name: 'end_time',
            type: 'datetime',
            isNullable: true,
          },
          {
            name: 'input_data',
            type: 'json',
            isNullable: true,
          },
          {
            name: 'output_data',
            type: 'json',
            isNullable: true,
          },
          {
            name: 'error_message',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'duration',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_execution_id',
        columnNames: ['execution_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_node_id',
        columnNames: ['node_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_status',
        columnNames: ['status'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_node_execution_log',
      new TableIndex({
        name: 'IDX_workflow_node_execution_log_start_time',
        columnNames: ['start_time'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_node_execution_log',
      new TableForeignKey({
        name: 'FK_workflow_node_execution_log_execution',
        columnNames: ['execution_id'],
        referencedTableName: 'workflow_execution',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workflow_status_history',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'workflow_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'from_status',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'to_status',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'changed_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'changed_by_id',
            type: 'varchar',
            length: '36',
            isNullable: false,
          },
          {
            name: 'changed_by_name',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          { name: 'reason', type: 'text', isNullable: true },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workflow_status_history',
      new TableIndex({
        name: 'IDX_workflow_status_history_workflow_id',
        columnNames: ['workflow_id'],
      }),
    );
    await queryRunner.createIndex(
      'workflow_status_history',
      new TableIndex({
        name: 'IDX_workflow_status_history_changed_at',
        columnNames: ['changed_at'],
      }),
    );

    await queryRunner.createForeignKey(
      'workflow_status_history',
      new TableForeignKey({
        name: 'FK_workflow_status_history_workflow',
        columnNames: ['workflow_id'],
        referencedTableName: 'workflow',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('workflow_status_history', true);
    await queryRunner.dropTable('workflow_node_execution_log', true);
    await queryRunner.dropTable('workflow_execution_log', true);
    await queryRunner.dropTable('workflow_execution', true);
    await queryRunner.dropTable('workflow_snapshot', true);
    await queryRunner.dropTable('workflow_node', true);
    await queryRunner.dropTable('workflow_version', true);
    await queryRunner.dropTable('workflow', true);
  }
}
